import os
import re
from dotenv import load_dotenv

load_dotenv()

# ==========================
# PROJECT SETTINGS
# ==========================

PROJECT_NAME = "Automation Job Alert"

# ==========================
# DATABASE
# Base directory resolution
_PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))

# Resolve DATABASE_URL: env var -> backend/data/jobs.db
def _resolve_db_url():
    env_url = os.getenv("DATABASE_URL")
    if env_url:
        return env_url
    return f"sqlite:///{os.path.join(_PROJECT_ROOT, 'backend', 'data', 'jobs.db')}"

DATABASE_URL = _resolve_db_url()

# ==========================
# WHATSAPP (Twilio)
# ==========================

TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_WHATSAPP_NUMBER = os.getenv("TWILIO_WHATSAPP_NUMBER")
MY_WHATSAPP_NUMBER = os.getenv("MY_WHATSAPP_NUMBER")

# ==========================
# EMAIL (SMTP Settings)
# ==========================

EMAIL = os.getenv("EMAIL")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD")
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
RECEIVER_EMAIL = os.getenv("RECEIVER_EMAIL", "")

# ==========================
# EMAIL APPLICATION SETTINGS
# ==========================

CANDIDATE_NAME = os.getenv("CANDIDATE_NAME", "Candidate")

def _resolve_resume_path():
    env_path = os.getenv("RESUME_PATH")
    if env_path and os.path.exists(env_path):
        return env_path
    return os.path.join(_PROJECT_ROOT, "backend", "data", "resume.pdf")

RESUME_PATH = _resolve_resume_path()
EMAIL_SUBJECT_TEMPLATE = os.getenv("EMAIL_SUBJECT_TEMPLATE", "Application for {role} - {candidate_name}")

# ==========================
# AUTO APPLY SETTINGS
# ==========================

# Auto-apply feature flag. Set APPLY=false or AUTO_APPLY=false in .env to disable/skip applying.
_apply_env = os.getenv("APPLY", os.getenv("AUTO_APPLY", "false")).lower().strip()
APPLY = _apply_env in ("true", "1", "yes")
AUTO_APPLY = APPLY


# ==========================
# LOCATION FILTER
# ==========================

LOCATIONS = [
    "Chennai",
    "Greater Chennai",
    "Sholinganallur",
    "Guindy",
    "Velachery",
    "Porur",
    "Ambattur",
    "Nungambakkam",
    "T Nagar",
    "Adyar",
    "Anna Nagar",
    "Perungudi",
    "Siruseri",
    "Taramani",
    "OMR",
    "Egmore",
    "Vadapalani",
    "Saidapet"
]

# ==========================
# EXPERIENCE FILTER (Target: 2 Years Experience Only)
# ==========================

EXPERIENCE = [
    "2 Years",
    "2+ Years",
    "1-2 Years",
    "2-3 Years",
    "1-3 Years",
    "2-4 Years",
    "1 to 2 Years",
    "2 to 3 Years",
    "1 to 3 Years",
    "2 Yrs",
    "2+ Yrs",
    "1-2 Yrs",
    "2-3 Yrs",
    "Junior",
    "Associate",
    "Entry Level",
    "Intermediate",
    "Mid Level",
    "Mid-Level"
]

# ==============================================================================
# 🎯 SINGLE CONTROL POINT: TARGET JOB ROLE & SEARCH CONFIGURATION
# ==============================================================================
# 👉 Change TARGET_ROLE here (or set TARGET_ROLE=... in your .env file).
# Changing this ONE variable automatically propagates and updates everywhere:
#   1. All Scrapers' Search Queries (LinkedIn, Indeed, Internshala, ATS boards)
#   2. Job Filtering & Role Regex Matching (Chennai alone + Target Role alone)
#   3. Deep JD Technical Stack Extraction
#   4. Intelligent Match Scoring Algorithm (0-100%)
#   5. Console Banner & Terminal Dashboard
#   6. Daily Email Alert & Excel Spreadsheet Reports
#
# Supported built-in profiles (or type ANY custom role title):
#   - "FastAPI Developer"
#   - "Flutter Developer"
#   - "React Developer"
#   - "Full Stack Developer"
#   - "Node.js Developer"
#   - "Web Developer"
#   - "Python Developer"
# ==============================================================================

TARGET_ROLE = os.getenv("TARGET_ROLE", "FastAPI Developer").strip()

# Built-in optimized profiles for seamless 1-click role switching
ROLE_PROFILES = {
    "fastapi": {
        "display_name": "FastAPI Developer (Python / FastAPI)",
        "search_queries": ["FastAPI Developer", "FastAPI", "Python FastAPI"],
        "role_patterns": [r'\bfastapi\b', r'\bfast\s*api\b'],
        "role_keywords": ["fastapi", "fast api"],
        "core_stack": ["fastapi", "python", "sqlalchemy", "postgresql", "docker", "redis", "rest", "pydantic", "git", "celery", "alembic"],
        "skills": [
            "FastAPI", "Python", "Pydantic", "Starlette", "Uvicorn", "Gunicorn", "AsyncIO",
            "RESTful API", "REST API", "OpenAPI", "Swagger UI", "WebSocket", "Microservices",
            "OAuth2", "JWT Authentication", "SQLAlchemy", "Alembic", "PostgreSQL", "MySQL",
            "Redis", "Celery", "Docker", "Docker Compose", "PyTest", "Git", "GitHub", "CI/CD"
        ],
        "job_titles": [
            "FastAPI Developer", "Python FastAPI Developer", "Python / FastAPI Developer",
            "Backend Developer (FastAPI)", "Backend Engineer (FastAPI)", "FastAPI Backend Developer",
            "FastAPI Backend Engineer", "Python Backend Developer (FastAPI)", "FastAPI Software Engineer",
            "FastAPI Engineer", "Associate FastAPI Developer", "Junior FastAPI Developer"
        ]
    },
    "flutter": {
        "display_name": "Flutter Developer (Dart / Mobile)",
        "search_queries": ["Flutter Developer", "Flutter", "Flutter Mobile Developer"],
        "role_patterns": [r'\bflutter\b', r'\bdart\s*(?:developer|engineer|programmer|mobile|app)\b'],
        "role_keywords": ["flutter", "dart"],
        "core_stack": ["flutter", "dart", "bloc", "provider", "riverpod", "firebase", "rest", "git", "sqlite"],
        "skills": [
            "Flutter", "Dart", "BLoC", "Provider", "Riverpod", "GetX", "REST API", "JSON Parsing",
            "Firebase", "Push Notifications", "SQLite", "Hive", "Shared Preferences", "Git", "GitHub",
            "Android Studio", "Xcode", "Mobile App Architecture", "Clean Architecture", "CI/CD"
        ],
        "job_titles": [
            "Flutter Developer", "Flutter App Developer", "Mobile Developer (Flutter)",
            "Flutter Engineer", "Junior Flutter Developer", "Associate Flutter Developer",
            "Flutter Mobile Engineer", "Cross Platform Mobile Developer (Flutter)"
        ]
    },
    "react": {
        "display_name": "React Developer (Frontend / React.js)",
        "search_queries": ["React Developer", "React.js Developer", "React Frontend Developer"],
        "role_patterns": [r'\breact(?:\.?js)?\b', r'\bfront\s*end\b'],
        "role_keywords": ["react", "reactjs", "frontend", "front end"],
        "core_stack": ["react", "javascript", "typescript", "redux", "next.js", "html", "css", "tailwind", "git"],
        "skills": [
            "React", "React.js", "JavaScript", "TypeScript", "Redux", "Redux Toolkit", "Next.js",
            "HTML5", "CSS3", "Tailwind CSS", "Bootstrap", "RESTful API", "Axios", "GraphQL",
            "Git", "GitHub", "Webpack", "Vite", "Responsive Web Design", "Unit Testing (Jest)"
        ],
        "job_titles": [
            "React Developer", "React.js Developer", "Frontend Developer (React)",
            "React Frontend Engineer", "Junior React Developer", "Associate React Developer",
            "React Web Developer", "UI Developer (React)"
        ]
    },
    "full stack": {
        "display_name": "Full Stack Developer (Web / Full Stack)",
        "search_queries": ["Full Stack Developer", "Full Stack Engineer", "MERN Stack Developer"],
        "role_patterns": [r'\bfull\s*stack\b', r'\bmern\b', r'\bmean\b'],
        "role_keywords": ["full stack", "fullstack", "mern", "mean"],
        "core_stack": ["full stack", "react", "node", "express", "mongodb", "postgresql", "javascript", "typescript", "git"],
        "skills": [
            "Full Stack", "React", "Node.js", "Express", "MongoDB", "PostgreSQL", "JavaScript",
            "TypeScript", "RESTful API", "GraphQL", "HTML5", "CSS3", "Tailwind CSS", "Git",
            "Docker", "AWS", "CI/CD", "Redis", "Microservices"
        ],
        "job_titles": [
            "Full Stack Developer", "Full Stack Engineer", "Full Stack Web Developer",
            "MERN Stack Developer", "Junior Full Stack Developer", "Associate Full Stack Engineer"
        ]
    },
    "node": {
        "display_name": "Node.js Developer (Backend / Node.js)",
        "search_queries": ["Node.js Developer", "Node Developer", "Backend Developer Node"],
        "role_patterns": [r'\bnode(?:\.?js)?\b', r'\bexpress(?:\.?js)?\b'],
        "role_keywords": ["node", "nodejs", "express"],
        "core_stack": ["node", "express", "javascript", "typescript", "mongodb", "postgresql", "redis", "rest", "git"],
        "skills": [
            "Node.js", "Express.js", "JavaScript", "TypeScript", "MongoDB", "PostgreSQL", "MySQL",
            "Redis", "REST API", "Microservices", "Docker", "JWT", "OAuth2", "Git", "GitHub", "Jest"
        ],
        "job_titles": [
            "Node.js Developer", "Node Developer", "Backend Developer (Node.js)",
            "Node.js Backend Engineer", "Junior Node Developer", "Associate Node.js Engineer"
        ]
    },
    "web": {
        "display_name": "Web Developer (Web / Frontend)",
        "search_queries": ["Web Developer", "Frontend Web Developer", "Junior Web Developer"],
        "role_patterns": [r'\bweb\s*developer\b', r'\bweb\s*engineer\b'],
        "role_keywords": ["web developer", "frontend", "html", "css", "javascript"],
        "core_stack": ["javascript", "html", "css", "react", "git", "web", "responsive"],
        "skills": [
            "JavaScript", "HTML5", "CSS3", "React", "TypeScript", "Bootstrap", "Tailwind CSS",
            "Responsive Web Design", "RESTful API", "Git", "GitHub", "SEO Best Practices"
        ],
        "job_titles": [
            "Web Developer", "Frontend Web Developer", "Junior Web Developer",
            "Associate Web Developer", "Website Developer"
        ]
    },
    "python": {
        "display_name": "Python Developer (Python / Backend)",
        "search_queries": ["Python Developer", "Python Backend Developer", "Junior Python Developer"],
        "role_patterns": [r'\bpython\b', r'\bdjango\b', r'\bfastapi\b', r'\bflask\b'],
        "role_keywords": ["python", "django", "fastapi", "flask"],
        "core_stack": ["python", "django", "fastapi", "postgresql", "rest", "docker", "git"],
        "skills": [
            "Python", "FastAPI", "Django", "Flask", "RESTful API", "PostgreSQL", "MySQL",
            "SQLAlchemy", "Docker", "Git", "GitHub", "PyTest", "Redis", "Celery", "Linux"
        ],
        "job_titles": [
            "Python Developer", "Python Backend Developer", "Python Software Engineer",
            "Associate Python Developer", "Junior Python Developer"
        ]
    },
    "react_web_fullstack": {
        "display_name": "React, Web & Full Stack MERN Developer",
        "search_queries": [
            "React Developer",
            "Web Developer",
            "Full Stack Developer",
            "MERN Stack Developer"
        ],
        "role_patterns": [
            r'\breact(?:\.?js)?\b',
            r'\bweb\s*developer\b',
            r'\bweb\s*engineer\b',
            r'\bfull\s*stack\b',
            r'\bmern\b',
            r'\bfront\s*end\b'
        ],
        "role_keywords": ["react", "web", "full stack", "mern", "frontend", "node", "javascript"],
        "core_stack": ["react", "javascript", "typescript", "node", "express", "mongodb", "redux", "html", "css", "tailwind", "rest", "git"],
        "skills": [
            "React", "React.js", "Node.js", "Express.js", "MongoDB", "MERN Stack",
            "JavaScript", "TypeScript", "Redux", "Redux Toolkit", "Next.js",
            "HTML5", "CSS3", "Tailwind CSS", "Bootstrap", "RESTful API", "GraphQL",
            "Git", "GitHub", "Vite", "Webpack", "Responsive Web Design", "Unit Testing (Jest)"
        ],
        "job_titles": [
            "React Developer", "Web Developer", "Full Stack Developer", "MERN Stack Developer",
            "Frontend Developer (React)", "React.js Developer", "React Full Stack Developer",
            "Full Stack Web Developer", "Associate React Developer", "Junior Web Developer"
        ]
    },
    "flutter_fastapi": {
        "display_name": "Flutter & FastAPI Developer",
        "search_queries": [
            "Flutter Developer",
            "FastAPI Developer",
            "Flutter Mobile Developer",
            "Python FastAPI Developer"
        ],
        "role_patterns": [
            r'\bflutter\b',
            r'\bdart\b',
            r'\bfastapi\b',
            r'\bfast\s*api\b',
            r'\bpython\b'
        ],
        "role_keywords": ["flutter", "dart", "fastapi", "fast api", "python"],
        "core_stack": ["flutter", "dart", "fastapi", "python", "bloc", "provider", "sqlalchemy", "postgresql", "docker", "rest", "git", "sqlite"],
        "skills": [
            "Flutter", "Dart", "FastAPI", "Python", "BLoC", "Provider", "Riverpod", "SQLAlchemy",
            "RESTful API", "REST API", "Pydantic", "PostgreSQL", "SQLite", "Firebase",
            "Docker", "AsyncIO", "Git", "GitHub", "Push Notifications", "CI/CD"
        ],
        "job_titles": [
            "Flutter Developer", "FastAPI Developer", "Flutter App Developer", "Python FastAPI Developer",
            "Mobile Developer (Flutter)", "Backend Developer (FastAPI)", "Flutter Engineer",
            "FastAPI Engineer", "Junior Flutter Developer", "Junior FastAPI Developer"
        ]
    }
}

def _resolve_role_profile(target):
    target_clean = str(target).strip().lower()

    # Prioritize combined Flutter & FastAPI cluster
    if "flutter" in target_clean and ("fastapi" in target_clean or "fast api" in target_clean or "python" in target_clean):
        return ROLE_PROFILES["flutter_fastapi"]

    # Prioritize combined React, Web & Full Stack (MERN) cluster
    if any(k in target_clean for k in ["mern", "react, web", "react / web", "react web", "react developer, web"]) or (
        "react" in target_clean and ("full stack" in target_clean or "web" in target_clean)
    ):
        return ROLE_PROFILES["react_web_fullstack"]

    for key, prof in ROLE_PROFILES.items():
        if key in target_clean:
            return prof
    
    # Generic Dynamic Fallback for ANY custom role name
    key_terms = [t for t in re.findall(r'[a-zA-Z0-9+#]+', target.lower()) if t not in ["developer", "engineer", "software", "associate", "junior", "senior", "lead"]]
    if not key_terms:
        key_terms = [target.lower()]
        
    patterns = [r'\b' + re.escape(t) + r'\b' for t in key_terms]
    
    return {
        "display_name": target,
        "search_queries": [target] + [f"{t.title()} Developer" for t in key_terms if f"{t.title()} Developer".lower() != target.lower()],
        "role_patterns": patterns,
        "role_keywords": key_terms,
        "core_stack": key_terms + ["git", "rest", "docker", "database"],
        "skills": [target] + [t.title() for t in key_terms] + ["REST API", "Git", "GitHub", "SQL", "Docker", "CI/CD"],
        "job_titles": [target, f"Junior {target}", f"Associate {target}"]
    }

_active_profile = _resolve_role_profile(TARGET_ROLE)

ROLE_DISPLAY_NAME = _active_profile["display_name"]
SEARCH_QUERIES = _active_profile["search_queries"]
ROLE_PATTERNS = [re.compile(p, re.IGNORECASE) for p in _active_profile["role_patterns"]]
ROLE_KEYWORDS = _active_profile["role_keywords"]
CORE_STACK = _active_profile["core_stack"]
SKILLS = _active_profile["skills"]
JOB_TITLES = _active_profile["job_titles"]

def set_active_role(target: str):
    """
    Dynamically change the active scraping role profile at runtime.
    Recomputes display name, queries, regex patterns, keywords, and stack.
    """
    global TARGET_ROLE, _active_profile, ROLE_DISPLAY_NAME, SEARCH_QUERIES
    global ROLE_PATTERNS, ROLE_KEYWORDS, CORE_STACK, SKILLS, JOB_TITLES
    if not target or not target.strip():
        return ROLE_DISPLAY_NAME
    TARGET_ROLE = target.strip()
    _active_profile = _resolve_role_profile(TARGET_ROLE)
    ROLE_DISPLAY_NAME = _active_profile["display_name"]
    SEARCH_QUERIES = _active_profile["search_queries"]
    ROLE_PATTERNS = [re.compile(p, re.IGNORECASE) for p in _active_profile["role_patterns"]]
    ROLE_KEYWORDS = _active_profile["role_keywords"]
    CORE_STACK = _active_profile["core_stack"]
    SKILLS = _active_profile["skills"]
    JOB_TITLES = _active_profile["job_titles"]
    return ROLE_DISPLAY_NAME

def set_active_location(location: str):
    """
    Dynamically adjust target locations at runtime.
    """
    global LOCATIONS
    if location and location.strip():
        loc_list = [l.strip() for l in location.split(",") if l.strip()]
        if loc_list:
            LOCATIONS = loc_list

def matches_target_role(role_title):
    """
    Check if a given role title matches the configured TARGET_ROLE.
    Returns True if any active role pattern matches.
    """
    if not role_title:
        return False
    title_lower = str(role_title).lower()
    return any(pat.search(title_lower) for pat in ROLE_PATTERNS)

def matches_ats_content(text):
    """
    Check if job description or ATS content contains active role keywords.
    """
    if not text:
        return False
    text_lower = str(text).lower()
    return any(k.lower() in text_lower for k in ROLE_KEYWORDS)

# ==========================
# COMPANY PAGES (Job Searching Platforms Alone vs Direct Company)
# ==========================

ENABLE_COMPANY_SCRAPER = os.getenv("ENABLE_COMPANY_SCRAPER", "false").lower() in ("true", "1", "yes")

COMPANY_URLS = [
    "https://careers.hcltech.com",
    "https://careers.infosys.com",
    "https://careers.cognizant.com",
    "https://www.tcs.com/careers",
    "https://careers.wipro.com",
    "https://www.accenture.com/in-en/careers",
    "https://www.zoho.com/careers/",
    "https://www.freshworks.com/company/careers/",
    "https://www.ltimindtree.com/careers/",
    "https://www.capgemini.com/in-en/careers/",
    "https://careers.techmahindra.com",
    "https://www.paypal.com/us/webapps/mpp/jobs",
    "https://www.caterpillar.com/en/careers.html",
    "https://careers.ford.com",
    "https://careers.citigroup.com/",
    "https://www.sc.com/en/careers/",
    "https://www2.deloitte.com/ui/en/careers/careers.html"
]

# ==========================
# COMPANY TYPES & PRIORITIES (ALL TIERS: MNC, PRODUCT & STARTUPS)
# ==========================

# Tier-1 Enterprise MNCs, Global IT Services, Big 4, Global Banks & GCCs
MNC_COMPANIES = [
    # Top Global IT Services & Indian IT Giants
    "tcs", "tata consultancy", "infosys", "hcl", "hcltech", "cognizant", 
    "wipro", "accenture", "capgemini", "tech mahindra", "ltimindtree", 
    "larsen & toubro", "larsen and toubro", "l&t", "mphasis", "virtusa", 
    "hexaware", "persistent", "birlasoft", "zensar", "coforge", "ust global", 
    "genpact", "dxc", "atos", "cgi", "globallogic", "luxoft", "synechron", 
    "tekwissen", "ntt", "ntt data", "ntt ltd", "artech", "bounteous", 
    "kumaran systems", "dicetek",

    # Big 4 & Global Strategy / Advisory
    "deloitte", "ey", "ernst & young", "pwc", "pricewaterhousecoopers", "kpmg", 
    "mckinsey", "bcg", "bain",

    # Global Tech & Product Giants
    "google", "microsoft", "amazon", "apple", "meta", "oracle", "ibm", 
    "cisco", "sap", "adobe", "salesforce", "intel", "nvidia", "qualcomm", 
    "amd", "dell", "hp", "vmware", "servicenow", "intuit", "atlassian",

    # Global Banks, Fintech & Global Capability Centers (GCCs)
    "citi", "citigroup", "standard chartered", "bnp paribas", "barclays", 
    "hsbc", "jpmorgan", "jp morgan", "chase", "morgan stanley", "goldman sachs", 
    "american express", "amex", "wells fargo", "natwest", "paypal", "visa", 
    "mastercard", "fidelity", "bny mellon", "state street", "transunion", 
    "optum", "unitedhealth", "dhl", "dnb",

    # Global Engineering, Automotive & Industrial Conglomerates
    "ford", "ford motor", "caterpillar", "hitachi", "hitachi rail", "hitachi energy", 
    "siemens", "bosch", "honeywell", "philips", "ge", "ge vernova", "general electric", 
    "boeing", "wood", "applied materials", "ncr", "ncr voyix", "staples", "pearson"
]

# Established Product & Scaleup Companies
PRODUCT_COMPANIES = [
    "zoho", "freshworks", "chargebee", "browserstack", "postman", "kissflow", 
    "gupshup", "razorpay", "phonepe", "swiggy", "zomato", "cred", "zerodha", 
    "flipkart", "meesho", "pine labs", "delhivery", "inmobi", "udaan", "ola"
]

# Explicit Startup sources / platforms
STARTUP_SOURCES = [
    "Startup (ATS)", "Internshala"
]

def classify_company(company_name, source=""):
    """
    Classify a job across all industry tiers:
    - 'MNC': Global MNCs, Tier-1 IT services, Global Capability Centers (GCCs), Big 4, Global Banks
    - 'Product': Mid-tier and established product companies
    - 'Startup': Emerging startups, ATS postings, and early-stage firms
    """
    comp_lower = (company_name or "").lower().strip()
    source_lower = (source or "").lower().strip()
    
    # 1. Check explicit startup job sources first
    if any(s.lower() in source_lower for s in STARTUP_SOURCES):
        return "Startup"
        
    # 2. Check if company name matches known MNCs list
    if any(mnc in comp_lower for mnc in MNC_COMPANIES):
        return "MNC"
        
    # 3. Check if company name matches known Product companies
    if any(prod in comp_lower for prod in PRODUCT_COMPANIES):
        return "Product"
        
    # 4. Default to Startup for all other emerging / growth companies
    return "Startup"

# ==========================
# USER AGENT
# ==========================

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
    "Accept-Language": "en-US,en;q=0.9",
    "Connection": "keep-alive",
    "Upgrade-Insecure-Requests": "1"
}