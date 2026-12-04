from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.models import FoodRequest


def predict_demand(db: Session) -> dict:
    rows = db.query(FoodRequest.category, func.count(FoodRequest.id), func.sum(FoodRequest.quantity_requested)).group_by(FoodRequest.category).all()

    if sum(row[1] for row in rows) < 20:
        return {
            "mode": "insufficient_data",
            "message": "At least 20 historical food requests are needed before a prediction model can be trained.",
            "training_records": sum(row[1] for row in rows),
            "predictions": [],
        }

    predictions = [
        {"category": category, "observed_requests": count, "observed_quantity": round(float(quantity or 0), 2)}
        for category, count, quantity in rows
    ]
    return {"mode": "demonstration_summary", "message": "Insufficient model evidence for a real forecast; showing historical category totals only.", "training_records": sum(row[1] for row in rows), "predictions": predictions}
