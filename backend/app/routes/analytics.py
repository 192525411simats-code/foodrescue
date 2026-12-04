from collections import Counter
from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.database.session import get_db
from app.models.models import DonationStatus, FoodDonation, NGOProfile, User, UserRole, VerificationStatus, VolunteerProfile


router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/summary")
def analytics_summary(
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(UserRole.ADMIN)),
):
    donations = db.query(FoodDonation).all()

    total_quantity = sum(item.quantity for item in donations)
    completed = sum(item.status == DonationStatus.DELIVERED for item in donations)
    active_donors = db.query(User).filter(User.role == UserRole.DONOR, User.is_active.is_(True)).count()
    verified_ngos = db.query(NGOProfile).filter(NGOProfile.verification_status == VerificationStatus.VERIFIED).count()
    active_volunteers = db.query(VolunteerProfile).filter(VolunteerProfile.is_available.is_(True)).count()

    category_counts = Counter(item.category for item in donations)
    status_counts = Counter(item.status.value for item in donations)

    monthly: Counter[str] = Counter()
    for item in donations:
        key = item.created_at.strftime("%Y-%m")
        monthly[key] += item.quantity

    return {
        "total_donations": len(donations),
        "total_quantity_donated": round(total_quantity, 2),
        "completed_deliveries": completed,
        "active_donors": active_donors,
        "verified_ngos": verified_ngos,
        "active_volunteers": active_volunteers,
        "category_distribution": dict(category_counts),
        "status_distribution": dict(status_counts),
        "monthly_donation_quantity": dict(sorted(monthly.items())),
        "estimated_wastage_prevented_quantity": round(completed_quantity := sum(item.quantity for item in donations if item.status == DonationStatus.DELIVERED), 2),
        "impact_method": "Estimated wastage prevented equals the quantity of donations whose recorded status is Delivered. It is an operational estimate, not a measured nutritional or carbon impact.",
        "generated_at": datetime.utcnow().isoformat() + "Z",
    }


@router.get("/public-summary")
def public_analytics_summary(db: Session = Depends(get_db)):
    donations = db.query(FoodDonation).all()
    total_quantity = sum(item.quantity for item in donations)
    completed_deliveries = sum(item.status == DonationStatus.DELIVERED for item in donations)
    verified_ngos = db.query(NGOProfile).filter(NGOProfile.verification_status == VerificationStatus.VERIFIED).count()

    return {
        "total_donations": len(donations),
        "total_quantity_donated": round(total_quantity, 2),
        "completed_deliveries": completed_deliveries,
        "verified_ngos": verified_ngos,
        "estimated_wastage_prevented_quantity": round(sum(item.quantity for item in donations if item.status == DonationStatus.DELIVERED), 2),
    }
