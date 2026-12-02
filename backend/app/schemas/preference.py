from datetime import datetime
from typing import Optional
from pydantic import BaseModel

class PreferenceBase(BaseModel):
    target_role: Optional[str] = "Software Developer"
    locations: Optional[str] = "Chennai"
    experience: Optional[str] = "2 Years"
    skills: Optional[str] = "Java, SQL, React, Spring Boot, Git"
    education: Optional[str] = "BCA, SRM College, Meenambakkam, 2021-2024 • CGPA 8.3"
    phone: Optional[str] = "+91 98765 43210"
    auto_apply: Optional[bool] = False
    email_alerts: Optional[bool] = True
    alert_email: Optional[str] = None
    cover_letter: Optional[str] = None

class PreferenceUpdate(PreferenceBase):
    pass

class PreferenceResponse(PreferenceBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
