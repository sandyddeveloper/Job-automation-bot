from typing import Optional, List
from pydantic import BaseModel

class JobResponse(BaseModel):
    id: int
    company: Optional[str] = None
    role: Optional[str] = None
    location: Optional[str] = None
    experience: Optional[str] = None
    salary: Optional[str] = "Not Disclosed"
    skills: Optional[str] = None
    match_score: Optional[int] = 75
    hr_email: Optional[str] = None
    apply_link: Optional[str] = None
    posted_date: Optional[str] = None
    source: Optional[str] = None
    company_type: Optional[str] = "Startup"
    applied: bool = False
    is_saved: bool = False

    class Config:
        from_attributes = True

class JobListResponse(BaseModel):
    total: int
    page: int
    size: int
    pages: int
    items: List[JobResponse]

class JobStatsResponse(BaseModel):
    total_jobs: int
    matched_jobs: int
    applied_jobs: int
    saved_jobs: int
    fresh_today: int
    high_match_jobs: int  # >= 85% match
    user_role: Optional[str] = None

class ScrapeTriggerRequest(BaseModel):
    role: Optional[str] = None
    location: Optional[str] = None
    experience: Optional[str] = None
    email: Optional[str] = None
    send_email: Optional[bool] = False

class ScrapeTriggerResponse(BaseModel):
    message: str
    status: str
    target_role: str
    email_triggered: bool = False
    recipient_email: Optional[str] = None

class SendEmailReportRequest(BaseModel):
    email: str
    role: Optional[str] = None

class SendEmailReportResponse(BaseModel):
    success: bool
    message: str
    recipient_email: str

class EmailApplyRequest(BaseModel):
    recipient_email: Optional[str] = None
    send_to_self: bool = False
    custom_cover_letter: Optional[str] = None

class EmailApplyResponse(BaseModel):
    success: bool
    message: str
    recipient: str
    job_id: int
    sent_to_self: bool

class JobApplicationResponse(BaseModel):
    id: int
    job_id: int
    company: Optional[str] = None
    role: Optional[str] = None
    location: Optional[str] = None
    experience: Optional[str] = None
    salary: Optional[str] = None
    skills: Optional[str] = None
    match_score: Optional[int] = 75
    hr_email: Optional[str] = None
    apply_link: Optional[str] = None
    posted_date: Optional[str] = None
    company_type: Optional[str] = "Startup"
    status: str = "Under Review"
    applied_at: Optional[str] = None

class JobApplicationUpdateStatusRequest(BaseModel):
    status: str

