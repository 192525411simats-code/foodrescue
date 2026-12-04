from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_google_login_reports_missing_configuration():
    response = client.post("/auth/google", json={"id_token": "not-a-real-google-token"})
    assert response.status_code == 503
    assert "Google sign-in is not configured" in response.json()["detail"]
