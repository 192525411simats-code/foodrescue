from pydantic import BaseModel, Field

from app.models.models import VerificationStatus


class NGOProfileCreate(BaseModel):
    organization_name: str = Field(min_length=2, max_length=255)
    registration_number: str = Field(min_length=3, max_length=100)
    address: str = Field(min_length=5)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    storage_capacity: float = Field(gt=0)


class NGOProfileResponse(NGOProfileCreate):
    id: int
    user_id: int
    verification_status: VerificationStatus

    model_config = {"from_attributes": True}


class VolunteerProfileCreate(BaseModel):
    address: str = Field(min_length=5)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    is_available: bool = True


class VolunteerProfileResponse(VolunteerProfileCreate):
    id: int
    user_id: int

    model_config = {"from_attributes": True}


class VerificationUpdate(BaseModel):
    status: VerificationStatus
