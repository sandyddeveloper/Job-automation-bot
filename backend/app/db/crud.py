"""
CRUD and Data Access Helpers for Job Automation Platform.
Provides unified, thread-safe access to Job records, duplicate detection,
URL canonicalization, and batch inserts.
"""

import re
from datetime import datetime, timedelta
from typing import List, Dict, Tuple, Optional
from sqlalchemy import text
from loguru import logger

from backend.app.db.session import SessionLocal, engine
from backend.app.db.models import Base, Job

def canonicalize_url(url: Optional[str]) -> str:
    """
    Normalize any job URL into a clean canonical format without tracking tokens.
    - Indeed: extracts unique job key (?jk=... or /rc/clk?jk=...) -> https://in.indeed.com/viewjob?jk={jk}
    - LinkedIn: extracts numeric job ID (/jobs/view/...) -> https://in.linkedin.com/jobs/view/{id}
    - Others: strips tracking query parameters (utm_*, refId, bb, etc.)
    """
    if not url:
        return ""
    u = str(url).strip()
    
    # Indeed: strip tracking query strings and resolve to canonical job key
    if "indeed.com" in u:
        m = re.search(r'[?&]jk=([a-zA-Z0-9]+)', u) or re.search(r'/viewjob\?jk=([a-zA-Z0-9]+)', u)
        if m:
            return f"https://in.indeed.com/viewjob?jk={m.group(1)}"
        return u.split("&bb=")[0].split("?bb=")[0]
        
    # LinkedIn: extract numeric ID
    if "linkedin.com" in u:
        m = re.search(r'(\d{8,})', u)
        if m:
            return f"https://in.linkedin.com/jobs/view/{m.group(1)}"
        return u.split("?")[0]
        
    # Internshala & general: strip query parameters
    return u.split("?")[0]

def get_job_semantic_key(company: Optional[str], role: Optional[str]) -> Optional[str]:
    """Normalize company name and role to identify identical opportunities regardless of formatting."""
    c = re.sub(r'[^a-zA-Z0-9]', '', (company or "").lower())
    for s in ["pvtltd", "privatelimited", "limited", "ltd", "inc", "technologies", "services", "consulting"]:
        c = c.replace(s, "")
    r = re.sub(r'[^a-zA-Z0-9]', '', (role or "").lower())
    return f"{c}::{r}" if c and r else None

def cleanup_database_duplicates() -> int:
    """
    Purge duplicate entries from database, keeping the latest unique entry per (company, role) and canonical link.
    """
    db = SessionLocal()
    try:
        all_jobs = db.query(Job).order_by(Job.created_at.desc(), Job.id.desc()).all()
        seen_links = set()
        seen_semantics = set()
        to_delete_ids = []
        
        for job in all_jobs:
            canon_link = canonicalize_url(job.apply_link)
            sem_key = get_job_semantic_key(job.company, job.role)
            
            is_dup = False
            if canon_link and canon_link in seen_links:
                is_dup = True
            elif sem_key and sem_key in seen_semantics:
                is_dup = True
                
            if is_dup:
                to_delete_ids.append(job.id)
            else:
                if canon_link:
                    seen_links.add(canon_link)
                if sem_key:
                    seen_semantics.add(sem_key)
                if job.apply_link != canon_link and canon_link:
                    job.apply_link = canon_link
                    
        if to_delete_ids:
            db.query(Job).filter(Job.id.in_(to_delete_ids)).delete(synchronize_session=False)
            db.commit()
            logger.info(f"Database cleanup: Removed {len(to_delete_ids)} duplicate job records.")
        return len(to_delete_ids)
    except Exception as e:
        db.rollback()
        logger.error(f"Error cleaning database duplicates: {e}")
        return 0
    finally:
        db.close()

def init_db():
    """Ensure all tables exist and run migrations if necessary."""
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables initialized successfully.")
        cleanup_database_duplicates()
    except Exception as e:
        logger.error(f"Error initializing database: {e}")
        raise

def save_jobs(jobs_data: List[Dict]) -> Tuple[List[Dict], int]:
    """
    Save a list of job dicts to the database.
    Checks for duplicates by canonical URL and (company, role) semantic uniqueness.
    Returns:
        newly_saved_jobs (list): List of newly saved job dicts.
        duplicate_count (int): Number of duplicate jobs skipped.
    """
    db = SessionLocal()
    newly_saved_jobs = []
    duplicate_count = 0

    try:
        existing_jobs = db.query(Job.apply_link, Job.company, Job.role).all()
        existing_links = {canonicalize_url(row[0]) for row in existing_jobs if row[0]}
        existing_semantics = {
            get_job_semantic_key(row[1], row[2]) 
            for row in existing_jobs if row[1] and row[2]
        }
        existing_semantics.discard(None)

        for job_dict in jobs_data:
            raw_link = job_dict.get("apply") or job_dict.get("apply_link") or ""
            canon_link = canonicalize_url(raw_link)
            job_dict["apply"] = canon_link
            job_dict["apply_link"] = canon_link
            
            company = job_dict.get("company") or ""
            role = job_dict.get("role") or ""
            sem_key = get_job_semantic_key(company, role)
            
            if canon_link and canon_link in existing_links:
                duplicate_count += 1
                continue
            if sem_key and sem_key in existing_semantics:
                duplicate_count += 1
                continue
            
            if canon_link:
                existing_links.add(canon_link)
            if sem_key:
                existing_semantics.add(sem_key)

            skills_val = job_dict.get("skills_found") or job_dict.get("skills")
            if isinstance(skills_val, list):
                skills_str = ", ".join(skills_val)
            else:
                skills_str = str(skills_val or "")

            job = Job(
                company=company,
                role=role,
                location=job_dict.get("location"),
                experience=job_dict.get("experience"),
                salary=job_dict.get("salary") or "Not Disclosed",
                skills=skills_str,
                match_score=int(job_dict.get("match_score", 75)),
                hr_email=job_dict.get("hr_email"),
                apply_link=canon_link,
                posted_date=job_dict.get("posted_date"),
                source=job_dict.get("source"),
                company_type=job_dict.get("company_type") or "Startup"
            )
            db.add(job)
            newly_saved_jobs.append(job_dict)
        
        db.commit()
        logger.info(f"Database Save: Saved {len(newly_saved_jobs)} jobs, skipped {duplicate_count} duplicates.")
    except Exception as e:
        db.rollback()
        logger.error(f"Error saving jobs to database: {e}")
        newly_saved_jobs = []
    finally:
        db.close()
        
    return newly_saved_jobs, duplicate_count

def get_recent_jobs(limit: int = 100) -> List[Dict]:
    """Retrieve the most recently added jobs."""
    db = SessionLocal()
    try:
        jobs = db.query(Job).order_by(Job.created_at.desc()).limit(limit).all()
        return [job.to_dict() for job in jobs]
    except Exception as e:
        logger.error(f"Error fetching recent jobs: {e}")
        return []
    finally:
        db.close()

def delete_expired_jobs(days: int = 30) -> int:
    """Delete jobs older than a specified number of days."""
    db = SessionLocal()
    try:
        expiration_date = datetime.utcnow() - timedelta(days=days)
        deleted = db.query(Job).filter(Job.created_at < expiration_date).delete()
        db.commit()
        if deleted > 0:
            logger.info(f"Cleaned up {deleted} expired jobs older than {days} days.")
        return deleted
    except Exception as e:
        db.rollback()
        logger.error(f"Error deleting expired jobs: {e}")
        return 0
    finally:
        db.close()

def get_unapplied_jobs(email_only: bool = False) -> List[Dict]:
    """Retrieve all jobs that have not been applied to."""
    db = SessionLocal()
    try:
        query = db.query(Job).filter(Job.applied == False)
        if email_only:
            query = query.filter(Job.hr_email.isnot(None), Job.hr_email != '')
        jobs = query.order_by(Job.created_at.desc()).all()
        return [job.to_dict() for job in jobs]
    except Exception as e:
        logger.error(f"Error fetching unapplied jobs: {e}")
        return []
    finally:
        db.close()

def mark_job_as_applied(job_id: int) -> bool:
    """Mark a specific job as applied in the database."""
    db = SessionLocal()
    try:
        job = db.query(Job).filter(Job.id == job_id).first()
        if job:
            job.applied = True
            job.applied_at = datetime.utcnow()
            db.commit()
            logger.info(f"Job ID {job_id} ({job.company}) marked as applied.")
            return True
        return False
    except Exception as e:
        db.rollback()
        logger.error(f"Error marking job {job_id} as applied: {e}")
        return False
    finally:
        db.close()
