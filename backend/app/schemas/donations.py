from datetime import datetime

from pydantic import BaseModel, Field

from app.models.models import DonationStatus


class DonationCreate(BaseModel):
    food_name: str = Field(min_length=2, max_length=255)
    category: str = Field(min_length=2, max_length=100)
    quantity: float = Field(gt=0)
    quantity_unit: str = Field(min_length=1, max_length=30)
    food_type: str = Field(min_length=2, max_length=30)
    preparation_time: datetime
    safe_consumption_deadline: datetime
    pickup_address: str = Field(min_length=5)
    pickup_latitude: float | None = Field(default=None, ge=-90, le=90)
    pickup_longitude: float | None = Field(default=None, ge=-180, le=180)
    storage_details: str = Field(min_length=3)
    condition_description: str = Field(min_length=5)


class DonationResponse(BaseModel):
    id: int
    donor_id: int
    food_name: str
    category: str
    quantity: float
    quantity_unit: str
    food_type: str
    preparation_time: datetime
    safe_consumption_deadline: datetime
    pickup_address: str
    pickup_latitude: float | None
    pickup_longitude: float | None
    storage_details: str
    condition_description: str
    status: DonationStatus

    model_config = {"from_attributes": True}


class DonationStatusUpdate(BaseModel):
    status: DonationStatus
