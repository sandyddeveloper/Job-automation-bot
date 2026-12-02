# AI Job Automation Platform 🚀

A streamlined, modern full-stack application and automated career agent. It aggregates, deduplicates, enriches, and matches developer jobs (LinkedIn, Indeed) with high-speed multi-threading and an AI match scoring engine.

---

## 📁 Repository Structure

The repository is organized into **two clean, self-contained directories**:

```
Job-automation-bot/
├── backend/                  # FastAPI Server + Automation & Scraping Engine + Database
│   ├── app/                  # FastAPI Application & REST API (Port 2003)
│   │   ├── api/v1/           # API Endpoints (Auth, Jobs, Preferences, Scraper Trigger)
│   │   ├── core/             # JWT Security, Password Hashing, App Settings
│   │   ├── db/               # SQLAlchemy Models, Session, and CRUD Operations
│   │   ├── schemas/          # Pydantic Schemas for Validation
│   │   └── main.py           # FastAPI Application Entrypoint
│   │
│   ├── engine/               # 5-Worker Scraping & Enrichment Engine
│   │   ├── scrapers/         # LinkedIn, Indeed, Foundit, Internshala, ATS Crawlers
│   │   ├── extractors/       # HR Email Extractor, Deep JD Parser & Skill Enricher
│   │   ├── notifiers/        # Email Reports & Direct Mail Dispatcher
│   │   ├── config.py         # Role Profiles, Search Queries & Filter Rules
│   │   ├── pipeline.py       # 5-Worker Concurrent Scraping Pipeline
│   │   ├── scheduler.py      # Daily Scheduled Automation (APScheduler)
│   │   └── run.py            # CLI Engine Launcher
│   │
│   ├── data/                 # Persistent Storage
│   │   ├── jobs.db           # SQLite Database (280+ Active Job Records)
│   │   ├── resume.pdf        # Candidate Resume
│   │   └── cover_letter.txt  # Cover Letter Template
│   │
│   └── run.py                # Standalone Backend Launcher (`python backend/run.py`)
│
├── ui/                       # Next.js 16 Web Dashboard (Port 3000)
│   ├── src/
│   │   ├── app/              # Next.js App Router (page.tsx, layout.tsx, globals.css)
│   │   ├── components/       # UI Components (Navbar, StatsCards, FilterBar, JobCard, Modals)
│   │   └── lib/api.ts        # Type-Safe API Client with Token Management
│   └── package.json
│
├── .env                      # Active Environment Configuration
├── .env.example              # Documented Environment Template
├── requirements.txt          # Python Dependencies
├── run.py                    # Master One-Command Full-Stack Launcher
└── README.md                 # Project Documentation
```

---

## ⚡ Quick Start

### 1. Launch Both Backend & UI Together
```bash
python run.py
```
* **Web UI Dashboard:** [http://localhost:3000](http://localhost:3000)
* **Backend API Server:** [http://127.0.0.1:2003](http://127.0.0.1:2003)
* **Swagger API Docs:** [http://127.0.0.1:2003/docs](http://127.0.0.1:2003/docs)

### 2. Standalone Commands
* **Run Backend Only:** `python run.py --backend` (or `python backend/run.py`)
* **Run Web UI Only:** `python run.py --ui` (or `cd ui && npm run dev`)
* **Run Scraping Pipeline in Terminal:** `python run.py --engine` (or `python backend/engine/run.py`)

---

## 🔑 Default Demo Account

For testing:
* **Email:** `demo@jobauto.com`
* **Password:** `password123`
*(Or click **"Sign In with Demo User"** directly inside the auth modal)*