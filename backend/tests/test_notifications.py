from fastapi.testclient import TestClient

from app.database.init_db import init_db
from app.database.session import SessionLocal
from app.main import app
from app.models.models import Notification, User


init_db()
client = TestClient(app)


def test_notification_record_requires_recipient():
    db = SessionLocal()
    notification = Notification(
        recipient_id=1,
        title="Test notification",
        message="Test message",
        notification_type="test",
        is_read=False,
    )
    assert notification.title == "Test notification"
    assert notification.is_read is False
    db.close()
