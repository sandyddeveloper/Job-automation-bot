import re
import time
import random
import requests
from bs4 import BeautifulSoup
from loguru import logger
from urllib.parse import quote
from datetime import datetime

try:
    from backend.engine.config import HEADERS, TARGET_ROLE
except ImportError:
    from config import HEADERS, TARGET_ROLE

def scrape_linkedin(query=None, location="Chennai"):
    """
    Scrape LinkedIn jobs using public search endpoint.
    Uses requests.Session() to persist cookies and handles rate limits (HTTP 429) gracefully.
    Returns:
        list of dicts: [
            {"company": "...", "role": "...", "location": "...", "posted_date": "...", "apply": "...", "source": "LinkedIn"}
        ]
    """
    search_q = query or TARGET_ROLE
    logger.info(f"Scraping LinkedIn for '{search_q}' in '{location}'...")
    
    # URL encode parameters
    encoded_query = quote(search_q)
    encoded_location = quote(location)
    
    # Create persistent session for cookie retention (Cloudflare & LinkedIn session tracking)
    session = requests.Session()
    session_headers = {
        **HEADERS,
        "Referer": f"https://www.linkedin.com/jobs/search?keywords={encoded_query}&location={encoded_location}",
        "Sec-Fetch-Dest": "empty",
        "Sec-Fetch-Mode": "cors",
        "Sec-Fetch-Site": "same-origin",
    }
    session.headers.update(session_headers)
    
    jobs = []
    page_offsets = [0, 25, 50, 75, 100]
    
    for i, start_val in enumerate(page_offsets):
        # Add polite randomized delay between pagination requests to avoid triggering bot defense
        if i > 0:
            delay = random.uniform(2.0, 3.5)
            time.sleep(delay)
            
        url = f"https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords={encoded_query}&location={encoded_location}&start={start_val}"
        
        try:
            logger.info(f"Fetching LinkedIn page start={start_val}...")
            response = session.get(url, timeout=12)
            
            # Handle rate limiting (HTTP 429: Too Many Requests)
            if response.status_code == 429:
                logger.warning(f"LinkedIn rate limit reached (HTTP 429) at start={start_val}. Waiting 6 seconds before retrying once...")
                time.sleep(6)
                response = session.get(url, timeout=12)
                
                if response.status_code == 429:
                    logger.warning(f"LinkedIn is currently rate-limiting guest requests (HTTP 429). Proceeding with {len(jobs)} collected jobs.")
                    break
            
            if response.status_code != 200:
                logger.warning(f"LinkedIn page start={start_val} returned status code: {response.status_code}")
                continue
                
            soup = BeautifulSoup(response.text, 'html.parser')
            job_cards = soup.find_all('li')
            
            page_jobs_count = 0
            for card in job_cards:
                try:
                    # Find Title and Link
                    title_tag = card.find('h3', class_='base-search-card__title')
                    link_tag = card.find('a', class_='base-card__full-link')
                    
                    if not title_tag or not link_tag:
                        continue
                        
                    role = title_tag.get_text().strip()
                    raw_href = link_tag.get('href', '').split('?')[0]
                    id_match = re.search(r'(\d{8,})', raw_href)
                    if id_match:
                        apply_link = f"https://in.linkedin.com/jobs/view/{id_match.group(1)}"
                    else:
                        apply_link = raw_href
                    
                    # Find Company Name
                    company_tag = card.find('h4', class_='base-search-card__subtitle')
                    company = "Unknown"
                    if company_tag:
                        company_anchor = company_tag.find('a')
                        company = (company_anchor.get_text() if company_anchor else company_tag.get_text()).strip()
                    
                    # Find Location
                    loc_tag = card.find('span', class_='job-search-card__location')
                    loc = loc_tag.get_text().strip() if loc_tag else location
                    
                    # Find Posted Date
                    date_tag = card.find('time')
                    posted_date = ""
                    if date_tag:
                        posted_date = date_tag.get('datetime') or date_tag.get_text().strip()
                    else:
                        listdate_tag = card.find('span', class_='job-search-card__listdate')
                        if listdate_tag:
                            posted_date = listdate_tag.get_text().strip()
                    
                    jobs.append({
                        "company": company,
                        "role": role,
                        "location": loc,
                        "posted_date": posted_date or datetime.now().strftime("%Y-%m-%d"),
                        "apply": apply_link,
                        "source": "LinkedIn"
                    })
                    page_jobs_count += 1
                    
                except Exception as card_err:
                    logger.debug(f"Error parsing a LinkedIn job card: {card_err}")
                    continue
            
            logger.info(f"LinkedIn page start={start_val}: Found {page_jobs_count} jobs.")
            if page_jobs_count == 0:
                break
                
        except Exception as e:
            logger.error(f"LinkedIn Scraper page start={start_val} failed: {e}")
            
    logger.info(f"LinkedIn Scraper: Found total of {len(jobs)} jobs.")
    return jobs
