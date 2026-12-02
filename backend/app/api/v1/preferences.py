from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional
from backend.app.db.session import get_db
from backend.app.db.models import User, UserPreference
from backend.app.schemas.preference import PreferenceUpdate, PreferenceResponse
from backend.app.api.deps import get_current_user

router = APIRouter(prefix="/preferences", tags=["User Preferences"])

@router.get("", response_model=PreferenceResponse)
def get_user_preferences(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get the current authenticated user's job search preferences and filters."""
    pref = db.query(UserPreference).filter(UserPreference.user_id == current_user.id).first()
    if not pref:
        pref = UserPreference(
            user_id=current_user.id,
            target_role=current_user.target_role or "Software Engineer",
            locations=current_user.locations or "Chennai",
            experience="2 Years",
            alert_email=current_user.email
        )
        db.add(pref)
        db.commit()
        db.refresh(pref)
    return PreferenceResponse.model_validate(pref)

@router.put("", response_model=PreferenceResponse)
def update_user_preferences(
    payload: PreferenceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update the current authenticated user's job search preferences."""
    pref = db.query(UserPreference).filter(UserPreference.user_id == current_user.id).first()
    if not pref:
        pref = UserPreference(user_id=current_user.id)
        db.add(pref)

    update_data = payload.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(pref, field, val)

    # Sync target_role and locations directly on User model for instant JWT / profile coherence
    if "target_role" in update_data and update_data["target_role"]:
        current_user.target_role = update_data["target_role"]
    if "locations" in update_data and update_data["locations"]:
        current_user.locations = update_data["locations"]

    db.commit()
    db.refresh(pref)
    return PreferenceResponse.model_validate(pref)


