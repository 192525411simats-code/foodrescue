from datetime import datetime

from pydantic import BaseModel, Field


class FoodRequestCreate(BaseModel):
    category: str = Field(min_length=2, max_length=100)
    quantity_requested: float = Field(gt=0)
    quantity_unit: str = Field(min_length=1, max_length=30)
    urgency: str = Field(pattern="^(critical|high|medium|normal)$")
    needed_by: datetime


class FoodRequestResponse(BaseModel):
    id: int
    ngo_id: int
    category: str
    quantity_requested: float
    quantity_unit: str
    urgency: str
    needed_by: datetime
    status: str

    model_config = {"from_attributes": True}
