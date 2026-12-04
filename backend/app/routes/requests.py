from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.database.session import get_db
from app.models.models import DonationStatus, FoodAllocation, FoodDonation, FoodRequest, NGOProfile, User, UserRole, VerificationStatus
from app.schemas.requests import FoodRequestCreate, FoodRequestResponse


router = APIRouter(prefix="/requests", tags=["Food Requests"])


@router.post("", response_model=FoodRequestResponse, status_code=status.HTTP_201_CREATED)
def create_food_request(
    payload: FoodRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.NGO)),
):
    ngo = db.query(NGOProfile).filter(NGOProfile.user_id == current_user.id).first()
    if not ngo:
        raise HTTPException(status_code=404, detail="Create your NGO profile first")
    if ngo.verification_status != VerificationStatus.VERIFIED:
        raise HTTPException(status_code=403, detail="NGO verification is pending or rejected")
    if payload.needed_by.replace(tzinfo=None) <= datetime.utcnow():
        raise HTTPException(status_code=422, detail="needed_by must be in the future")

    request = FoodRequest(ngo_id=ngo.id, status="pending", **payload.model_dump())
    db.add(request)
    db.commit()
    db.refresh(request)
    return FoodRequestResponse.model_validate(request)


@router.get("/mine", response_model=list[FoodRequestResponse])
def list_my_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.NGO)),
):
    ngo = db.query(NGOProfile).filter(NGOProfile.user_id == current_user.id).first()
    if not ngo:
        raise HTTPException(status_code=404, detail="Create your NGO profile first")

    requests = db.query(FoodRequest).filter(FoodRequest.ngo_id == ngo.id).order_by(FoodRequest.created_at.desc()).all()
    return [FoodRequestResponse.model_validate(request) for request in requests]


@router.post("/{request_id}/allocate", response_model=list[dict])
def allocate_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.NGO, UserRole.ADMIN)),
):
    request = db.get(FoodRequest, request_id)
    if not request:
        raise HTTPException(status_code=404, detail="Food request not found")

    eligible = db.query(FoodDonation).filter(
        FoodDonation.status == DonationStatus.AVAILABLE,
        FoodDonation.category == request.category,
        FoodDonation.quantity > 0,
    ).order_by(FoodDonation.safe_consumption_deadline.asc()).all()

    remaining = request.quantity_requested
    allocations = []

    for donation in eligible:
        if remaining <= 0:
            break

        ngo = db.get(NGOProfile, request.ngo_id)
        if not ngo or ngo.verification_status != VerificationStatus.VERIFIED:
            raise HTTPException(status_code=403, detail="NGO is not verified")

        allocated = min(donation.quantity, remaining)
        allocation = FoodAllocation(
            donation_id=donation.id,
            ngo_id=request.ngo_id,
            request_id=request.id,
            allocated_quantity=allocated,
            quantity_unit=request.quantity_unit,
            status="allocated",
        )
        db.add(allocation)

        remaining -= allocated
        if remaining <= 0:
            donation.status = DonationStatus.MATCHED

        allocations.append({"donation_id": donation.id, "allocated_quantity": allocated, "ngo_id": request.ngo_id})

    if not allocations:
        return []

    request.status = "fulfilled" if remaining <= 0 else "partially_fulfilled"
    db.commit()
    return allocations
