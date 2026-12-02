import re
import html
import requests
from bs4 import BeautifulSoup
from loguru import logger

try:
    from backend.engine.config import HEADERS, SKILLS
except ImportError:
    from config import HEADERS, SKILLS

# Compile regex patterns for experience extraction
EXP_PATTERNS = [
    # "2 - 4 years", "2 to 5 yrs", "2-3 years of experience"
    re.compile(r'(\d+)\s*(?:-|to)\s*(\d+)\s*(?:\+|plus)?\s*(?:years?|yrs?)(?:\s*(?:of)?\s*(?:relevant|hands-on|work|industry)?\s*(?:experience|exp))?', re.IGNORECASE),
    # "2+ years of experience", "3+ yrs"
    re.compile(r'(\d+)\s*(?:\+|plus)\s*(?:years?|yrs?)(?:\s*(?:of)?\s*(?:relevant|hands-on|work|industry)?\s*(?:experience|exp))?', re.IGNORECASE),
    # "minimum 2 years", "min 3 yrs"
    re.compile(r'(?:minimum|min|at least)\s*(?:of)?\s*(\d+)\s*(?:years?|yrs?)', re.IGNORECASE),
    # "experience: 2 - 4 years"
    re.compile(r'(?:experience|exp)\s*[:\-]\s*(\d+)\s*(?:-|to)?\s*(\d+)?\s*(?:\+|plus)?\s*(?:years?|yrs?)', re.IGNORECASE),
]

# Compile regex patterns for salary / CTC extraction in India
SALARY_PATTERNS = [
    # "8 - 12 LPA", "6 to 10 lpa", "15 LPA"
    re.compile(r'(\d+(?:\.\d+)?)\s*(?:-|to)\s*(\d+(?:\.\d+)?)\s*(?:lpa|lakhs?(?:\s*per\s*annum)?)', re.IGNORECASE),
    re.compile(r'(\d+(?:\.\d+)?)\s*(?:lpa|lakhs?(?:\s*per\s*annum)?)', re.IGNORECASE),
    # "₹6,00,000 - ₹12,00,000", "Rs. 50,000 - 80,000 per month"
    re.compile(r'(?:₹|rs\.?|inr)\s*([\d,.]*\d)\s*(?:-|to)\s*(?:₹|rs\.?|inr)?\s*([\d,.]*\d)\s*(?:per\s*(?:month|year|annum)|p\.a\.|pm)?', re.IGNORECASE),
    re.compile(r'(?:₹|rs\.?|inr)\s*([\d,.]*\d)\s*(?:per\s*(?:month|year|annum)|p\.a\.|pm|lpa)?', re.IGNORECASE),
]

# Email detection in job descriptions
EMAIL_REGEX = re.compile(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}')

def extract_experience_from_text(text):
    """
    Parse the exact required years of experience from job description text.
    Returns:
        str: e.g., '2-4 Years', '2+ Years', or None if not found.
    """
    if not text:
        return None
        
    for pat in EXP_PATTERNS:
        match = pat.search(text)
        if match:
            groups = [g for g in match.groups() if g is not None]
            if len(groups) == 2:
                return f"{groups[0]}-{groups[1]} Years"
            elif len(groups) == 1:
                return f"{groups[0]}+ Years"
    return None

def extract_salary_from_text(text):
    """
    Extract compensation or salary bracket from text if mentioned.
    Returns:
        str: e.g., '8 - 12 LPA', 'Rs. 6,00,000 - 10,00,000', or 'Not Disclosed'.
    """
    if not text:
        return "Not Disclosed"
        
    for pat in SALARY_PATTERNS:
        match = pat.search(text)
        if match:
            matched_str = match.group(0).strip()
            # Clean up redundant spaces and normalize currency representation
            cleaned = re.sub(r'\s+', ' ', matched_str)
            cleaned = cleaned.replace("₹", "Rs. ")
            if any(k in cleaned.lower() for k in ["lpa", "lakh", "rs", "inr"]) and re.search(r'\d', cleaned):
                return cleaned
    return "Not Disclosed"

def extract_skills_from_text(text, skill_list=None):
    """
    Identify matching technical skills from job description text.
    Returns:
        list of str: Detected technologies (e.g., ['FastAPI', 'Python', 'PostgreSQL', 'Docker'])
    """
    if not text:
        return []
    target_skills = skill_list or SKILLS
    detected = []
    text_lower = text.lower()
    
    for skill in target_skills:
        # Use word boundaries to avoid false substrings (e.g. avoiding 'go' in 'good')
        esc = re.escape(skill.lower())
        if re.search(r'\b' + esc + r'\b', text_lower):
            detected.append(skill)
            
    # Dedup while preserving order
    return list(dict.fromkeys(detected))

def extract_recruiter_email_from_text(text):
    """
    Extract direct hiring or careers emails explicitly mentioned in the job description.
    """
    if not text:
        return None
    emails = EMAIL_REGEX.findall(text)
    for email in emails:
        em_lower = email.lower().strip()
        # Filter out common false positives and image/format extensions
        if any(em_lower.endswith(ext) for ext in [".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".js", ".css"]):
            continue
        if "@" not in em_lower:
            continue
        local_part, domain = em_lower.split("@", 1)
        # Block dummy and portal domains
        if any(bad in domain for bad in ["example.", "test.", "sample.", "domain.", "internshala.", "linkedin.", "indeed.", "sentry.", "github.", "w3.", "schema."]):
            continue
        if any(local_part == bad for bad in ["noreply", "no-reply", "privacy", "abuse", "support", "help", "admin", "john", "jane"]):
            continue
        if any(kw in local_part for kw in ["careers", "hr", "talent", "recruitment", "jobs", "hiring", "apply", "join", "people"]):
            return email
    return None

def fetch_linkedin_full_jd(job_id):
    """
    Fetch the complete, rich job description HTML/text for a LinkedIn posting
    using LinkedIn's public guest jobPosting endpoint.
    """
    if not job_id:
        return ""
    try:
        url = f"https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/{job_id}"
        r = requests.get(url, headers=HEADERS, timeout=8)
        if r.status_code == 200:
            soup = BeautifulSoup(r.text, 'html.parser')
            desc_elem = soup.select_one('.show-more-less-html__markup, .description__text, .decorated-job-posting__details')
            if desc_elem:
                return desc_elem.get_text(separator=' ', strip=True)
            return soup.get_text(separator=' ', strip=True)
    except Exception as e:
        logger.debug(f"Failed to fetch LinkedIn full JD for {job_id}: {e}")
    return ""

def enrich_job_with_jd(job):
    """
    Deep-analyze a job dictionary:
    1. Fetches full JD if available (LinkedIn, ATS, etc.)
    2. Parses exact experience (updating 'N/A' or vague terms)
    3. Parses compensation/salary
    4. Identifies technical skills detected in the JD
    5. Extracts recruiter email if written in the posting
    """
    apply_url = job.get("apply") or job.get("apply_link") or ""
    source = job.get("source", "")
    full_text = job.get("description", "")
    
    # 1. Fetch deeper description if not present
    if not full_text:
        if source == "LinkedIn":
            id_match = re.search(r'(\d{8,})', apply_url)
            if id_match:
                full_text = fetch_linkedin_full_jd(id_match.group(1))
    # Clean HTML entities in company and role
    if job.get("company"):
        job["company"] = html.unescape(job["company"]).strip()
    if job.get("role"):
        job["role"] = html.unescape(job["role"]).strip()
    if full_text:
        full_text = html.unescape(full_text).strip()

    # Combine role, snippet, and full text for comprehensive extraction
    search_corpus = f"{job.get('role', '')} {job.get('description', '')} {job.get('experience', '')}"
    
    # 2. Extract precise experience
    parsed_exp = extract_experience_from_text(search_corpus)
    if parsed_exp:
        job["experience"] = parsed_exp
    elif not job.get("experience") or job.get("experience") in ["N/A", "Entry Level", ""]:
        job["experience"] = "2 Years (Targeted)"
        
    # 3. Extract salary / CTC
    job["salary"] = extract_salary_from_text(search_corpus)
    
    # 4. Extract detected skills
    job["skills_found"] = extract_skills_from_text(search_corpus)
    
    # 5. Extract direct recruiter email from JD if not already found
    if not job.get("hr_email"):
        em = extract_recruiter_email_from_text(full_text)
        if em:
            job["hr_email"] = em
            
    return job
