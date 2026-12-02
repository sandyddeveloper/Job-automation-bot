from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import Optional
from backend.app.db.session import get_db
from backend.app.db.models import User, UserPreference
from backend.app.core.security import get_password_hash, verify_password, create_access_token
from backend.app.schemas.auth import (
    UserRegister, 
    UserLogin, 
    UserResponse, 
    TokenResponse,
    ChangePasswordRequest,
    UserProfileUpdate
)
from backend.app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

def serialize_user(user: User) -> UserResponse:
    """Helper to convert a User model into UserResponse with preference role, locations, skills, education, and phone."""
    role = user.preference.target_role if user.preference else None
    loc = user.preference.locations if user.preference else None
    skills = user.preference.skills if user.preference else None
    education = user.preference.education if user.preference else None
    phone = user.phone or (user.preference.phone if user.preference else None) or "+91 98765 43210"
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        phone=phone,
        target_role=role,
        locations=loc,
        skills=skills,
        education=education,
        is_active=user.is_active,
        created_at=user.created_at
    )

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register_user(payload: UserRegister, db: Session = Depends(get_db)):
    """Register a new public user and provision default preferences."""
    existing_user = db.query(User).filter(User.email == payload.email.lower().strip()).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )

    user = User(
        email=payload.email.lower().strip(),
        hashed_password=get_password_hash(payload.password),
        full_name=payload.full_name,
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    target_role = (payload.target_role or "Flutter Developer").strip()
    locations = (payload.locations or "Chennai").strip()

    # Provision custom preferences for the new user
    pref = UserPreference(
        user_id=user.id,
        target_role=target_role,
        locations=locations,
        experience="2 Years",
        alert_email=user.email,
        email_alerts=True,
        auto_apply=False
    )
    db.add(pref)
    db.commit()
    db.refresh(user)

    token = create_access_token(subject=user.id)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=serialize_user(user)
    )

@router.post("/login", response_model=TokenResponse)
def login_user(payload: UserLogin, db: Session = Depends(get_db)):
    """Authenticate user with email and password via JSON payload."""
    user = db.query(User).filter(User.email == payload.email.lower().strip()).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User account is deactivated."
        )

    token = create_access_token(subject=user.id)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=serialize_user(user)
    )

@router.post("/token", response_model=TokenResponse, include_in_schema=True)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """OAuth2 compatible token login for Swagger UI interactive documentation."""
    user = db.query(User).filter(User.email == form_data.username.lower().strip()).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user")

    token = create_access_token(subject=user.id)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=serialize_user(user)
    )

@router.get("/me", response_model=UserResponse)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    """Retrieve the currently authenticated user's profile."""
    return serialize_user(current_user)

@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Change the authenticated user's password."""
    if not verify_password(payload.old_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect."
        )
    if len(payload.new_password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be at least 6 characters long."
        )
    current_user.hashed_password = get_password_hash(payload.new_password)
    db.commit()
    return {"message": "Password updated successfully."}

@router.put("/profile", response_model=UserResponse)
def update_profile(
    payload: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update user personal and career profile details."""
    if payload.full_name is not None:
        current_user.full_name = payload.full_name.strip()
    if payload.phone is not None:
        current_user.phone = payload.phone.strip()

    pref = db.query(UserPreference).filter(UserPreference.user_id == current_user.id).first()
    if not pref:
        pref = UserPreference(user_id=current_user.id)
        db.add(pref)

    if payload.target_role is not None:
        pref.target_role = payload.target_role.strip()
        current_user.target_role = payload.target_role.strip()
    if payload.locations is not None:
        pref.locations = payload.locations.strip()
        current_user.locations = payload.locations.strip()
    if payload.skills is not None:
        pref.skills = payload.skills.strip()
    if payload.education is not None:
        pref.education = payload.education.strip()
    if payload.phone is not None:
        pref.phone = payload.phone.strip()

    db.commit()
    db.refresh(current_user)
    db.refresh(pref)
    return serialize_user(current_user)

