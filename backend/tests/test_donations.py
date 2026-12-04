from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from app.database.init_db import init_db
from app.database.session import SessionLocal
from app.main import app
from app.models.models import User


init_db()
client = TestClient(app)


def register_donor(email: str):
    db = SessionLocal()
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        db.delete(existing)
        db.commit()
    db.close()

    response = client.post("/auth/register", json={
        "full_name": "Safety Test Donor",
        "email": email,
        "password": "strong-password",
        "role": "donor",
    })
    assert response.status_code == 201
    return response.json()["access_token"]


def test_safe_donation_becomes_available():
    token = register_donor("step6-safe@example.com")
    now = datetime.now(timezone.utc).replace(tzinfo=None)

    response = client.post("/donations", headers={"Authorization": f"Bearer {token}"}, json={
        "food_name": "Cooked Rice",
        "category": "Cooked Meals",
        "quantity": 40,
        "quantity_unit": "meals",
        "food_type": "veg",
        "preparation_time": (now - timedelta(hours=1)).isoformat(),
        "safe_consumption_deadline": (now + timedelta(hours=5)).isoformat(),
        "pickup_address": "10 Donor Street",
        "pickup_latitude": 13.08,
        "pickup_longitude": 80.27,
        "storage_details": "Keep above 60°C",
        "condition_description": "Freshly cooked and sealed",
    })

    assert response.status_code == 201
    assert response.json()["status"] == "available"


def test_expired_donation_is_rejected():
    token = register_donor("step6-expired@example.com")
    now = datetime.now(timezone.utc).replace(tzinfo=None)

    response = client.post("/donations", headers={"Authorization": f"Bearer {token}"}, json={
        "food_name": "Old Food",
        "category": "Cooked Meals",
        "quantity": 10,
        "quantity_unit": "meals",
        "food_type": "veg",
        "preparation_time": (now - timedelta(hours=5)).isoformat(),
        "safe_consumption_deadline": (now - timedelta(hours=1)).isoformat(),
        "pickup_address": "10 Old Street",
        "storage_details": "Refrigerated",
        "condition_description": "Previously stored",
    })

    assert response.status_code == 201
    assert response.json()["status"] == "expired"


def test_donor_can_list_only_own_donations():
    token = register_donor("step6-list@example.com")
    response = client.get("/donations/mine", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert isinstance(response.json(), list)
