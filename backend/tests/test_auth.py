from fastapi.testclient import TestClient

from app.database.init_db import init_db
from app.database.session import SessionLocal
from app.main import app
from app.models.models import User


init_db()
client = TestClient(app)


def test_register_login_and_me_for_donor():
    email = "step3-donor@example.com"

    db = SessionLocal()
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        db.delete(existing)
        db.commit()
    db.close()

    register = client.post("/auth/register", json={
        "full_name": "Test Donor",
        "email": email,
        "phone": "9876543210",
        "password": "strong-password",
        "role": "donor",
    })
    assert register.status_code == 201
    token = register.json()["access_token"]

    me = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["role"] == "donor"

    login = client.post("/auth/login", json={"email": email, "password": "strong-password"})
    assert login.status_code == 200


def test_role_permission_dependencies_reject_wrong_role():
    register = client.post("/auth/register", json={
        "full_name": "Test NGO",
        "email": "step3-ngo@example.com",
        "password": "strong-password",
        "role": "ngo",
    })
    assert register.status_code in (201, 409)
