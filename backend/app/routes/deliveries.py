from datetime import datetime
from secrets import token_urlsafe

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.database.session import get_db
from app.models.models import (
    DeliveryAssignment,
    DeliveryTracking,
    DonationStatus,
    FoodAllocation,
    NGOProfile,
    QRVerification,
    User,
    UserRole,
    VolunteerProfile,
)
from app.schemas.deliveries import (
    DeliveryAction,
    DeliveryAssignmentCreate,
    DeliveryAssignmentResponse,
    DeliveryTrackingResponse,
    QRVerifyRequest,
)
from app.services.notifications import create_notification


router = APIRouter(prefix="/deliveries", tags=["Deliveries"])


@router.post("/assign", response_model=DeliveryAssignmentResponse, status_code=status.HTTP_201_CREATED)
def assign_delivery(
    payload: DeliveryAssignmentCreate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(UserRole.ADMIN, UserRole.NGO)),
):
    allocation = db.get(FoodAllocation, payload.allocation_id)
    volunteer = db.get(VolunteerProfile, payload.volunteer_id)
    if not allocation:
        raise HTTPException(status_code=404, detail="Allocation not found")
    if not volunteer:
        raise HTTPException(status_code=404, detail="Volunteer not found")
    if not volunteer.is_available:
        raise HTTPException(status_code=409, detail="Volunteer is unavailable")

    if db.query(DeliveryAssignment).filter(DeliveryAssignment.allocation_id == allocation.id).first():
        raise HTTPException(status_code=409, detail="Allocation already has a delivery assignment")

    donation = allocation.donation
    ngo = db.get(NGOProfile, allocation.ngo_id)
    if not ngo:
        raise HTTPException(status_code=404, detail="NGO not found")

    assignment = DeliveryAssignment(
        allocation_id=allocation.id,
        volunteer_id=volunteer.id,
        status="assigned",
        pickup_address=donation.pickup_address,
        delivery_address=ngo.address,
    )
    db.add(assignment)
    db.flush()

    qr = QRVerification(assignment_id=assignment.id, qr_token=token_urlsafe(24), is_verified=False)
    db.add(qr)

    allocation.status = "volunteer_assigned"
    donation.status = DonationStatus.VOLUNTEER_ASSIGNED
    create_notification(
        db,
        volunteer.user_id,
        "New delivery assignment",
        f"Delivery #{assignment.id} was assigned. Pickup: {donation.pickup_address}",
        "volunteer_assignment",
    )
    db.commit()
    db.refresh(assignment)

    return assignment_response(assignment, db)


@router.get("/mine", response_model=list[DeliveryAssignmentResponse])
def list_my_deliveries(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.VOLUNTEER)),
):
    profile = db.query(VolunteerProfile).filter(VolunteerProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Volunteer profile not found")

    assignments = db.query(DeliveryAssignment).filter(DeliveryAssignment.volunteer_id == profile.id).all()
    return [assignment_response(item, db) for item in assignments]


@router.patch("/{assignment_id}/action", response_model=DeliveryTrackingResponse)
def update_delivery_action(
    assignment_id: int,
    payload: DeliveryAction,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.VOLUNTEER, UserRole.ADMIN)),
):
    assignment = db.get(DeliveryAssignment, assignment_id)
    if not assignment:
        raise HTTPException(status_code=404, detail="Delivery assignment not found")

    if current_user.role == UserRole.VOLUNTEER:
        profile = db.query(VolunteerProfile).filter(VolunteerProfile.user_id == current_user.id).first()
        if not profile or assignment.volunteer_id != profile.id:
            raise HTTPException(status_code=403, detail="You can only update your assigned deliveries")

    assignment.status = payload.status
    if payload.status == "picked_up":
        assignment.allocation.donation.status = DonationStatus.PICKED_UP
    if payload.status == "delivered":
        assignment.allocation.donation.status = DonationStatus.DELIVERED
        assignment.allocation.status = "delivered"
    if payload.status == "failed":
        assignment.allocation.donation.status = DonationStatus.FAILED
        assignment.allocation.status = "failed"

    event = DeliveryTracking(
        assignment_id=assignment.id,
        status=payload.status,
        latitude=payload.latitude,
        longitude=payload.longitude,
        note=payload.note,
    )
    db.add(event)
    create_notification(
        db,
        current_user.id,
        "Delivery status updated",
        f"Delivery #{assignment.id} status changed to {payload.status.replace('_', ' ')}.",
        "delivery_status",
    )
    db.commit()
    db.refresh(event)

    return DeliveryTrackingResponse.model_validate(event)


@router.post("/{assignment_id}/tracking", response_model=DeliveryTrackingResponse)
def add_tracking_event(
    assignment_id: int,
    payload: DeliveryAction,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.VOLUNTEER, UserRole.ADMIN)),
):
    return update_delivery_action(assignment_id, payload, db, current_user)


@router.post("/{assignment_id}/verify-qr")
def verify_handover(
    assignment_id: int,
    payload: QRVerifyRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.VOLUNTEER, UserRole.NGO, UserRole.ADMIN)),
):
    qr = db.query(QRVerification).filter(QRVerification.assignment_id == assignment_id).first()
    if not qr:
        raise HTTPException(status_code=404, detail="QR verification record not found")
    if qr.is_verified:
        raise HTTPException(status_code=409, detail="QR handover is already verified")
    if qr.qr_token != payload.qr_token:
        raise HTTPException(status_code=400, detail="Invalid QR verification token")

    qr.is_verified = True
    qr.verified_at = datetime.utcnow()
    assignment = db.get(DeliveryAssignment, assignment_id)
    if assignment:
        assignment.status = "qr_verified"
    db.commit()
    return {"status": "verified", "assignment_id": assignment_id}


def assignment_response(assignment: DeliveryAssignment, db: Session) -> DeliveryAssignmentResponse:
    qr = db.query(QRVerification).filter(QRVerification.assignment_id == assignment.id).first()
    return DeliveryAssignmentResponse(
        id=assignment.id,
        allocation_id=assignment.allocation_id,
        volunteer_id=assignment.volunteer_id,
        status=assignment.status,
        pickup_address=assignment.pickup_address,
        delivery_address=assignment.delivery_address,
        qr_token=qr.qr_token if qr else None,
    )
