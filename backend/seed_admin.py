from sqlalchemy import select

from app.core.security import hash_password
from app.database.init_db import init_db
from app.database.session import SessionLocal
from app.models.models import User, UserRole


DEVELOPMENT_EMAIL = "admin@foodrescue.local"
DEVELOPMENT_PASSWORD = "Admin@12345"


def seed_development_admin() -> None:
    init_db()
    db = SessionLocal()
    try:
        existing = db.scalar(select(User).where(User.email == DEVELOPMENT_EMAIL))
        if existing:
            print(f"Development admin already exists: {DEVELOPMENT_EMAIL}")
            return

        admin = User(
            full_name="FoodRescue Development Admin",
            email=DEVELOPMENT_EMAIL,
            password_hash=hash_password(DEVELOPMENT_PASSWORD),
            role=UserRole.ADMIN,
            is_active=True,
        )
        db.add(admin)
        db.commit()
        print(f"Created development admin: {DEVELOPMENT_EMAIL}")
        print("Development password: Admin@12345")
    finally:
        db.close()


if __name__ == "__main__":
    seed_development_admin()
