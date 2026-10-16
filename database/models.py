"""
Compatibility shim for legacy database.models imports.
Redirects to backend.app.db.models.
"""

from backend.app.db.models import Base, Job

__all__ = ["Base", "Job"]
