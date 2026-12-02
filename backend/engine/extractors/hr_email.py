import re
from urllib.parse import urljoin, urlparse, quote
import requests
from bs4 import BeautifulSoup
from email_validator import validate_email, EmailNotValidError
from loguru import logger
try:
    from backend.engine.config import HEADERS
except ImportError:
    from config import HEADERS

# Regex to match basic email formats
EMAIL_REGEX = re.compile(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}')

# Job boards, ATS platforms, and portals that must NEVER be crawled as company domains
JOB_PORTALS = {
    "linkedin.com", "indeed.com", "foundit.in", "foundit.com", "monster.com",
    "monsterindia.com", "internshala.com", "naukri.com", "naukrigulf.com",
    "glassdoor.com", "glassdoor.co.in", "wellfound.com", "angel.co",
    "instahyre.com", "cutshort.io", "unstop.com", "hirist.com",
    "hirist.tech", "shine.com", "timesjobs.com", "freshersworld.com",
    "cuvette.tech", "jobhai.com", "apna.co", "greenhouse.io", "lever.co",
    "workday.com", "smartrecruiters.com", "myworkdayjobs.com", "ashbyhq.com",
    "breezy.hr", "workable.com", "recruitee.com", "jobvite.com"
}

# Blocked fake/placeholder domains and technical noise
BLOCKED_DOMAINS = {
    "example.com", "example.org", "example.net", "test.com", "sample.com",
    "domain.com", "placeholder.com", "yoursite.com", "company.com",
    "email.com", "sentry.io", "w3.org", "github.com", "cloudflare.com",
    "duckduckgo.com", "google.com", "schema.org"
}

# Blocked local parts (generic noise / non-recruitment)
BLOCKED_PREFIXES = {
    "privacy", "abuse", "legal", "copyright", "terms", "admin", "webmaster",
    "noreply", "no-reply", "donotreply", "help", "support", "pr", "press",
    "media", "sales", "billing", "info", "contact", "security", "mailer-daemon",
    "test", "demo", "sample", "john", "jane", "user"
}

# HR-related email local parts (prefixes) for ranking/filtering
HR_KEYWORDS = ['hr', 'careers', 'recruitment', 'jobs', 'talent', 'hiring', 'career', 'recruiting', 'joinus', 'people']

def standardize_url(url):
    """Ensure url has a protocol schema."""
    if not url:
        return ""
    url = url.strip()
    if not url.startswith("http://") and not url.startswith("https://"):
        url = "https://" + url
    return url

def is_valid_recruiting_email(email: str, company_name: str = "") -> bool:
    """Strictly validate that an email belongs to an actual company recruiter/HR."""
    if not email or "@" not in email:
        return False
    email = email.lower().strip()
    
    # Reject image/script extensions
    if any(email.endswith(ext) for ext in [".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".css", ".js"]):
        return False
        
    local, domain = email.split("@", 1)
    
    # Reject RFC 2606 example / test / placeholder domains
    if any(domain == bad or domain.endswith("." + bad) for bad in BLOCKED_DOMAINS):
        return False
        
    # Reject job portal domains (candidates must not email the job board itself)
    if any(portal in domain for portal in JOB_PORTALS):
        return False
        
    # Reject generic noise / abuse / placeholder local parts
    if local in BLOCKED_PREFIXES or any(local.startswith(p + ".") or local.startswith(p + "_") for p in BLOCKED_PREFIXES):
        return False
        
    # Must have hiring keywords or be on a real corporate domain
    is_hr = any(kw in local for kw in HR_KEYWORDS)
    if is_hr:
        return True
        
    common_free_mail = {"gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com"}
    if domain not in common_free_mail:
        return True
        
    return False

def get_emails_from_text(text):
    """Find all emails in a given string of text."""
    if not text:
        return set()
    return set(EMAIL_REGEX.findall(text))

def crawl_company_domain(company_url):
    """
    Crawls a company website starting from company_url to extract potential emails.
    """
    url = standardize_url(company_url)
    if not url:
        return set()
        
    visited_urls = set()
    found_emails = set()

    try:
        response = requests.get(url, headers=HEADERS, timeout=5, allow_redirects=True)
        if response.status_code != 200:
            return found_emails
            
        visited_urls.add(response.url)
        homepage_html = response.text
        found_emails.update(get_emails_from_text(homepage_html))

        # Parse links to visit contact/careers/about pages
        soup = BeautifulSoup(homepage_html, 'html.parser')
        links_to_crawl = []
        
        for anchor in soup.find_all('a', href=True):
            href = anchor['href'].strip()
            text = anchor.get_text().lower()
            
            target_keywords = ['contact', 'career', 'about', 'join', 'recruitment', 'hiring', 'team', 'support']
            if any(kw in text or kw in href.lower() for kw in target_keywords):
                full_url = urljoin(response.url, href)
                if urlparse(full_url).netloc == urlparse(response.url).netloc:
                    if full_url not in visited_urls and len(links_to_crawl) < 4:
                        links_to_crawl.append(full_url)
        
        for sub_url in links_to_crawl:
            if sub_url in visited_urls:
                continue
            try:
                visited_urls.add(sub_url)
                sub_resp = requests.get(sub_url, headers=HEADERS, timeout=5)
                if sub_resp.status_code == 200:
                    found_emails.update(get_emails_from_text(sub_resp.text))
            except Exception as e:
                logger.debug(f"Failed to crawl sub-page {sub_url}: {e}")
    except Exception as e:
        logger.debug(f"Error crawling company domain {url}: {e}")
        
    return found_emails

def extract_emails_from_url(url):
    """Fetch a single page and pull any emails found on it."""
    url = standardize_url(url)
    if not url:
        return set()
    try:
        parsed = urlparse(url)
        domain = parsed.netloc.lower()
        if any(portal in domain for portal in JOB_PORTALS):
            return set()
            
        logger.debug(f"Scanning target URL for emails: {url}")
        resp = requests.get(url, headers=HEADERS, timeout=6)
        if resp.status_code == 200:
            return get_emails_from_text(resp.text)
    except Exception as e:
        logger.debug(f"Failed to fetch emails from {url}: {e}")
    return set()

def extract_hr_email_via_search(company_name):
    """
    Search engine fallback disabled (DuckDuckGo removed).
    """
    return None

def extract_hr_email(company_name, apply_link):
    """
    Extract verified HR or recruiter email.
    Steps:
    1. Scan apply_link text (if not a job board).
    2. Extract and crawl company domain (strictly non-job-board).
    3. Filter and validate authentic HR contacts.
    """
    logger.info(f"Extracting contact email for company: '{company_name}' (Link: {apply_link})")
    
    found_emails = set()
    
    # Step 1: Scan the apply URL page directly
    if apply_link:
        found_emails.update(extract_emails_from_url(apply_link))
        
    # Step 2: If apply_link has an external company domain, try crawling its pages
    if apply_link:
        try:
            parsed = urlparse(standardize_url(apply_link))
            domain = parsed.netloc.lower()
            if not any(portal in domain for portal in JOB_PORTALS):
                company_domain_url = f"{parsed.scheme}://{parsed.netloc}"
                logger.info(f"Crawling company domain: {company_domain_url}")
                found_emails.update(crawl_company_domain(company_domain_url))
        except Exception as e:
            logger.debug(f"Failed parsing domain from apply_link: {e}")

    # Validate and filter strictly for authentic recruiting emails
    valid_hr_emails = []

    for email in found_emails:
        try:
            valid = validate_email(email, check_deliverability=False)
            norm = valid.normalized.lower()
            if is_valid_recruiting_email(norm, company_name):
                valid_hr_emails.append(norm)
        except EmailNotValidError:
            continue

    if valid_hr_emails:
        # Prefer emails with explicit hr/careers keywords
        priority_emails = [e for e in valid_hr_emails if any(kw in e.split("@")[0] for kw in HR_KEYWORDS)]
        best = priority_emails[0] if priority_emails else valid_hr_emails[0]
        logger.info(f"Discovered authentic HR email: {best}")
        return best

    logger.info(f"No direct HR email discovered for '{company_name}' - standard portal application applies.")
    return None
