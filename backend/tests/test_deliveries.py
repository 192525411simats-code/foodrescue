from fastapi.testclient import TestClient

from app.database.init_db import init_db
from app.database.session import SessionLocal
from app.main import app
from app.models.models import (
    DeliveryAssignment,
    FoodAllocation,
    FoodDonation,
    FoodRequest,
    NGOProfile,
    User,
    VolunteerProfile,
    VerificationStatus,
)


init_db()
client = TestClient(app)


def test_delivery_models_support_assignment_records():
    db = SessionLocal()
    db.rollback()

    assert hasattr(DeliveryAssignment, "allocation_id")
    assert hasattr(DeliveryAssignment, "volunteer_id")
    assert hasattr(FoodAllocation, "allocated_quantity")
    assert hasattr(FoodDonation, "status")
    assert hasattr(FoodRequest, "quantity_requested")
    assert hasattr(NGOProfile, "verification_status")
    assert hasattr(VolunteerProfile, "is_available")
    assert hasattr(User, "role")
    assert VerificationStatus.PENDING.value == "pending"

    db.close()


def test_qr_verification_fields_exist():
    from app.models.models import QRVerification

    assert hasattr(QRVerification, "qr_token")
    assert hasattr(QRVerification, "is_verified")
    assert hasattr(QRVerification, "verified_at")
