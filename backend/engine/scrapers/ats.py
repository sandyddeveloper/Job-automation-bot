import requests
from loguru import logger
from datetime import datetime
try:
    from backend.engine.config import matches_target_role, matches_ats_content, TARGET_ROLE
except ImportError:
    from config import matches_target_role, matches_ats_content, TARGET_ROLE

# Top Tech companies, unicorns, and scaleups on Greenhouse and Lever with Indian engineering centers
ATS_BOARDS = [
    # Chennai-born / Chennai Major Tech Hubs
    ("fourkites", "greenhouse", "FourKites"),
    ("chargebee", "greenhouse", "Chargebee"),
    ("freshworks", "greenhouse", "Freshworks"),
    ("kissflow", "lever", "Kissflow"),
    
    # Top Product Tech Giants & Unicorns
    ("postman", "greenhouse", "Postman"),
    ("browserstack", "greenhouse", "BrowserStack"),
    ("inmobi", "greenhouse", "InMobi"),
    ("groww", "greenhouse", "Groww"),
    ("razorpay", "greenhouse", "Razorpay"),
    ("clevertap", "greenhouse", "CleverTap"),
    ("zepto", "greenhouse", "Zepto"),
    ("jupiter", "greenhouse", "Jupiter Money"),
    ("hasura", "greenhouse", "Hasura"),
    ("cars24", "greenhouse", "CARS24"),
    ("swiggy", "greenhouse", "Swiggy"),
    ("dream11", "greenhouse", "Dream11"),
    ("urbancompany", "greenhouse", "Urban Company"),
    ("slice", "greenhouse", "Slice"),
    ("airmeet", "greenhouse", "Airmeet"),
    ("dunzo", "greenhouse", "Dunzo"),
    ("navi", "greenhouse", "Navi Technologies"),
    ("phonepe", "greenhouse", "PhonePe"),
    ("curefit", "greenhouse", "Curefit"),
    
    # Lever Boards
    ("cred", "lever", "CRED"),
    ("meesho", "lever", "Meesho"),
    ("ola", "lever", "Ola"),
    ("unacademy", "lever", "Unacademy"),
    ("delhivery", "lever", "Delhivery"),
    ("spinny", "lever", "Spinny"),
    ("practo", "lever", "Practo"),
    ("shadowfax", "lever", "Shadowfax"),
    ("classplus", "lever", "Classplus"),
    ("smallcase", "lever", "smallcase"),
]

def scrape_ats_jobs(query=None, location="Chennai"):
    """
    Scrape real-time tech startup and product vacancies from live ATS platforms (Greenhouse, Lever).
    Uses direct public JSON endpoints with no third-party search engine dependency.
    """
    search_q = query or TARGET_ROLE
    logger.info(f"Scraping live ATS boards (35+ Tech Unicorns/Product firms) for '{search_q}'...")
    
    jobs = []
    today_str = datetime.now().strftime("%Y-%m-%d")
    query_terms = [q.strip().lower() for q in search_q.split() if len(q.strip()) > 2]
    
    for slug, platform, display_name in ATS_BOARDS:
        if platform == "greenhouse":
            try:
                # Query with content=true to inspect job descriptions
                url = f"https://boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true"
                r = requests.get(url, timeout=5)
                if r.status_code == 200:
                    for item in r.json().get("jobs", []):
                        title = item.get("title", "")
                        loc = item.get("location", {}).get("name") or "Chennai, Tamil Nadu"
                        apply_url = item.get("absolute_url")
                        content = item.get("content", "")
                        
                        if title and apply_url:
                            title_lower = title.lower()
                            content_lower = content.lower() if content else ""
                            # Dynamic matching using single-source-of-truth config
                            title_match = matches_target_role(title) or any(term in title_lower for term in query_terms)
                            content_match = matches_ats_content(content_lower) or any(term in content_lower for term in query_terms)
                            
                            if title_match or content_match:
                                jobs.append({
                                    "company": display_name,
                                    "role": title,
                                    "location": loc,
                                    "experience": "2 Years",
                                    "posted_date": today_str,
                                    "apply": apply_url,
                                    "source": "Startup (ATS)",
                                    "description": content[:1200] if content else ""
                                })
            except Exception as e:
                logger.debug(f"ATS Greenhouse fetch failed for {slug}: {e}")
                
        elif platform == "lever":
            try:
                url = f"https://api.lever.co/v0/postings/{slug}?mode=json"
                r = requests.get(url, timeout=5)
                if r.status_code == 200:
                    for item in r.json():
                        title = item.get("text", "")
                        loc = item.get("categories", {}).get("location") or "Chennai, Tamil Nadu"
                        apply_url = item.get("hostedUrl")
                        desc = item.get("descriptionPlain") or item.get("description") or ""
                        
                        if title and apply_url:
                            title_lower = title.lower()
                            desc_lower = desc.lower() if desc else ""
                            title_match = matches_target_role(title) or any(term in title_lower for term in query_terms)
                            desc_match = matches_ats_content(desc_lower) or any(term in desc_lower for term in query_terms)
                            
                            if title_match or desc_match:
                                jobs.append({
                                    "company": display_name,
                                    "role": title,
                                    "location": loc,
                                    "experience": "2 Years",
                                    "posted_date": today_str,
                                    "apply": apply_url,
                                    "source": "Startup (ATS)",
                                    "description": desc[:1200] if desc else ""
                                })
            except Exception as e:
                logger.debug(f"ATS Lever fetch failed for {slug}: {e}")
                
    logger.info(f"ATS Scraper: Found {len(jobs)} jobs from live Greenhouse and Lever boards.")
    return jobs

