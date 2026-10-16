import requests
from bs4 import BeautifulSoup
from loguru import logger
from urllib.parse import quote
from datetime import datetime

try:
    from backend.engine.config import HEADERS, TARGET_ROLE
except ImportError:
    from config import HEADERS, TARGET_ROLE

def scrape_internshala(query=None, location="chennai"):
    """
    Scrape entry-level and startup jobs from Internshala.
    URL format: https://internshala.com/jobs/keywords-{query}/location-{location}/
    """
    search_q = query or TARGET_ROLE
    logger.info(f"Scraping Internshala for '{search_q}' in '{location}'...")
    
    # URL encode query and location
    encoded_query = quote(search_q.lower())
    encoded_location = quote(location.lower())
    
    url = f"https://internshala.com/jobs/keywords-{encoded_query}/location-{encoded_location}/"
    
    jobs = []
    try:
        response = requests.get(url, headers=HEADERS, timeout=10)
        
        if response.status_code != 200:
            logger.warning(f"Internshala request failed with status: {response.status_code}")
            return jobs
            
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # Internshala job cards use class individual_internship (even for full time jobs)
        job_cards = soup.select('div.individual_internship')
        
        for card in job_cards:
            try:
                # 1. Profile / Role Title and Link
                title_elem = (
                    card.find('a', href=lambda x: x and ('/job/detail/' in x or '/internship/detail/' in x)) or
                    card.select_one('.job-title-href, #job_title, .job-internship-heading a, .profile a')
                )
                if not title_elem:
                    continue
                    
                role = title_elem.get_text().strip()
                apply_link = title_elem.get('href', '')
                if apply_link.startswith('/'):
                    apply_link = "https://internshala.com" + apply_link
                
                # 2. Company Name
                company_elem = (
                    card.find('p', class_=lambda x: x and 'company' in x) or
                    card.find('a', class_=lambda x: x and 'company' in x) or
                    card.select_one('.company_name, .company-name, .company_and_premium a')
                )
                company = company_elem.get_text().strip() if company_elem else "Unknown Startup"
                
                # 3. Location
                loc_elem = (
                    card.find('p', class_=lambda x: x and 'location' in x) or
                    card.find('a', class_=lambda x: x and 'location' in x) or
                    card.select_one('.location_link, .location_names')
                )
                loc = loc_elem.get_text().strip() if loc_elem else location.capitalize()
                
                # 4. Experience / Details
                # Experience is often listed in detail-row (e.g. "0-2 years")
                detail_rows = card.select('.detail-row')
                experience = "Fresher"
                for row in detail_rows:
                    text = row.get_text().lower()
                    if "years" in text or "experience" in text or "exp" in text:
                        experience = row.get_text().strip()
                        break
                        
                jobs.append({
                    "company": company,
                    "role": role,
                    "location": loc,
                    "experience": experience,
                    "posted_date": datetime.now().strftime("%Y-%m-%d"),
                    "apply": apply_link,
                    "source": "Internshala"
                })
                
            except Exception as card_err:
                logger.debug(f"Error parsing Internshala card: {card_err}")
                continue
                
        logger.info(f"Internshala Scraper: Found {len(jobs)} jobs.")
        
    except Exception as e:
        logger.error(f"Internshala Scraper failed: {e}")
        
    return jobs
