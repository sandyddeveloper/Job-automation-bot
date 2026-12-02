from typing import Optional, List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, desc
from loguru import logger
from backend.app.db.session import get_db
from backend.app.db.models import Job, User, UserJobMatch, UserPreference
from backend.app.schemas.job import (
    JobResponse, 
    JobListResponse, 
    JobStatsResponse,
    EmailApplyRequest,
    EmailApplyResponse,
    JobApplicationResponse,
    JobApplicationUpdateStatusRequest,
)
from backend.app.api.deps import get_optional_current_user, get_current_user

router = APIRouter(prefix="/jobs", tags=["Jobs & Opportunities"])

def get_user_role_clause(target_role: Optional[str]):
    """Build an SQL alchemy filter clause targeting the user's role and relevant skills."""
    if not target_role:
        return None
    role_lower = target_role.lower().strip()
    if "flutter" in role_lower:
        return or_(Job.role.ilike("%flutter%"), Job.skills.ilike("%flutter%"))
    elif "fastapi" in role_lower:
        return or_(Job.role.ilike("%fastapi%"), Job.role.ilike("%python%"), Job.skills.ilike("%fastapi%"))
    elif "react" in role_lower:
        return or_(Job.role.ilike("%react%"), Job.skills.ilike("%react%"))
    elif "python" in role_lower:
        return or_(Job.role.ilike("%python%"), Job.skills.ilike("%python%"))
    else:
        # Stopword filtered keyword search across role and skills
        stopwords = {"developer", "engineer", "lead", "senior", "junior", "specialist", "architect"}
        keywords = [w for w in role_lower.split() if w not in stopwords and len(w) > 2]
        if keywords:
            clauses = [or_(Job.role.ilike(f"%{k}%"), Job.skills.ilike(f"%{k}%")) for k in keywords]
            return or_(*clauses)
        return or_(Job.role.ilike(f"%{role_lower}%"), Job.skills.ilike(f"%{role_lower}%"))

@router.get("/stats", response_model=JobStatsResponse)
def get_dashboard_stats(
    user_only: bool = Query(True, description="Calculate stats specifically for the user's target role"),
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve top-level dashboard metrics for summary cards tailored to current user."""
    today_str = datetime.now().strftime("%Y-%m-%d")
    base_query = db.query(Job)
    user_role = None

    if current_user:
        if current_user.preference and current_user.preference.target_role:
            user_role = current_user.preference.target_role
        elif current_user.target_role:
            user_role = current_user.target_role


    # If user is authenticated and user_only is requested, compute stats for their specific role
    if user_role and user_only:
        role_clause = get_user_role_clause(user_role)
        if role_clause is not None:
            base_query = base_query.filter(role_clause)

    total_jobs = base_query.count()
    fresh_today = base_query.filter(Job.posted_date == today_str).count()
    high_match = base_query.filter(Job.match_score >= 85).count()

    applied_count = 0
    saved_count = 0
    if current_user:
        applied_count = db.query(UserJobMatch).filter(
            UserJobMatch.user_id == current_user.id,
            UserJobMatch.is_applied == True
        ).count()
        saved_count = db.query(UserJobMatch).filter(
            UserJobMatch.user_id == current_user.id,
            UserJobMatch.is_saved == True
        ).count()
    else:
        applied_count = db.query(Job).filter(Job.applied == True).count()

    return JobStatsResponse(
        total_jobs=total_jobs,
        matched_jobs=total_jobs,
        applied_jobs=applied_count,
        saved_jobs=saved_count,
        fresh_today=fresh_today,
        high_match_jobs=high_match,
        user_role=user_role
    )

@router.get("", response_model=JobListResponse)
def list_jobs(
    q: Optional[str] = Query(None, description="Search keyword in role or company"),
    location: Optional[str] = Query(None, description="Filter by location (e.g., Chennai, Remote)"),
    company_type: Optional[str] = Query(None, description="Filter by tier: MNC, Product, Startup"),
    min_score: Optional[int] = Query(None, ge=0, le=100, description="Minimum match score percentage"),
    saved_only: bool = Query(False, description="Filter to only user's bookmarked jobs"),
    applied_only: bool = Query(False, description="Filter to only applied jobs"),
    user_only: bool = Query(True, description="Filter strictly to the current user's target role"),
    page: int = Query(1, ge=1, description="Page number"),
    size: int = Query(20, ge=1, le=100, description="Items per page"),
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """List jobs user-wise based on JWT authentication, with full multi-filter support."""
    query = db.query(Job)

    # 1. User-Wise Role Isolation (Respective User Job List via JWT)
    active_role = None
    if current_user:
        if current_user.preference and current_user.preference.target_role:
            active_role = current_user.preference.target_role
        elif current_user.target_role:
            active_role = current_user.target_role

    if active_role and user_only:
        role_clause = get_user_role_clause(active_role)
        if role_clause is not None:
            query = query.filter(role_clause)


    # 2. Search Query (within user jobs or globally)
    if q and isinstance(q, str):
        term = f"%{q.strip()}%"
        query = query.filter(or_(Job.role.ilike(term), Job.company.ilike(term), Job.skills.ilike(term)))

    # 3. Location Filter
    if location and isinstance(location, str):
        query = query.filter(Job.location.ilike(f"%{location.strip()}%"))

    # 4. Company Tier Filter
    if company_type and isinstance(company_type, str):
        query = query.filter(Job.company_type.ilike(company_type.strip()))

    # 5. Match Score Filter
    if min_score and isinstance(min_score, (int, float)):
        query = query.filter(Job.match_score >= min_score)

    # 6. User Saved/Applied Filters
    saved_job_ids = set()
    applied_job_ids = set()
    if current_user:
        user_matches = db.query(UserJobMatch).filter(UserJobMatch.user_id == current_user.id).all()
        for m in user_matches:
            if m.is_saved:
                saved_job_ids.add(m.job_id)
            if m.is_applied:
                applied_job_ids.add(m.job_id)

        if saved_only:
            query = query.filter(Job.id.in_(saved_job_ids))
        if applied_only:
            query = query.filter(Job.id.in_(applied_job_ids))

    total = query.count()
    pages = (total + size - 1) // size if total > 0 else 1

    # Sort: Match Score desc, then created_at desc
    jobs = query.order_by(desc(Job.match_score), desc(Job.id)).offset((page - 1) * size).limit(size).all()

    # Build response items with user-specific saved/applied state
    items = []
    for j in jobs:
        resp = JobResponse.model_validate(j)
        if current_user:
            resp.is_saved = j.id in saved_job_ids
            resp.applied = j.id in applied_job_ids
        items.append(resp)

    return JobListResponse(
        total=total,
        page=page,
        size=size,
        pages=pages,
        items=items
    )

@router.get("/applications", response_model=List[JobApplicationResponse])
def get_user_applications(
    status_filter: Optional[str] = Query(None, description="Filter by application status (e.g., Shortlisted, Rejected, Under Review)"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve all job applications submitted by the authenticated user with live status tracking."""
    query = (
        db.query(UserJobMatch, Job)
        .join(Job, UserJobMatch.job_id == Job.id)
        .filter(UserJobMatch.user_id == current_user.id, UserJobMatch.is_applied == True)
    )
    if status_filter:
        query = query.filter(UserJobMatch.status.ilike(f"%{status_filter.strip()}%"))

    matches = query.order_by(desc(UserJobMatch.applied_at), desc(UserJobMatch.id)).all()
    results = []
    for match, job in matches:
        results.append(
            JobApplicationResponse(
                id=match.id,
                job_id=job.id,
                company=job.company,
                role=job.role,
                location=job.location,
                experience=job.experience,
                salary=job.salary,
                skills=job.skills,
                match_score=match.match_score or job.match_score or 75,
                hr_email=job.hr_email,
                apply_link=job.apply_link,
                posted_date=job.posted_date,
                company_type=job.company_type,
                status=match.status or "Under Review",
                applied_at=match.applied_at.strftime("%d %b %Y") if match.applied_at else "Recently",
            )
        )
    return results

@router.put("/applications/{job_id}/status")
def update_application_status(
    job_id: int,
    payload: JobApplicationUpdateStatusRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update status of a job application for the current user."""
    match = db.query(UserJobMatch).filter(
        UserJobMatch.user_id == current_user.id,
        UserJobMatch.job_id == job_id,
        UserJobMatch.is_applied == True
    ).first()
    if not match:
        raise HTTPException(status_code=404, detail="Application record not found")

    match.status = payload.status
    db.commit()
    return {"message": "Application status updated successfully", "job_id": job_id, "status": match.status}

@router.get("/{job_id}", response_model=JobResponse)
def get_job_detail(
    job_id: int,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve full details of a single job opportunity."""
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    resp = JobResponse.model_validate(job)
    if current_user:
        match = db.query(UserJobMatch).filter(
            UserJobMatch.user_id == current_user.id,
            UserJobMatch.job_id == job_id
        ).first()
        if match:
            resp.is_saved = match.is_saved
            resp.applied = match.is_applied
    return resp

@router.post("/{job_id}/save")
def toggle_save_job(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Toggle bookmarking/saving a job for the current user."""
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    match = db.query(UserJobMatch).filter(
        UserJobMatch.user_id == current_user.id,
        UserJobMatch.job_id == job_id
    ).first()

    if not match:
        match = UserJobMatch(
            user_id=current_user.id,
            job_id=job_id,
            is_saved=True,
            match_score=job.match_score or 75
        )
        db.add(match)
        is_saved = True
    else:
        match.is_saved = not match.is_saved
        is_saved = match.is_saved

    db.commit()
    return {"message": "Job bookmark updated", "job_id": job_id, "is_saved": is_saved}

@router.post("/{job_id}/apply")
def mark_job_applied(
    job_id: int,
    unapply: bool = Query(False, description="Undo application status"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark a job as applied (or undo apply) for the current user."""
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    match = db.query(UserJobMatch).filter(
        UserJobMatch.user_id == current_user.id,
        UserJobMatch.job_id == job_id
    ).first()

    now = datetime.utcnow()
    if unapply:
        if match:
            match.is_applied = False
            match.applied_at = None
        other_applied = db.query(UserJobMatch).filter(
            UserJobMatch.job_id == job_id, 
            UserJobMatch.is_applied == True
        ).count()
        if other_applied == 0:
            job.applied = False
            job.applied_at = None
        db.commit()
        return {"message": "Job application status cleared", "job_id": job_id, "is_applied": False}

    if not match:
        match = UserJobMatch(
            user_id=current_user.id,
            job_id=job_id,
            is_applied=True,
            status="Under Review",
            applied_at=now,
            match_score=job.match_score or 75
        )
        db.add(match)
    else:
        match.is_applied = True
        match.status = match.status or "Under Review"
        match.applied_at = now

    job.applied = True
    job.applied_at = now
    db.commit()

    return {"message": "Job marked as applied successfully", "job_id": job_id, "applied_at": now.isoformat(), "is_applied": True}

@router.post("/{job_id}/apply-email", response_model=EmailApplyResponse)
def send_email_application(
    job_id: int,
    payload: EmailApplyRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Dispatch application email with cover letter directly to the company recruiter,
    or send a test application copy to the applicant's own email.
    """
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    dest_email = None
    if payload.send_to_self:
        dest_email = payload.recipient_email or current_user.email
    else:
        dest_email = payload.recipient_email or job.hr_email

    if not dest_email or "@" not in dest_email:
        raise HTTPException(
            status_code=400, 
            detail="No valid destination email found. Please provide an email address."
        )

    candidate_name = current_user.full_name or current_user.email.split("@")[0]

    try:
        from backend.engine.notifiers.email_apply import send_application_email
        success = send_application_email(
            job.to_dict(),
            dry_run=False,
            recipient_override=dest_email,
            custom_cover_letter=payload.custom_cover_letter,
            candidate_name=candidate_name
        )

        # When sending directly to company recruiter, update user match & application status
        if not payload.send_to_self:
            match = db.query(UserJobMatch).filter(
                UserJobMatch.user_id == current_user.id,
                UserJobMatch.job_id == job_id
            ).first()
            now = datetime.utcnow()
            if not match:
                match = UserJobMatch(
                    user_id=current_user.id,
                    job_id=job_id,
                    is_applied=True,
                    status="Under Review",
                    applied_at=now,
                    match_score=job.match_score or 75
                )
                db.add(match)
            else:
                match.is_applied = True
                match.status = match.status or "Under Review"
                match.applied_at = now

            job.applied = True
            job.applied_at = now
            db.commit()

        msg = (
            f"Test application copy successfully generated and delivered to your inbox ({dest_email})!"
            if payload.send_to_self
            else f"Application email dispatched to {job.company} HR ({dest_email}) and tracked in your pipeline!"
        )

        return EmailApplyResponse(
            success=True,
            message=msg,
            recipient=dest_email,
            job_id=job_id,
            sent_to_self=payload.send_to_self
        )
    except Exception as e:
        logger.error(f"Error sending application email: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to deliver application email: {str(e)}")

