import os
import sys
import re
from datetime import datetime
from concurrent.futures import ThreadPoolExecutor, as_completed
from loguru import logger

# Import config settings
try:
    from backend.engine import config
    from backend.app.db.crud import init_db, save_jobs, delete_expired_jobs
    from backend.engine.extractors.hr_email import extract_hr_email
    from backend.engine.extractors.jd_parser import enrich_job_with_jd
    from backend.engine.notifiers.email import send_email_report

    # Import scrapers
    from backend.engine.scrapers.indeed import scrape_indeed
    from backend.engine.scrapers.linkedin import scrape_linkedin
    from backend.engine.scrapers.foundit import scrape_foundit
    from backend.engine.scrapers.company import scrape_company_pages
    from backend.engine.scrapers.internshala import scrape_internshala
    from backend.engine.scrapers.ats import scrape_ats_jobs
except ImportError:
    import config
    from database.db import init_db, save_jobs, delete_expired_jobs
    from extractor.hr_email import extract_hr_email
    from extractor.jd_parser import enrich_job_with_jd
    from notifier.email import send_email_report

    # Import scrapers
    from scraper.indeed import scrape_indeed
    from scraper.linkedin import scrape_linkedin
    from scraper.foundit import scrape_foundit
    from scraper.company import scrape_company_pages
    from scraper.internshala import scrape_internshala
    from scraper.ats import scrape_ats_jobs

# ==============================
# Central Logging Setup
# ==============================
def setup_logging():
    """Configure loguru to log to stdout and rotate files daily."""
    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    logs_dir = os.path.join(root_dir, "backend", "data", "logs")
    os.makedirs(logs_dir, exist_ok=True)
    
    # Clear previous sinks
    logger.remove()
    
    # Add console logger
    logger.add(
        sys.stdout, 
        format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{message}</cyan>", 
        level="INFO"
    )
    
    # Add file rotation logger
    log_filename = os.path.join(logs_dir, f"{datetime.now().strftime('%Y-%m-%d')}.log")
    logger.add(
        log_filename,
        rotation="00:00",
        format="{time:YYYY-MM-DD HH:mm:ss} | {level: <8} | {message}",
        level="INFO"
    )
    logger.info("Logging initialized.")

# ==============================
# Filter Logic
# ==============================
def filter_job(job):
    """
    Check if a job matches target criteria:
    - Location: Chennai location alone (100% strictly validated)
    - Skill/Role: FastAPI Developer alone (Python / FastAPI)
    - Experience: 2 Years Experience filter (rejects roles requiring >= 4 years or executive/lead leadership)
    """
    role = (job.get("role") or "").lower()
    location = (job.get("location") or "").lower()
    experience = (job.get("experience") or "").lower()

    # 1. Location Filter (Chennai alone)
    loc_match = any(loc_keyword.lower() in location for loc_keyword in config.LOCATIONS)
    if not loc_match:
        return False

    # 2. Exclude High-Seniority / Lead / Architect / Management Titles (Candidate is 2 Years Exp)
    exclude_seniority = [
        "lead", "principal", "architect", "manager", "director", "vp", "chief",
        "head", "staff", "general manager", "delivery manager", "practice head"
    ]
    for word in exclude_seniority:
        if re.search(r'\b' + re.escape(word) + r'\b', role):
            return False

    # 3. Explicit Target Relevance (Single Source of Truth: config.matches_target_role)
    if not config.matches_target_role(role):
        return False

    # 4. Experience Filter (Targeting 2 Years Experience Only / 1-3 Years Range)
    # Reject roles explicitly asking for >= 4 minimum years (e.g., 4+ years, 5-8 years, 6+ years)
    exp_text = f"{experience} {role}".lower()
    exp_pattern = r'(\d+)\s*(?:\+|plus)?\s*(?:-|to)?\s*(\d+)?\s*(?:\+|plus)?\s*(?:years?|yrs?)'
    match = re.search(exp_pattern, exp_text)
    if match:
        min_years = int(match.group(1))
        if min_years >= 4:
            return False

    # 5. Check allowed experience keywords
    if experience:
        exp_match = any(exp_keyword.lower() in experience for exp_keyword in config.EXPERIENCE)
        if not exp_match and match:
            min_years = int(match.group(1))
            if 1 <= min_years <= 3:
                exp_match = True
        if not exp_match and match and int(match.group(1)) > 3:
            return False

    return True

def normalize_posted_date(date_str):
    """Normalize relative or raw date strings into standard YYYY-MM-DD format."""
    today_str = datetime.now().strftime("%Y-%m-%d")
    if not date_str:
        return today_str
    s = str(date_str).lower().strip()
    
    if any(kw in s for kw in ["today", "just now", "just posted", "hours ago", "hour ago", "mins ago", "min ago", "0 days ago", "0d ago"]):
        return today_str
    elif any(kw in s for kw in ["1 day ago", "yesterday", "1d ago", "24 hours ago"]):
        from datetime import timedelta
        return (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d")
    elif any(kw in s for kw in ["2 days ago", "2d ago", "48 hours ago"]):
        from datetime import timedelta
        return (datetime.now() - timedelta(days=2)).strftime("%Y-%m-%d")
    elif any(kw in s for kw in ["3 days ago", "3d ago"]):
        from datetime import timedelta
        return (datetime.now() - timedelta(days=3)).strftime("%Y-%m-%d")
    
    match = re.search(r'\d{4}-\d{2}-\d{2}', s)
    if match:
        return match.group(0)
        
    return today_str

def calculate_match_score(job):
    """
    Intelligently calculate a match score (0-100%) against candidate profile:
    - Target Role: Dynamically driven by config.ROLE_DISPLAY_NAME
    - Target Experience: 2 Years Experience
    - Target Location: Chennai
    - Target Stack: Dynamically driven by config.CORE_STACK
    """
    score = 0
    role = (job.get("role") or "").lower()
    location = (job.get("location") or "").lower()
    exp_str = (job.get("experience") or "").lower()
    skills = job.get("skills_found") or []
    if isinstance(skills, str):
        skills = [s.strip() for s in skills.split(",") if s.strip()]

    # 1. Role Score (Max 40 points) - Dynamically evaluated
    if config.matches_target_role(role):
        if any(q.lower() in role for q in config.SEARCH_QUERIES) or any(jt.lower() in role for jt in config.JOB_TITLES):
            score += 40
        else:
            score += 35
    elif any(kw.lower() in role for kw in config.ROLE_KEYWORDS):
        score += 30
    else:
        score += 25

    # 2. Location Score (Max 20 points)
    if any(loc.lower() in location for loc in ["chennai", "tamil nadu"]):
        score += 20
    elif any(kw in location for kw in ["remote", "hybrid", "anywhere"]):
        score += 18
    else:
        score += 15

    # 3. Experience Match Score (Max 20 points - Targeting 2 Years)
    if any(k in exp_str for k in ["2 years", "2-", "2 to", "1-3", "2+", "min 2", "minimum 2"]):
        score += 20
    elif any(k in exp_str for k in ["1-2", "2-3", "2-4"]):
        score += 20
    elif "1-4" in exp_str or "entry" in exp_str:
        score += 16
    elif "targeted" in exp_str or not exp_str or exp_str == "n/a":
        score += 15
    else:
        score += 12

    # 4. Tech Stack Relevance (Max 20 points) - Dynamically evaluated from config.CORE_STACK
    matched_skills_count = sum(1 for s in skills if any(cs in s.lower() for cs in config.CORE_STACK))
    if matched_skills_count >= 4:
        score += 20
    elif matched_skills_count == 3:
        score += 16
    elif matched_skills_count == 2:
        score += 12
    elif matched_skills_count == 1:
        score += 8
    else:
        score += 5

    # 5. Bonus Enhancers (Capped at 99%)
    if job.get("hr_email") and "@" in str(job.get("hr_email")):
        score += 4
    if job.get("is_today"):
        score += 3

    # Normalize between 65% and 99%
    return max(65, min(99, score))

def print_banner():
    """Display an advanced, high-tech ASCII banner and dashboard in CMD/Terminal."""
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    if sys.platform == "win32":
        try:
            os.system("")
        except Exception:
            pass

    CYAN = "\033[96m"
    GREEN = "\033[92m"
    YELLOW = "\033[93m"
    MAGENTA = "\033[95m"
    BLUE = "\033[94m"
    BOLD = "\033[1m"
    RESET = "\033[0m"

    apply_status_str = "ENABLED (APPLY=true)" if config.APPLY else "DISABLED (APPLY=false - Dry Run Ready)"

    banner = rf"""
{CYAN}{BOLD}===================================================================================={RESET}
{CYAN}{BOLD} ╔════════════════════════════════════════════════════════════════════════════════╗
 ║               ___ ____  ____    _   _ _____ ___  __  __  _ _____               ║
 ║              |_ _/ ___||  _ \  | | | |_   _/ _ \|  \/  |/ |___ /               ║
 ║               | |\___ \| |_) | | | | | | || | | | |\/| || | |_ \               ║
 ║               | | ___) |  __/  | |_| | | || |_| | |  | || |___) |              ║
 ║              |___|____/|_|      \___/  |_| \___/|_|  |_||_|____/               ║
 ║                                                                                ║
 ║           {YELLOW}⚡ AUTOMATION JOB ALERT BOT - CHENNAI EDITION v2.0 ⚡{CYAN}{BOLD}                ║
 ║            {MAGENTA}🔥 Developed with ❤️ by: {BOLD}sandyddeveloper{CYAN}{BOLD}                              ║
 ╚════════════════════════════════════════════════════════════════════════════════╝{RESET}
{BLUE}{BOLD} ┌────────────────────────────────────────────────────────────────────────────────┐
 │  {BOLD}SYSTEM DASHBOARD & CONTROL METRICS{RESET}{BLUE}{BOLD}                                            │
 ├────────────────────────────────────────────────────────────────────────────────┤
 │  • {GREEN}Developer{RESET}{BLUE}{BOLD}       : {BOLD}sandyddeveloper{RESET}{BLUE}{BOLD}                                           │
 │  • {GREEN}Candidate Name{RESET}{BLUE}{BOLD}  : {BOLD}{config.CANDIDATE_NAME:<48}{RESET}{BLUE}{BOLD}│
 │  • {GREEN}Target Role{RESET}{BLUE}{BOLD}     : {BOLD}{config.ROLE_DISPLAY_NAME:<48}{RESET}{BLUE}{BOLD}│
 │  • {GREEN}Target Location{RESET}{BLUE}{BOLD} : {BOLD}Chennai, Tamil Nadu (100% Validated Alone){RESET}{BLUE}{BOLD}                │
 │  • {GREEN}Company Coverage{RESET}{BLUE}{BOLD}: {BOLD}ALL TIERS (Tier-1 MNCs, GCCs, Product Tech & Startups){RESET}{BLUE}{BOLD}│
 │  • {GREEN}Recency Filter{RESET}{BLUE}{BOLD}  : {BOLD}Today's Fresh Vacancies (Sorted Newest First){RESET}{BLUE}{BOLD}            │
 │  • {GREEN}Scrapers Active{RESET}{BLUE}{BOLD} : {BOLD}LinkedIn, Indeed, Internshala, ATS (Greenhouse/Lever){RESET}{BLUE}{BOLD}  │
 │  • {GREEN}Worker Engine{RESET}{BLUE}{BOLD}   : {BOLD}5 Parallel Background Workers (Scatter-Gather Pool){RESET}{BLUE}{BOLD}   │
 │  • {GREEN}Experience Tier{RESET}{BLUE}{BOLD} : {BOLD}2 Years Experience Only (1-3 Years Range, Junior/Mid-Level){RESET}{BLUE}{BOLD}│
 │  • {GREEN}Database Engine{RESET}{BLUE}{BOLD} : {BOLD}SQLite (jobs.db) - Auto Cleanup >30 Days{RESET}{BLUE}{BOLD}                   │
 │  • {GREEN}Auto-Apply Mode{RESET}{BLUE}{BOLD} : {BOLD}{apply_status_str}{RESET}{BLUE}{BOLD}                                    │
 │  • {GREEN}Execution Time{RESET}{BLUE}{BOLD}  : {BOLD}{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}{RESET}{BLUE}{BOLD}                                       │
 └────────────────────────────────────────────────────────────────────────────────┘{RESET}
{CYAN}{BOLD}===================================================================================={RESET}
"""
    print(banner)

# ==============================
# Main Runner
# ==============================
def run(target_role=None, location=None, experience=None, send_email=True, recipient_email=None):
    if target_role:
        config.set_active_role(target_role)
    if location:
        config.set_active_location(location)

    print_banner()
    setup_logging()
    logger.info("=" * 60)
    logger.info("Job Automation Bot by sandyddeveloper - Starting Execution")
    logger.info(f"Started : {datetime.now()}")
    logger.info(f"Target Role: {config.ROLE_DISPLAY_NAME} | Email Alert: {'YES -> ' + str(recipient_email or config.RECEIVER_EMAIL) if send_email else 'NO (Skipped by user confirmation)'}")
    logger.info("=" * 60)

    # 1. Initialize DB
    init_db()

    # 2. Run all scrapers across a 5-Worker Parallel Background Pool (Scatter-Gather)
    search_queries = getattr(config, "SEARCH_QUERIES", [
        "FastAPI Developer", "FastAPI"
    ])
    
    logger.info(f"Dispatching 5-Worker Parallel Pool across queries: {search_queries}...")

    scraper_backends = [
        ("LinkedIn", scrape_linkedin),
        ("Indeed", scrape_indeed),
        ("Internshala", scrape_internshala),
        ("ATS Platforms", scrape_ats_jobs),
        ("Foundit", scrape_foundit)
    ]
    if getattr(config, "ENABLE_COMPANY_SCRAPER", False):
        scraper_backends.append(("Company Pages", lambda query=None: scrape_company_pages()))

    def _scrape_worker_task(source_name, scraper_func, query):
        """Worker task executed concurrently for a specific source and query."""
        try:
            logger.info(f"[Worker: {source_name}] Scraping for '{query}'...")
            res = scraper_func(query=query)
            count = len(res) if res else 0
            logger.info(f"[Worker: {source_name}] Completed '{query}' -> {count} jobs collected.")
            return source_name, res or []
        except Exception as e:
            logger.error(f"[Worker: {source_name}] Error scraping query '{query}': {e}")
            return source_name, []

    with ThreadPoolExecutor(max_workers=5, thread_name_prefix="ScraperWorker") as executor:
        futures = []
        for q in search_queries:
            for name, func in scraper_backends:
                futures.append(executor.submit(_scrape_worker_task, name, func, q))

        platform_counts = {name: 0 for name, _ in scraper_backends}
        all_jobs = []
        for future in as_completed(futures):
            source_name, jobs = future.result()
            all_jobs.extend(jobs)
            platform_counts[source_name] += len(jobs)

    # 3. Log individual scraper metrics and assembled totals
    for name, cnt in platform_counts.items():
        logger.info(f"{name:<16}: {cnt} jobs collected.")

    total_scraped = len(all_jobs)
    logger.info(f"Total Scraped Jobs (Assembled): {total_scraped}")

    try:
        from backend.app.db.crud import canonicalize_url, get_job_semantic_key
    except ImportError:
        from database.db import canonicalize_url, get_job_semantic_key
    seen_links = set()
    seen_semantics = set()
    deduped_jobs = []
    for job in all_jobs:
        raw_link = job.get("apply") or job.get("apply_link") or ""
        canon_link = canonicalize_url(raw_link)
        job["apply"] = canon_link
        job["apply_link"] = canon_link
        
        sem_key = get_job_semantic_key(job.get("company"), job.get("role"))
        
        # Check both canonical URL and semantic (company + role) uniqueness
        if canon_link and canon_link in seen_links:
            continue
        if sem_key and sem_key in seen_semantics:
            continue
            
        if canon_link:
            seen_links.add(canon_link)
        if sem_key:
            seen_semantics.add(sem_key)
        deduped_jobs.append(job)
            
    duplicates_removed = total_scraped - len(deduped_jobs)
    logger.info(f"Duplicates : {duplicates_removed}")

    # 5. Filter Jobs (Chennai, Skills, Experience), Classify & Normalize
    filtered_jobs = []
    today_count = 0
    startup_count = 0
    mnc_count = 0
    product_count = 0
    today_str = datetime.now().strftime("%Y-%m-%d")

    for job in deduped_jobs:
        if filter_job(job):
            # Classify company tier across MNC, Product, and Startup
            comp_type = config.classify_company(job.get("company"), job.get("source"))
            job["company_type"] = comp_type
            if comp_type == "MNC":
                mnc_count += 1
            elif comp_type == "Product":
                product_count += 1
            else:
                startup_count += 1

            # Normalize posted date
            raw_date = job.get("posted_date")
            norm_date = normalize_posted_date(raw_date)
            job["posted_date"] = norm_date
            job["is_today"] = (norm_date == today_str)
            if job["is_today"]:
                today_count += 1
            filtered_jobs.append(job)

    # Balanced Recency Sorting: 1) Today's fresh postings first, 2) Newest posted_date
    # Ensures MNCs, Product firms, and Startups are all presented fairly without demoting MNCs
    filtered_jobs.sort(key=lambda j: (
        0 if j.get("is_today", False) else 1,
        j.get("posted_date", "")
    ), reverse=False)

    logger.info(f"Jobs matching filters : {len(filtered_jobs)} | MNCs: {mnc_count} | Product: {product_count} | Startups: {startup_count} (Today's Fresh: {today_count})")

    # 6. Deep JD Enrichment, HR Contact Extraction & Intelligent Match Scoring (5 Parallel Workers)
    logger.info(f"Enriching {len(filtered_jobs)} candidate jobs across 5 parallel background workers...")

    def _enrich_worker_task(job):
        """Worker task executed concurrently across 5 workers for each candidate job."""
        try:
            # Deep JD parsing: fetches full description, extracts exact experience, salary, stack
            enrich_job_with_jd(job)

            # Fallback to general HR email extraction if not directly extracted from JD
            if not job.get("hr_email"):
                company_name = job.get("company")
                apply_link = job.get("apply") or job.get("apply_link") or ""
                try:
                    job["hr_email"] = extract_hr_email(company_name, apply_link)
                except Exception as e:
                    logger.debug(f"Error extracting HR email for {company_name}: {e}")
                    job["hr_email"] = None
        except Exception as e:
            logger.debug(f"Error enriching {job.get('company')}: {e}")
            
        # Compute Intelligent Match Score (0 - 100%)
        job["match_score"] = calculate_match_score(job)
        return job

    if filtered_jobs:
        with ThreadPoolExecutor(max_workers=5, thread_name_prefix="EnrichWorker") as executor:
            filtered_jobs = list(executor.map(_enrich_worker_task, filtered_jobs))

    # 7. Prioritized Sorting: 1) Match Score (highest first), 2) Today's fresh postings first
    filtered_jobs.sort(key=lambda j: (
        j.get("match_score", 0),
        1 if j.get("is_today", False) else 0
    ), reverse=True)

    # Display Top Matches in Console
    if filtered_jobs:
        logger.info("Top Filtered & Scored Opportunities:")
        for idx, j in enumerate(filtered_jobs[:5], 1):
            logger.info(f"  #{idx} [{j.get('match_score')}% Match] {j.get('company')} - {j.get('role')} | Exp: {j.get('experience')} | Salary: {j.get('salary', 'Not Disclosed')} | HR: {j.get('hr_email') or 'N/A'}")

    # 8. Save to Database (returns newly_saved_jobs, duplicate_count)
    newly_saved_jobs, db_duplicates = save_jobs(filtered_jobs)
    # Sort newly_saved_jobs by match_score descending
    newly_saved_jobs.sort(key=lambda j: int(j.get("match_score", 75)), reverse=True)
    logger.info(f"Saved : {len(newly_saved_jobs)}")

    # 9. Auto-Apply Step (skipped if APPLY=false in .env)
    if config.APPLY:
        logger.info("Auto-apply is enabled (APPLY=true in .env). Executing application process...")
        try:
            from apply_jobs import main as run_apply_jobs
            run_apply_jobs(args_list=["--apply", "--yes"])
        except Exception as e:
            logger.error(f"Error during auto-apply execution: {e}")
    else:
        logger.info("Auto-apply is disabled (APPLY=false in .env). Skipping applying part.")

    # 10. Send Email Report: Aggregate all top matching opportunities for this role
    reported_jobs_map = {}
    
    # 10a. Prioritize all opportunities that passed today's filters
    for j in filtered_jobs:
        comp_key = (j.get("company") or "").lower().strip()
        role_key = (j.get("role") or "").lower().strip()
        sem_key = (comp_key, role_key)
        if sem_key not in reported_jobs_map:
            reported_jobs_map[sem_key] = j

    # 10b. Augment with active high-scoring matching opportunities already stored in DB
    try:
        from backend.app.db.session import SessionLocal
        from backend.app.db.models import Job
        db = SessionLocal()
        primary_kw = config.ROLE_KEYWORDS[0] if config.ROLE_KEYWORDS else "flutter"
        db_matches = db.query(Job).filter(Job.role.ilike(f"%{primary_kw}%")).order_by(Job.match_score.desc()).limit(35).all()
        for dj in db_matches:
            d_dict = dj.to_dict()
            comp_key = (d_dict.get("company") or "").lower().strip()
            role_key = (d_dict.get("role") or "").lower().strip()
            sem_key = (comp_key, role_key)
            if sem_key not in reported_jobs_map:
                reported_jobs_map[sem_key] = d_dict
        db.close()
    except Exception as e:
        logger.error(f"Error loading existing DB matches for email: {e}")

    # Prioritize and sort by match score descending, then recency
    jobs_to_report = list(reported_jobs_map.values())
    jobs_to_report.sort(key=lambda j: (
        int(j.get("match_score", 75)),
        1 if j.get("is_today") else 0
    ), reverse=True)

    # Cap to top 25 best matching opportunities for high quality and clean scannability
    jobs_to_report = jobs_to_report[:25]
    logger.info(f"Assembled {len(jobs_to_report)} top matching '{config.ROLE_DISPLAY_NAME}' opportunities for email alert.")

    report_total = total_scraped if total_scraped > 0 else len(jobs_to_report)
    if send_email:
        logger.info(f"User confirmed email delivery. Sending report to {recipient_email or config.RECEIVER_EMAIL}...")
        send_email_report(
            jobs_to_report, 
            report_total, 
            len(jobs_to_report), 
            duplicates_removed + db_duplicates,
            recipient_email=recipient_email,
            role_name=config.ROLE_DISPLAY_NAME
        )
    else:
        logger.info("[Pipeline] User confirmed NOT to trigger email to self. Email dispatch skipped per user confirmation.")

    # 11. Clean up database (Keep database tidy by removing jobs older than 30 days)
    delete_expired_jobs(days=30)

    logger.info("=" * 60)
    logger.info("Completed Successfully")
    logger.info(f"Finished : {datetime.now()}")
    logger.info("=" * 60)

if __name__ == "__main__":
    run()