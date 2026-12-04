from datetime import datetime

from pydantic import BaseModel, Field


class DeliveryAssignmentCreate(BaseModel):
    allocation_id: int
    volunteer_id: int


class DeliveryAssignmentResponse(BaseModel):
    id: int
    allocation_id: int
    volunteer_id: int
    status: str
    pickup_address: str
    delivery_address: str
    qr_token: str | None = None

    model_config = {"from_attributes": True}


class DeliveryAction(BaseModel):
    status: str = Field(pattern="^(accepted|rejected|picked_up|in_transit|delivered|failed)$")
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    note: str | None = Field(default=None, max_length=1000)


class DeliveryTrackingResponse(BaseModel):
    id: int
    assignment_id: int
    status: str
    latitude: float | None
    longitude: float | None
    note: str | None

    model_config = {"from_attributes": True}


class QRVerifyRequest(BaseModel):
    qr_token: str = Field(min_length=10)
