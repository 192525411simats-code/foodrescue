from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from app.database.init_db import init_db
from app.database.session import SessionLocal
from app.main import app
from app.models.models import NGOProfile, User, VerificationStatus


init_db()
client = TestClient(app)


def create_verified_ngo():
    db = SessionLocal()
    email = "step7-ngo@example.com"
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        db.delete(existing)
        db.commit()

    register = client.post("/auth/register", json={
        "full_name": "Verified NGO",
        "email": email,
        "password": "strong-password",
        "role": "ngo",
    })
    token = register.json()["access_token"]

    profile_response = client.post("/profiles/ngo", headers={"Authorization": f"Bearer {token}"}, json={
        "organization_name": "Verified Hope Kitchen",
        "registration_number": "NGO-STEP7",
        "address": "1 Verified Street",
        "latitude": 13.08,
        "longitude": 80.27,
        "storage_capacity": 1000,
    })
    profile_id = profile_response.json()["id"]

    profile = db.query(NGOProfile).filter(NGOProfile.id == profile_id).first()
    profile.verification_status = VerificationStatus.VERIFIED
    db.commit()
    db.close()
    return token


def test_verified_ngo_can_submit_request():
    token = create_verified_ngo()
    needed_by = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(hours=6)

    response = client.post("/requests", headers={"Authorization": f"Bearer {token}"}, json={
        "category": "Cooked Meals",
        "quantity_requested": 50,
        "quantity_unit": "meals",
        "urgency": "high",
        "needed_by": needed_by.isoformat(),
    })

    assert response.status_code == 201
    assert response.json()["status"] == "pending"
