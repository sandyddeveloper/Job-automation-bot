# AI Job Automation SaaS Platform 🚀

A modern full-stack web application and automated career agent that aggregates, deduplicates, enriches, and matches developer jobs (LinkedIn, Indeed) with high-speed multi-threading and an AI match scoring engine.

---

## 🌟 Key Features

1. **Next.js 16 Glassmorphic Dashboard**:
   - Modern dark theme with custom glassmorphism effects (`Outfit` & `Inter` typography).
   - Real-time statistics cards: Total Scraped, Posted Today, High Matches (85%+), and Saved/Applied.
   - Live search by company, job title, skills, or location.
   - Dynamic company tier filtering: MNCs, Product Companies, and Startups.
   - Match score threshold slider and status toggles.

2. **AI Job Matching & Instant Cover Letter Engine**:
   - Calculates candidate match scores based on customizable tech stacks (FastAPI, Flutter, React, Full Stack).
   - Generates tailored, production-ready cover letters customized to each specific role and company.
   - One-click copy for HR emails and cover letter templates.
   - Direct 1-click application tracking.

3. **High-Performance 5-Worker Scraper Engine**:
   - Built on `concurrent.futures.ThreadPoolExecutor` for parallel scraping and deep JD parsing.
   - Triggerable directly from the UI header with real-time status indicators.
   - Avoids rate limits through rotating headers and exponential backoff.

4. **Multi-Tenant FastAPI Backend on Port 2003**:
   - JWT authentication (`/api/v1/auth`) with bcrypt password hashing.
   - User preferences management (`/api/v1/preferences`) to customize roles, minimum match threshold, and email notifications.
   - Swagger / OpenAPI documentation available out-of-the-box at `http://127.0.0.1:2003/docs`.

---

## 🏗️ Architecture

```
Job-automation-bot/
├── backend/                  # FastAPI Backend API (Port 2003)
│   └── app/
│       ├── api/v1/           # Auth, Jobs, Preferences, Scraper routes
│       ├── core/             # JWT Security & Settings
│       ├── db/               # SQLite Models & Database Session
│       ├── schemas/          # Pydantic Schemas
│       └── main.py           # FastAPI application entrypoint
├── frontend/                 # Next.js 16 Web Dashboard (Port 3000)
│   ├── src/
│   │   ├── app/              # App Router (page.tsx, layout.tsx, globals.css)
│   │   ├── components/       # UI Components (Navbar, JobCard, Modals, Stats)
│   │   └── lib/api.ts        # Type-safe API Client with auth tokens
├── scraper/                  # LinkedIn & Indeed multi-threaded crawlers
├── extractor/                # JD enrichment & AI contact extraction
├── jobs.db                   # SQLite database (jobs, users, preferences)
├── start_saas.py             # One-click full-stack launcher
└── run_server.py             # Standalone FastAPI launcher
```

---

## 🚀 Getting Started

### 1. Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 2. Launching Both Servers in One Click
Run the unified runner from the project root:
```bash
python start_saas.py
```

Or start them individually:

**Backend (FastAPI)**:
```bash
python run_server.py
# Running on http://127.0.0.1:2003
# Interactive Swagger Docs: http://127.0.0.1:2003/docs
```

**Frontend (Next.js)**:
```bash
cd frontend
npm run dev
# Running on http://localhost:3000
```

---

## 🔑 Default Demo Account

For quick testing, the database is pre-seeded with a demo user:
- **Email**: `demo@jobauto.com`
- **Password**: `password123`

---

## 📡 Key API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/auth/register` | Register a new user account |
| `POST` | `/api/v1/auth/login` | Login and receive JWT access token |
| `GET` | `/api/v1/jobs/stats` | Summary statistics of all scraped jobs |
| `GET` | `/api/v1/jobs` | Filtered & paginated jobs feed with match scoring |
| `GET` | `/api/v1/jobs/{id}` | Detailed job view with tailored cover letter |
| `POST` | `/api/v1/jobs/{id}/apply` | Toggle job applied status |
| `POST` | `/api/v1/jobs/{id}/save` | Toggle saved/bookmarked job |
| `GET` | `/api/v1/preferences` | Retrieve user preferences and targeted roles |
| `PUT` | `/api/v1/preferences` | Update target roles, experience, and alert settings |
| `POST` | `/api/v1/scraper/trigger` | Trigger 5-worker parallel scraper in background |
| `GET` | `/api/v1/scraper/status` | Check live status of scraping tasks |