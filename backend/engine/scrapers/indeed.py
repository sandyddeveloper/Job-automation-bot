import re
import time
from bs4 import BeautifulSoup
from loguru import logger
from urllib.parse import quote
from datetime import datetime
import threading
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager

try:
    from backend.engine.config import HEADERS, TARGET_ROLE
except ImportError:
    from config import HEADERS, TARGET_ROLE

_CHROME_DRIVER_PATH = None
_CHROME_LOCK = threading.Lock()

def _get_chromedriver_service():
    global _CHROME_DRIVER_PATH
    with _CHROME_LOCK:
        if not _CHROME_DRIVER_PATH:
            _CHROME_DRIVER_PATH = ChromeDriverManager().install()
        return Service(_CHROME_DRIVER_PATH)

def scrape_indeed(query=None, location="Chennai"):
    """
    Scrape Indeed jobs.
    Indeed heavily blocks automated requests. We will use Selenium in headless mode,
    and fallback gracefully if blocked.
    """
    search_q = query or TARGET_ROLE
    logger.info(f"Scraping Indeed for '{search_q}' in '{location}'...")
    
    encoded_query = quote(search_q)
    encoded_location = quote(location)
    
    # Indeed India URL (targeted search for Chennai)
    url = f"https://in.indeed.com/jobs?q={encoded_query}&l={encoded_location}"
    
    jobs = []
    
    chrome_options = Options()
    chrome_options.add_argument("--headless")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    # Add user-agent from config
    user_agent = HEADERS.get("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64)")
    chrome_options.add_argument(f"user-agent={user_agent}")
    
    driver = None
    try:
        service = _get_chromedriver_service()
        driver = webdriver.Chrome(service=service, options=chrome_options)
        
        logger.info(f"Navigating to: {url}")
        driver.get(url)
        # Give page time to load dynamic content
        time.sleep(5)
        
        page_title = driver.title
        page_source = driver.page_source
        
        if "cloudflare" in page_title.lower() or "attention required" in page_source.lower():
            logger.warning("Indeed returned Cloudflare block page. Gracefully failing back.")
            return jobs
            
        soup = BeautifulSoup(page_source, 'html.parser')
        # Indeed job elements are typically structured inside job_seen_beacon
        job_cards = soup.select('div.job_seen_beacon')
        
        for card in job_cards:
            try:
                # Extract role and link
                title_elem = card.select_one('.jobTitle a')
                if not title_elem:
                    continue
                    
                role = title_elem.get_text().strip()
                raw_href = title_elem.get('href', '')
                
                # Canonicalize Indeed URL by extracting unique job key (jk)
                jk_match = re.search(r'[?&]jk=([a-zA-Z0-9]+)', raw_href)
                card_jk = card.get('data-jk')
                jk = jk_match.group(1) if jk_match else card_jk
                if jk:
                    apply_link = f"https://in.indeed.com/viewjob?jk={jk}"
                elif raw_href.startswith('http'):
                    apply_link = raw_href.split('&bb=')[0].split('?bb=')[0]
                else:
                    apply_link = "https://in.indeed.com" + raw_href.split('&bb=')[0].split('?bb=')[0]
                
                # Extract company
                company_elem = card.select_one('span[data-testid="company-name"]')
                company = company_elem.get_text().strip() if company_elem else "Unknown"
                
                # Extract location
                loc_elem = card.select_one('div[data-testid="text-location"]')
                loc = loc_elem.get_text().strip() if loc_elem else location
                
                # Extract posted date
                date_elem = card.select_one('span.date')
                posted_date = date_elem.get_text().strip() if date_elem else ""
                
                jobs.append({
                    "company": company,
                    "role": role,
                    "location": loc,
                    "posted_date": posted_date or datetime.now().strftime("%Y-%m-%d"),
                    "apply": apply_link,
                    "source": "Indeed"
                })
                
            except Exception as card_err:
                logger.debug(f"Error parsing Indeed card: {card_err}")
                continue
                
        logger.info(f"Indeed Scraper: Found {len(jobs)} jobs.")
        
    except Exception as e:
        logger.error(f"Indeed Scraper failed: {e}")
        
    finally:
        if driver:
            try:
                driver.quit()
            except Exception as quit_err:
                logger.debug(f"Error closing webdriver: {quit_err}")
        
    return jobs

