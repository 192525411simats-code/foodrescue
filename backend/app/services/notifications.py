from sqlalchemy.orm import Session

from app.models.models import Notification


def create_notification(
    db: Session,
    recipient_id: int,
    title: str,
    message: str,
    notification_type: str,
) -> Notification:
    notification = Notification(
        recipient_id=recipient_id,
        title=title,
        message=message,
        notification_type=notification_type,
        is_read=False,
    )
    db.add(notification)
    return notification
