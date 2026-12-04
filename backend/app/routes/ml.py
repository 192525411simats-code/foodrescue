from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.database.session import get_db
from app.models.models import User, UserRole
from app.services.demand_prediction import predict_demand


router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/demand-prediction")
def demand_prediction(
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(UserRole.ADMIN)),
):
    return predict_demand(db)
