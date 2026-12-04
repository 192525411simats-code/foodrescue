from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.database.session import get_db
from app.models.models import DonationStatus, FoodDonation, User, UserRole
from app.schemas.donations import DonationCreate, DonationResponse, DonationStatusUpdate
from app.services.safety import validate_food_safety
from app.services.notifications import create_notification


router = APIRouter(prefix="/donations", tags=["Food Donations"])


@router.post("", response_model=DonationResponse, status_code=status.HTTP_201_CREATED)
def create_donation(
    payload: DonationCreate,
    db: Session = Depends(get_db),
    donor: User = Depends(require_roles(UserRole.DONOR)),
):
    is_safe, safety_message = validate_food_safety(
        payload.preparation_time,
        payload.safe_consumption_deadline,
        payload.quantity,
        payload.storage_details,
        payload.condition_description,
    )

    donation_status = DonationStatus.AVAILABLE if is_safe else DonationStatus.SAFETY_CHECK

    donation = FoodDonation(
        donor_id=donor.id,
        **payload.model_dump(),
        status=donation_status,
    )

    if not is_safe:
        donation.status = DonationStatus.EXPIRED if "deadline" in safety_message.lower() or "past" in safety_message.lower() else DonationStatus.REJECTED

    db.add(donation)
    db.commit()
    db.refresh(donation)

    create_notification(
        db,
        donor.id,
        "Donation submitted",
        f"{payload.food_name} was recorded with status {donation.status.value.replace('_', ' ')}.",
        "donation_created",
    )

    db.commit()

    return DonationResponse.model_validate(donation)


@router.get("/mine", response_model=list[DonationResponse])
def list_my_donations(
    db: Session = Depends(get_db),
    donor: User = Depends(require_roles(UserRole.DONOR)),
):
    donations = db.query(FoodDonation).filter(FoodDonation.donor_id == donor.id).order_by(FoodDonation.created_at.desc()).all()
    return [DonationResponse.model_validate(donation) for donation in donations]


@router.get("", response_model=list[DonationResponse])
def list_available_donations(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.NGO, UserRole.ADMIN)),
):
    donations = db.query(FoodDonation).filter(FoodDonation.status == DonationStatus.AVAILABLE).order_by(FoodDonation.safe_consumption_deadline.asc()).all()
    return [DonationResponse.model_validate(donation) for donation in donations]


@router.get("/{donation_id}", response_model=DonationResponse)
def get_donation(
    donation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.DONOR, UserRole.NGO, UserRole.ADMIN)),
):
    donation = db.get(FoodDonation, donation_id)
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    if current_user.role == UserRole.DONOR and donation.donor_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only view your own donations")
    return DonationResponse.model_validate(donation)


@router.patch("/{donation_id}/status", response_model=DonationResponse)
def update_donation_status(
    donation_id: int,
    payload: DonationStatusUpdate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(UserRole.DONOR, UserRole.ADMIN)),
):
    donation = db.get(FoodDonation, donation_id)
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    if actor.role == UserRole.DONOR and donation.donor_id != actor.id:
        raise HTTPException(status_code=403, detail="You can only update your own donations")

    donation.status = payload.status
    db.commit()
    db.refresh(donation)

    create_notification(
        db,
        actor.id,
        "Donation status updated",
        f"Your donation status has been updated to {donation.status.value.replace('_', ' ')}.",
        "donation_status_updated",
    )

    return DonationResponse.model_validate(donation)
