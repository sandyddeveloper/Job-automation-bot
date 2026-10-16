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
        # Avoid extracting support/privacy emails from large search engines/portals
        if any(portal in domain for portal in ["linkedin.com", "indeed.com", "foundit.in", "monster"]):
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
    Advanced entry point to extract HR email.
    Steps:
    1. Scan apply_link text.
    2. Extract and crawl company domain (if it's not a major job board).
    3. Query DuckDuckGo search engine for company HR email details.
    """
    logger.info(f"Extracting contact email for company: '{company_name}' (Link: {apply_link})")
    
    found_emails = set()
    
    # Step 1: Scan the apply URL page directly
    if apply_link:
        found_emails.update(extract_emails_from_url(apply_link))
        
    # Step 2: If apply_link has an external domain, try crawling its pages
    if apply_link:
        try:
            parsed = urlparse(standardize_url(apply_link))
            domain = parsed.netloc.lower()
            if not any(portal in domain for portal in ["linkedin.com", "indeed.com", "foundit.in", "monster"]):
                company_domain_url = f"{parsed.scheme}://{parsed.netloc}"
                logger.info(f"Crawling company domain: {company_domain_url}")
                found_emails.update(crawl_company_domain(company_domain_url))
        except Exception as e:
            logger.debug(f"Failed parsing domain from apply_link: {e}")

    # Validate and categorize found emails
    valid_hr_emails = []
    valid_other_emails = []

    for email in found_emails:
        try:
            # Ignore search engine noise
            if any(noise in email.lower() for noise in ["duckduckgo.com", "sentry.io", "github.com", "w3.org"]):
                continue
            valid = validate_email(email, check_deliverability=False)
            validated_email = valid.normalized
            
            local_part = validated_email.split('@')[0].lower()
            if any(keyword in local_part for keyword in HR_KEYWORDS):
                valid_hr_emails.append(validated_email)
            else:
                valid_other_emails.append(validated_email)
        except EmailNotValidError:
            continue

    if valid_hr_emails:
        logger.info(f"Discovered HR email from domain scan: {valid_hr_emails[0]}")
        return valid_hr_emails[0]
    elif valid_other_emails:
        logger.info(f"Discovered contact email from domain scan: {valid_other_emails[0]}")
        return valid_other_emails[0]

    # Step 3: Web search search-engine fallback
    search_email = extract_hr_email_via_search(company_name)
    if search_email:
        return search_email

    logger.info(f"No emails discovered for company: '{company_name}'")
    return None
