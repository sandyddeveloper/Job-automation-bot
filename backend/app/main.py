from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from loguru import logger

from backend.app.core.config import settings
from backend.app.db.session import engine, Base, SessionLocal
from backend.app.db.models import User, UserPreference
from backend.app.core.security import get_password_hash

# Import API Routers
from backend.app.api.v1.auth import router as auth_router
from backend.app.api.v1.preferences import router as preferences_router
from backend.app.api.v1.jobs import router as jobs_router
from backend.app.api.v1.scraper import router as scraper_router

def init_db_tables():
    """Create all new tables (users, user_preferences, user_job_matches) while preserving existing jobs."""
    logger.info("Initializing SQLite database tables...")
    Base.metadata.create_all(bind=engine)
    
    # Seed default demo user if none exists
    db = SessionLocal()
    try:
        existing = db.query(User).filter(User.email == "demo@jobauto.com").first()
        if not existing:
            demo_user = User(
                email="demo@jobauto.com",
                hashed_password=get_password_hash("password123"),
                full_name="Demo Candidate",
                is_active=True,
                is_superuser=True
            )
            db.add(demo_user)
            db.commit()
            db.refresh(demo_user)
            
            # Default preferences
            demo_pref = UserPreference(
                user_id=demo_user.id,
                target_role="FastAPI Developer",
                locations="Chennai",
                experience="2 Years",
                alert_email="demo@jobauto.com",
                auto_apply=False,
                email_alerts=True
            )
            db.add(demo_pref)
            db.commit()
            logger.info("Demo user provisioned: demo@jobauto.com / password123")
    finally:
        db.close()

# Initialize FastAPI App
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="SaaS Backend API for automated multi-platform job scraping, match scoring, and applications.",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Setup CORS Middleware for Next.js / React
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Startup Event
@app.on_event("startup")
def on_startup():
    init_db_tables()
    logger.info("FastAPI Job Automation SaaS server ready at http://127.0.0.1:2003")

# Mount API Routers under /api/v1
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(preferences_router, prefix=settings.API_V1_STR)
app.include_router(jobs_router, prefix=settings.API_V1_STR)
app.include_router(scraper_router, prefix=settings.API_V1_STR)

@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint for container orchestrators and monitoring."""
    return {"status": "ok", "app": settings.PROJECT_NAME, "version": settings.VERSION}

@app.get("/", tags=["Root"])
def root():
    """API Root with links to documentation."""
    return {
        "message": "Welcome to Job Automation SaaS API",
        "docs": "/docs",
        "health": "/health",
        "version": settings.VERSION
    }
