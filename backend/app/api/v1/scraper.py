from typing import Optional
from fastapi import APIRouter, Depends, BackgroundTasks, status, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from loguru import logger

try:
    from backend.engine import config
except ImportError:
    import config

from backend.app.db.session import get_db
from backend.app.db.models import User, UserPreference, Job
from backend.app.schemas.job import (
    ScrapeTriggerRequest,
    ScrapeTriggerResponse,
    SendEmailReportRequest,
    SendEmailReportResponse,
)
from backend.app.api.deps import get_optional_current_user

router = APIRouter(prefix="/scraper", tags=["Scraper Hub"])

def _run_background_pipeline(target_role=None, location=None, experience=None, send_email=False, recipient_email=None):
    """Background task function executing the 5-worker parallel scraping pipeline with dynamic user inputs."""
    try:
        from backend.engine.pipeline import run as execute_job_pipeline
        logger.info(
            f"[Background Worker] Starting parallel scraping pipeline: role='{target_role}', "
            f"loc='{location}', email_alert={send_email} (to: {recipient_email})..."
        )
        execute_job_pipeline(
            target_role=target_role,
            location=location,
            experience=experience,
            send_email=send_email,
            recipient_email=recipient_email
        )
        logger.info("[Background Worker] Parallel pipeline finished successfully.")
    except Exception as e:
        logger.error(f"[Background Worker] Error running pipeline: {e}")

@router.post("/trigger", response_model=ScrapeTriggerResponse, status_code=status.HTTP_202_ACCEPTED)
def trigger_scraper(
    payload: Optional[ScrapeTriggerRequest] = None,
    background_tasks: BackgroundTasks = None,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """
    Trigger the 5-worker parallel scraper pipeline dynamically with user-provided parameters.
    Allows user to specify:
    - Target role (e.g. Flutter Developer, FastAPI Developer, React Developer, etc.)
    - Target location
    - Notification email
    - Explicit confirmation whether to trigger an email alert to themselves or not.
    """
    # 1. Resolve role, location, experience, and recipient email
    target_role = (payload.role if payload and payload.role else None) or config.ROLE_DISPLAY_NAME
    target_loc = (payload.location if payload and payload.location else None) or "Chennai"
    target_exp = (payload.experience if payload and payload.experience else None) or "2 Years"
    
    # User's email for report
    user_email = (payload.email if payload and payload.email else None)
    if not user_email and current_user:
        user_email = current_user.email
    if not user_email:
        user_email = config.RECEIVER_EMAIL

    send_email = bool(payload.send_email) if (payload and payload.send_email is not None) else False

    # 2. Persist target role and preferences in UserPreference if available
    try:
        user_id = current_user.id if current_user else 1
        pref = db.query(UserPreference).filter(UserPreference.user_id == user_id).first()
        if not pref:
            pref = db.query(UserPreference).first()
        if pref:
            if target_role:
                pref.target_role = target_role
            if target_loc:
                pref.locations = target_loc
            if target_exp:
                pref.experience = target_exp
            if user_email:
                pref.alert_email = user_email
            pref.email_alerts = send_email
            db.commit()
    except Exception as e:
        logger.warning(f"Could not update UserPreference in DB: {e}")

    # 3. Dispatch to background thread pool
    background_tasks.add_task(
        _run_background_pipeline,
        target_role=target_role,
        location=target_loc,
        experience=target_exp,
        send_email=send_email,
        recipient_email=user_email
    )

    confirmation_msg = (
        f"5-Worker parallel scraper dispatched for '{target_role}'. "
        + (f"Email report will be sent to {user_email} upon completion." if send_email else "Email notification was disabled per your confirmation.")
    )

    return ScrapeTriggerResponse(
        message=confirmation_msg,
        status="RUNNING",
        target_role=target_role,
        email_triggered=send_email,
        recipient_email=user_email if send_email else None
    )

@router.post("/send-email-report", response_model=SendEmailReportResponse)
def send_email_report_now(
    payload: SendEmailReportRequest,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """
    Explicitly trigger sending the latest high-match opportunities and Excel report 
    directly to the specified email address.
    """
    target_email = payload.email.strip()
    if not target_email or "@" not in target_email:
        raise HTTPException(status_code=400, detail="Please provide a valid email address.")

    role_filter = payload.role or config.ROLE_DISPLAY_NAME

    try:
        from backend.engine.notifiers.email import send_email_report
        
        # Load active matching opportunities from DB
        jobs_query = db.query(Job)
        if payload.role:
            primary_term = payload.role.split()[0]
            jobs_query = jobs_query.filter(Job.role.ilike(f"%{primary_term}%"))
            
        jobs_list = [j.to_dict() for j in jobs_query.order_by(Job.match_score.desc()).limit(25).all()]
        
        if not jobs_list:
            # Fallback to top overall jobs in DB
            jobs_list = [j.to_dict() for j in db.query(Job).order_by(Job.match_score.desc()).limit(25).all()]

        total_scraped = len(jobs_list)
        sent = send_email_report(
            jobs_list, 
            total_scraped, 
            len(jobs_list), 
            0, 
            recipient_email=target_email, 
            role_name=role_filter
        )

        return SendEmailReportResponse(
            success=True,
            message=f"Job alert report ({len(jobs_list)} positions for '{role_filter}') generated and sent to {target_email}!",
            recipient_email=target_email
        )
    except Exception as e:
        logger.error(f"Error sending manual email report: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to deliver email report: {str(e)}")

@router.get("/status")
def get_scraper_status(db: Session = Depends(get_db)):
    """Check current scraping status and active role profile."""
    total_jobs = db.query(Job).count()
    return {
        "status": "IDLE",
        "active_role": config.ROLE_DISPLAY_NAME,
        "search_queries": config.SEARCH_QUERIES,
        "total_jobs_in_db": total_jobs,
        "server_time": datetime.utcnow().isoformat()
    }

