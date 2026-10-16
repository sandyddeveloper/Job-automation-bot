import requests
from bs4 import BeautifulSoup
from loguru import logger
from urllib.parse import quote
from datetime import datetime

try:
    from backend.engine.config import HEADERS, TARGET_ROLE
except ImportError:
    from config import HEADERS, TARGET_ROLE

def scrape_foundit(query=None, location="Chennai"):
    """
    Scrape jobs from Foundit.in (formerly Monster India).
    Attempts to fetch via Foundit SRP API and falls back to HTML scraping if it fails.
    """
    search_q = query or TARGET_ROLE
    logger.info(f"Scraping Foundit for '{search_q}' in '{location}'...")
    
    jobs = []
    
    # Try public SRP API
    try:
        # Foundit SRP API Endpoint
        encoded_query = quote(search_q)
        encoded_location = quote(location)
        
        api_headers = {
            **HEADERS,
            "Accept": "application/json",
            "Referer": "https://www.foundit.in/"
        }
        
        for offset in [0, 15, 30, 45, 60, 75]:
            api_url = f"https://api.foundit.in/api/v1/srp/jobs?query={encoded_query}&locations={encoded_location}&sort=1&limit=15&start={offset}"
            logger.info(f"Fetching Foundit API offset={offset}...")
            response = requests.get(api_url, headers=api_headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                job_listings = data.get("jobs", [])
                if not job_listings:
                    break
                for item in job_listings:
                    try:
                        role = item.get("title")
                        company_name = item.get("companyName") or item.get("company", {}).get("name", "Unknown")
                        
                        # Extract location
                        cities = item.get("locations", [])
                        city_names = [c.get("city") for c in cities if c.get("city")]
                        loc = ", ".join(city_names) if city_names else location
                        
                        # Experience
                        min_exp = item.get("minimumExperience", 0)
                        max_exp = item.get("maximumExperience", 0)
                        experience = f"{min_exp}-{max_exp} Years"
                        
                        apply_link = item.get("jdUrl") or item.get("redirectUrl")
                        posted_on = item.get("createdOn") or datetime.now().strftime("%Y-%m-%d")
                        
                        if role and apply_link:
                            jobs.append({
                                "company": company_name,
                                "role": role,
                                "location": loc,
                                "experience": experience,
                                "posted_date": posted_on,
                                "apply": apply_link,
                                "source": "Foundit"
                            })
                    except Exception as parse_err:
                        logger.debug(f"Failed to parse Foundit API job item: {parse_err}")
                        continue
                        
        if jobs:
            logger.info(f"Foundit Scraper (API): Found total of {len(jobs)} jobs.")
            return jobs
                
    except Exception as api_err:
        logger.debug(f"Foundit API scrape failed, attempting HTML fallback: {api_err}")
        
    # HTML Fallback
    try:
        html_url = f"https://www.foundit.in/srp/results?query={quote(query)}&locations={quote(location)}"
        response = requests.get(html_url, headers=HEADERS, timeout=10)
        
        if response.status_code != 200:
            logger.warning(f"Foundit HTML request failed with status: {response.status_code}")
            return jobs
            
        soup = BeautifulSoup(response.text, 'html.parser')
        cards = soup.select('div.card-container') # Typical Foundit job card
        
        for card in cards:
            try:
                title_elem = card.select_one('div.job-title a')
                company_elem = card.select_one('div.company-name')
                loc_elem = card.select_one('div.location')
                exp_elem = card.select_one('div.exp')
                
                if not title_elem:
                    continue
                    
                role = title_elem.get_text().strip()
                apply_link = title_elem['href']
                if apply_link.startswith('/'):
                    apply_link = "https://www.foundit.in" + apply_link
                    
                company = company_elem.get_text().strip() if company_elem else "Unknown"
                loc = loc_elem.get_text().strip() if loc_elem else location
                experience = exp_elem.get_text().strip() if exp_elem else "0-1 Years"
                
                jobs.append({
                    "company": company,
                    "role": role,
                    "location": loc,
                    "experience": experience,
                    "posted_date": datetime.now().strftime("%Y-%m-%d"),
                    "apply": apply_link,
                    "source": "Foundit"
                })
            except Exception as card_err:
                logger.debug(f"Error parsing Foundit HTML card: {card_err}")
                continue
                
        logger.info(f"Foundit Scraper (HTML): Found {len(jobs)} jobs.")
        
    except Exception as e:
        logger.error(f"Foundit HTML Scraper failed: {e}")
        
    return jobs
