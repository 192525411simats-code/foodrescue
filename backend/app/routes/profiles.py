from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.database.session import get_db
from app.models.models import NGOProfile, User, UserRole, VerificationStatus, VolunteerProfile
from app.schemas.profiles import (
    NGOProfileCreate,
    NGOProfileResponse,
    VerificationUpdate,
    VolunteerProfileCreate,
    VolunteerProfileResponse,
)


router = APIRouter(prefix="/profiles", tags=["Role Profiles"])


@router.post("/ngo", response_model=NGOProfileResponse, status_code=status.HTTP_201_CREATED)
def create_ngo_profile(
    payload: NGOProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.NGO)),
):
    if current_user.ngo_profile:
        raise HTTPException(status_code=409, detail="NGO profile already exists")

    existing = db.query(NGOProfile).filter(NGOProfile.registration_number == payload.registration_number).first()
    if existing:
        raise HTTPException(status_code=409, detail="Organization registration number already exists")

    profile = NGOProfile(user_id=current_user.id, verification_status=VerificationStatus.PENDING, **payload.model_dump())
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return NGOProfileResponse.model_validate(profile)


@router.get("/ngo/me", response_model=NGOProfileResponse)
def get_my_ngo_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.NGO)),
):
    profile = db.query(NGOProfile).filter(NGOProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="NGO profile not found")
    return NGOProfileResponse.model_validate(profile)


@router.post("/volunteer", response_model=VolunteerProfileResponse, status_code=status.HTTP_201_CREATED)
def create_volunteer_profile(
    payload: VolunteerProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.VOLUNTEER)),
):
    if current_user.volunteer_profile:
        raise HTTPException(status_code=409, detail="Volunteer profile already exists")

    profile = VolunteerProfile(user_id=current_user.id, **payload.model_dump())
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return VolunteerProfileResponse.model_validate(profile)


@router.get("/volunteer/me", response_model=VolunteerProfileResponse)
def get_my_volunteer_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.VOLUNTEER)),
):
    profile = db.query(VolunteerProfile).filter(VolunteerProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Volunteer profile not found")
    return VolunteerProfileResponse.model_validate(profile)


@router.patch("/ngo/{ngo_profile_id}/verification", response_model=NGOProfileResponse)
def update_ngo_verification(
    ngo_profile_id: int,
    payload: VerificationUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_roles(UserRole.ADMIN)),
):
    profile = db.get(NGOProfile, ngo_profile_id)
    if not profile:
        raise HTTPException(status_code=404, detail="NGO profile not found")

    profile.verification_status = payload.status
    db.commit()
    db.refresh(profile)
    return NGOProfileResponse.model_validate(profile)


@router.get("/ngo", response_model=list[NGOProfileResponse])
def list_ngo_profiles(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_roles(UserRole.ADMIN)),
):
    profiles = db.query(NGOProfile).order_by(NGOProfile.id).all()
    return [NGOProfileResponse.model_validate(profile) for profile in profiles]
