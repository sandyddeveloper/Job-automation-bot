from typing import Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, desc
from backend.app.db.session import get_db
from backend.app.db.models import Job, User, UserJobMatch, UserPreference
from backend.app.schemas.job import JobResponse, JobListResponse, JobStatsResponse
from backend.app.api.deps import get_optional_current_user, get_current_user

router = APIRouter(prefix="/jobs", tags=["Jobs & Opportunities"])

@router.get("/stats", response_model=JobStatsResponse)
def get_dashboard_stats(
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve top-level dashboard metrics for summary cards."""
    today_str = datetime.now().strftime("%Y-%m-%d")
    total_jobs = db.query(Job).count()
    fresh_today = db.query(Job).filter(Job.posted_date == today_str).count()
    high_match = db.query(Job).filter(Job.match_score >= 85).count()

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
        high_match_jobs=high_match
    )

@router.get("", response_model=JobListResponse)
def list_jobs(
    q: Optional[str] = Query(None, description="Search keyword in role or company"),
    location: Optional[str] = Query(None, description="Filter by location (e.g., Chennai, Remote)"),
    company_type: Optional[str] = Query(None, description="Filter by tier: MNC, Product, Startup"),
    min_score: Optional[int] = Query(None, ge=0, le=100, description="Minimum match score percentage"),
    saved_only: bool = Query(False, description="Filter to only user's bookmarked jobs"),
    applied_only: bool = Query(False, description="Filter to only applied jobs"),
    page: int = Query(1, ge=1, description="Page number"),
    size: int = Query(20, ge=1, le=100, description="Items per page"),
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """List jobs with full multi-filter support, recency sorting, and user interaction states."""
    query = db.query(Job)

    # 1. Search Query
    if q:
        term = f"%{q.strip()}%"
        query = query.filter(or_(Job.role.ilike(term), Job.company.ilike(term), Job.skills.ilike(term)))

    # 2. Location Filter
    if location:
        query = query.filter(Job.location.ilike(f"%{location.strip()}%"))

    # 3. Company Tier Filter
    if company_type:
        query = query.filter(Job.company_type.ilike(company_type.strip()))

    # 4. Match Score Filter
    if min_score:
        query = query.filter(Job.match_score >= min_score)

    # 5. User Saved/Applied Filters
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
    pages = (total + size - 1) // size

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
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark a job as applied for the current user."""
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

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
            applied_at=now,
            match_score=job.match_score or 75
        )
        db.add(match)
    else:
        match.is_applied = True
        match.applied_at = now

    job.applied = True
    job.applied_at = now
    db.commit()

    return {"message": "Job marked as applied successfully", "job_id": job_id, "applied_at": now.isoformat()}
