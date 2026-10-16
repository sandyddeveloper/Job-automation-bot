import os

class Settings:
    PROJECT_NAME: str = "Job Automation SaaS API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "job-auto-super-secret-jwt-key-2026-production")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Database URL resolution: prioritize environment variable, then storage/data/jobs.db, then local jobs.db
    @staticmethod
    def _get_database_url() -> str:
        env_url = os.getenv("DATABASE_URL")
        if env_url:
            return env_url
        root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
        storage_db = os.path.join(root_dir, "storage", "data", "jobs.db")
        root_db = os.path.join(root_dir, "jobs.db")
        if os.path.exists(storage_db):
            return f"sqlite:///{storage_db}"
        elif os.path.exists(root_db):
            return f"sqlite:///{root_db}"
        return f"sqlite:///{storage_db}"

    DATABASE_URL: str = _get_database_url()
    
    # Allowed CORS Origins for Next.js / React Frontend
    BACKEND_CORS_ORIGINS: list = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "http://localhost:2003",
        "http://127.0.0.1:2003",
    ]

settings = Settings()
