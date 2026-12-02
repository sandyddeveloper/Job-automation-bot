from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Text
from sqlalchemy.orm import relationship
from backend.app.db.session import Base

class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    company = Column(String, nullable=True)
    role = Column(String, nullable=True)
    location = Column(String, nullable=True)
    experience = Column(String, nullable=True)
    hr_email = Column(String, nullable=True)
    apply_link = Column(String, unique=True, nullable=True)
    posted_date = Column(String, nullable=True)
    source = Column(String, nullable=True)
    company_type = Column(String, default="Startup", nullable=True)
    match_score = Column(Integer, default=75, nullable=True)
    salary = Column(String, default="Not Disclosed", nullable=True)
    skills = Column(String, nullable=True)
    applied = Column(Boolean, default=False, nullable=False)
    applied_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    matches = relationship("UserJobMatch", back_populates="job", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "company": self.company,
            "role": self.role,
            "location": self.location,
            "experience": self.experience,
            "salary": self.salary or "Not Disclosed",
            "skills": self.skills or "",
            "match_score": self.match_score or 75,
            "hr_email": self.hr_email,
            "apply_link": self.apply_link,
            "posted_date": self.posted_date,
            "source": self.source,
            "company_type": self.company_type or "Startup",
            "applied": self.applied,
            "applied_at": self.applied_at.isoformat() if self.applied_at else None,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    is_superuser = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    preference = relationship("UserPreference", back_populates="user", uselist=False, cascade="all, delete-orphan")
    matches = relationship("UserJobMatch", back_populates="user", cascade="all, delete-orphan")

class UserPreference(Base):
    __tablename__ = "user_preferences"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    target_role = Column(String, default="FastAPI Developer", nullable=False)
    locations = Column(String, default="Chennai", nullable=False)
    experience = Column(String, default="2 Years", nullable=False)
    auto_apply = Column(Boolean, default=False, nullable=False)
    email_alerts = Column(Boolean, default=True, nullable=False)
    alert_email = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    skills = Column(String, default="Java, SQL, React, Spring Boot, Git", nullable=True)
    education = Column(String, default="BCA, SRM College, Meenambakkam, 2021-2024 • CGPA 8.3", nullable=True)
    resume_path = Column(String, nullable=True)
    cover_letter = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="preference")

class UserJobMatch(Base):
    __tablename__ = "user_job_matches"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False)
    match_score = Column(Integer, default=75, nullable=False)
    is_saved = Column(Boolean, default=False, nullable=False)
    is_applied = Column(Boolean, default=False, nullable=False)
    status = Column(String, default="Under Review", nullable=False)
    applied_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="matches")
    job = relationship("Job", back_populates="matches")
