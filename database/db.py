"""
Compatibility shim for legacy database.db imports.
Redirects all database operations to backend.app.db.crud.
"""

from backend.app.db.crud import (
    init_db,
    save_jobs,
    get_recent_jobs,
    delete_expired_jobs,
    get_unapplied_jobs,
    mark_job_as_applied,
    cleanup_database_duplicates,
    canonicalize_url,
    get_job_semantic_key,
    SessionLocal,
    engine
)
from backend.app.db.models import Base, Job

__all__ = [
    "init_db",
    "save_jobs",
    "get_recent_jobs",
    "delete_expired_jobs",
    "get_unapplied_jobs",
    "mark_job_as_applied",
    "cleanup_database_duplicates",
    "canonicalize_url",
    "get_job_semantic_key",
    "SessionLocal",
    "engine",
    "Base",
    "Job",
]
