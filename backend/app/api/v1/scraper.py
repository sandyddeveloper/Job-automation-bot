from fastapi import APIRouter, Depends, BackgroundTasks, status
from sqlalchemy.orm import Session
from datetime import datetime
from loguru import logger
try:
    from backend.engine import config
except ImportError:
    import config
from backend.app.db.session import get_db
from backend.app.schemas.job import ScrapeTriggerResponse
from backend.app.api.deps import get_current_user

router = APIRouter(prefix="/scraper", tags=["Scraper Hub"])

def _run_background_pipeline():
    """Background task function executing the 5-worker parallel scraping pipeline."""
    try:
        from backend.engine.pipeline import run as execute_job_pipeline
        logger.info("[Background Worker] Starting parallel scraping pipeline execution...")
        execute_job_pipeline()
        logger.info("[Background Worker] Parallel pipeline finished successfully.")
    except Exception as e:
        logger.error(f"[Background Worker] Error running pipeline: {e}")

@router.post("/trigger", response_model=ScrapeTriggerResponse, status_code=status.HTTP_202_ACCEPTED)
def trigger_scraper(
    background_tasks: BackgroundTasks,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Trigger the 5-worker parallel scraper pipeline in the background.
    Responds immediately without blocking the client.
    """
    background_tasks.add_task(_run_background_pipeline)
    return ScrapeTriggerResponse(
        message="5-Worker parallel scraper dispatched successfully in the background.",
        status="RUNNING",
        target_role=config.ROLE_DISPLAY_NAME
    )

@router.get("/status")
def get_scraper_status(db: Session = Depends(get_db)):
    """Check current scraping status and active role profile."""
    from backend.app.db.models import Job
    total_jobs = db.query(Job).count()
    return {
        "status": "IDLE",
        "active_role": config.ROLE_DISPLAY_NAME,
        "search_queries": config.SEARCH_QUERIES,
        "total_jobs_in_db": total_jobs,
        "server_time": datetime.utcnow().isoformat()
    }
