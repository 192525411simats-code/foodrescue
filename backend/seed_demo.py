from datetime import datetime, timedelta
from secrets import token_urlsafe

from sqlalchemy import select

from app.core.security import hash_password
from app.database.init_db import init_db
from app.database.session import SessionLocal
from app.models.models import (
    DeliveryAssignment,
    DonationStatus,
    FoodAllocation,
    FoodDonation,
    FoodRequest,
    NGOProfile,
    QRVerification,
    User,
    UserRole,
    VerificationStatus,
    VolunteerProfile,
)


DEMO_PASSWORD = "Demo@12345"


def get_or_create_user(db, email: str, full_name: str, role: UserRole) -> User:
    user = db.scalar(select(User).where(User.email == email))
    if user:
        return user

    user = User(
        full_name=full_name,
        email=email,
        phone="9876543210",
        password_hash=hash_password(DEMO_PASSWORD),
        role=role,
        is_active=True,
    )
    db.add(user)
    db.flush()
    return user


def seed_demo() -> None:
    init_db()
    db = SessionLocal()
    try:
        admin = get_or_create_user(db, "admin@foodrescue.local", "FoodRescue Development Admin", UserRole.ADMIN)
        donor = get_or_create_user(db, "donor@foodrescue.demo", "Demo Food Donor", UserRole.DONOR)
        ngo_user = get_or_create_user(db, "ngo@foodrescue.demo", "Demo NGO Coordinator", UserRole.NGO)
        volunteer_user = get_or_create_user(db, "volunteer@foodrescue.demo", "Demo Volunteer", UserRole.VOLUNTEER)

        ngo = db.scalar(select(NGOProfile).where(NGOProfile.user_id == ngo_user.id))
        if not ngo:
            ngo = NGOProfile(
                user_id=ngo_user.id,
                organization_name="Hope Community Kitchen",
                registration_number="DEMO-NGO-001",
                address="12 Relief Street, Chennai",
                latitude=13.0827,
                longitude=80.2707,
                storage_capacity=500,
                verification_status=VerificationStatus.VERIFIED,
            )
            db.add(ngo)
            db.flush()

        volunteer = db.scalar(select(VolunteerProfile).where(VolunteerProfile.user_id == volunteer_user.id))
        if not volunteer:
            volunteer = VolunteerProfile(
                user_id=volunteer_user.id,
                address="24 Delivery Road, Chennai",
                latitude=13.0600,
                longitude=80.2500,
                is_available=True,
            )
            db.add(volunteer)
            db.flush()

        donation = db.scalar(select(FoodDonation).where(FoodDonation.food_name == "Demo Vegetarian Meals"))
        if not donation:
            now = datetime.utcnow()
            donation = FoodDonation(
                donor_id=donor.id,
                food_name="Demo Vegetarian Meals",
                category="Cooked Meals",
                quantity=50,
                quantity_unit="meals",
                food_type="veg",
                preparation_time=now - timedelta(hours=1),
                safe_consumption_deadline=now + timedelta(hours=6),
                pickup_address="10 Donor Street, Chennai",
                pickup_latitude=13.0418,
                pickup_longitude=80.2341,
                storage_details="Keep in insulated containers above 60°C",
                condition_description="Freshly cooked, sealed, and suitable for immediate distribution",
                status=DonationStatus.VOLUNTEER_ASSIGNED,
            )
            db.add(donation)
            db.flush()

        request = db.scalar(select(FoodRequest).where(FoodRequest.ngo_id == ngo.id, FoodRequest.category == "Cooked Meals"))
        if not request:
            request = FoodRequest(
                ngo_id=ngo.id,
                category="Cooked Meals",
                quantity_requested=50,
                quantity_unit="meals",
                urgency="high",
                needed_by=datetime.utcnow() + timedelta(hours=8),
                status="fulfilled",
            )
            db.add(request)
            db.flush()

        allocation = db.scalar(select(FoodAllocation).where(FoodAllocation.donation_id == donation.id, FoodAllocation.ngo_id == ngo.id))
        if not allocation:
            allocation = FoodAllocation(
                donation_id=donation.id,
                ngo_id=ngo.id,
                request_id=request.id,
                allocated_quantity=50,
                quantity_unit="meals",
                status="volunteer_assigned",
            )
            db.add(allocation)
            db.flush()

        assignment = db.scalar(select(DeliveryAssignment).where(DeliveryAssignment.allocation_id == allocation.id))
        if not assignment:
            assignment = DeliveryAssignment(
                allocation_id=allocation.id,
                volunteer_id=volunteer.id,
                status="accepted",
                pickup_address=donation.pickup_address,
                delivery_address=ngo.address,
            )
            db.add(assignment)
            db.flush()

        qr = db.scalar(select(QRVerification).where(QRVerification.assignment_id == assignment.id))
        if not qr:
            qr = QRVerification(
                assignment_id=assignment.id,
                qr_token=token_urlsafe(24),
                is_verified=False,
            )
            db.add(qr)
            db.flush()

        db.commit()

        print("Development demo seed complete.")
        print("Password for every demo account: Demo@12345")
        print("Admin: admin@foodrescue.local")
        print("Donor: donor@foodrescue.demo")
        print("NGO: ngo@foodrescue.demo")
        print("Volunteer: volunteer@foodrescue.demo")
        print(f"QR handover token: {qr.qr_token}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_demo()
