from datetime import datetime
from typing import Optional
from pydantic import BaseModel

class PreferenceBase(BaseModel):
    target_role: Optional[str] = "FastAPI Developer"
    locations: Optional[str] = "Chennai"
    experience: Optional[str] = "2 Years"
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
