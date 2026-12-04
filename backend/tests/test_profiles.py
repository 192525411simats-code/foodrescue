from fastapi.testclient import TestClient

from app.database.init_db import init_db
from app.database.session import SessionLocal
from app.main import app
from app.models.models import User


init_db()
client = TestClient(app)


def register(email: str, role: str):
    db = SessionLocal()
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        db.delete(existing)
        db.commit()
    db.close()

    response = client.post("/auth/register", json={
        "full_name": f"Test {role.title()}",
        "email": email,
        "password": "strong-password",
        "role": role,
    })
    assert response.status_code == 201
    return response.json()["access_token"]


def test_ngo_profile_starts_pending():
    token = register("step5-ngo@example.com", "ngo")
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post("/profiles/ngo", headers=headers, json={
        "organization_name": "Hope Community Kitchen",
        "registration_number": "NGO-TEST-001",
        "address": "12 Relief Street",
        "latitude": 13.0827,
        "longitude": 80.2707,
        "storage_capacity": 500,
    })
    assert created.status_code == 201
    assert created.json()["verification_status"] == "pending"

    me = client.get("/profiles/ngo/me", headers=headers)
    assert me.status_code == 200


def test_volunteer_profile_is_created():
    token = register("step5-volunteer@example.com", "volunteer")
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post("/profiles/volunteer", headers=headers, json={
        "address": "24 Delivery Road",
        "latitude": 13.06,
        "longitude": 80.25,
        "is_available": True,
    })
    assert created.status_code == 201
    assert created.json()["is_available"] is True
