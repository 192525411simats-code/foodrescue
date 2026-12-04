from datetime import datetime
from enum import Enum

from sqlalchemy import Boolean, CheckConstraint, DateTime, Enum as SQLEnum, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.session import Base


class UserRole(str, Enum):
    DONOR = "donor"
    NGO = "ngo"
    VOLUNTEER = "volunteer"
    ADMIN = "admin"


class VerificationStatus(str, Enum):
    PENDING = "pending"
    VERIFIED = "verified"
    REJECTED = "rejected"


class DonationStatus(str, Enum):
    CREATED = "created"
    SAFETY_CHECK = "safety_check"
    AVAILABLE = "available"
    MATCHED = "matched"
    ACCEPTED = "accepted"
    VOLUNTEER_ASSIGNED = "volunteer_assigned"
    PICKED_UP = "picked_up"
    DELIVERED = "delivered"
    REJECTED = "rejected"
    CANCELLED = "cancelled"
    EXPIRED = "expired"
    FAILED = "failed"


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


class User(TimestampMixin, Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(SQLEnum(UserRole), nullable=False, index=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    ngo_profile: Mapped["NGOProfile | None"] = relationship(back_populates="user", uselist=False, cascade="all, delete-orphan")
    volunteer_profile: Mapped["VolunteerProfile | None"] = relationship(back_populates="user", uselist=False, cascade="all, delete-orphan")
    donations: Mapped[list["FoodDonation"]] = relationship(back_populates="donor", cascade="all, delete-orphan")
    notifications: Mapped[list["Notification"]] = relationship(back_populates="recipient", cascade="all, delete-orphan")


class NGOProfile(TimestampMixin, Base):
    __tablename__ = "ngo_profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    organization_name: Mapped[str] = mapped_column(String(255), nullable=False)
    registration_number: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    address: Mapped[str] = mapped_column(Text, nullable=False)
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    storage_capacity: Mapped[float] = mapped_column(Float, nullable=False)
    verification_status: Mapped[VerificationStatus] = mapped_column(SQLEnum(VerificationStatus), default=VerificationStatus.PENDING, nullable=False)

    user: Mapped["User"] = relationship(back_populates="ngo_profile")
    requests: Mapped[list["FoodRequest"]] = relationship(back_populates="ngo", cascade="all, delete-orphan")
    allocations: Mapped[list["FoodAllocation"]] = relationship(back_populates="ngo", cascade="all, delete-orphan")


class VolunteerProfile(TimestampMixin, Base):
    __tablename__ = "volunteer_profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    address: Mapped[str] = mapped_column(Text, nullable=False)
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    is_available: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    user: Mapped["User"] = relationship(back_populates="volunteer_profile")
    assignments: Mapped[list["DeliveryAssignment"]] = relationship(back_populates="volunteer")


class FoodDonation(TimestampMixin, Base):
    __tablename__ = "food_donations"
    __table_args__ = (CheckConstraint("quantity > 0", name="ck_donation_quantity_positive"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    donor_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    food_name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    quantity: Mapped[float] = mapped_column(Float, nullable=False)
    quantity_unit: Mapped[str] = mapped_column(String(30), nullable=False)
    food_type: Mapped[str] = mapped_column(String(30), nullable=False)
    preparation_time: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    safe_consumption_deadline: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    pickup_address: Mapped[str] = mapped_column(Text, nullable=False)
    pickup_latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    pickup_longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    storage_details: Mapped[str] = mapped_column(Text, nullable=False)
    condition_description: Mapped[str] = mapped_column(Text, nullable=False)
    image_path: Mapped[str | None] = mapped_column(String(500), nullable=True)
    status: Mapped[DonationStatus] = mapped_column(SQLEnum(DonationStatus), default=DonationStatus.CREATED, nullable=False, index=True)

    donor: Mapped["User"] = relationship(back_populates="donations")
    allocations: Mapped[list["FoodAllocation"]] = relationship(back_populates="donation", cascade="all, delete-orphan")


class FoodRequest(TimestampMixin, Base):
    __tablename__ = "food_requests"
    __table_args__ = (CheckConstraint("quantity_requested > 0", name="ck_request_quantity_positive"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    ngo_id: Mapped[int] = mapped_column(ForeignKey("ngo_profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    quantity_requested: Mapped[float] = mapped_column(Float, nullable=False)
    quantity_unit: Mapped[str] = mapped_column(String(30), nullable=False)
    urgency: Mapped[str] = mapped_column(String(20), nullable=False)
    needed_by: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    status: Mapped[str] = mapped_column(String(30), default="pending", nullable=False)

    ngo: Mapped["NGOProfile"] = relationship(back_populates="requests")
    allocations: Mapped[list["FoodAllocation"]] = relationship(back_populates="request", cascade="all, delete-orphan")


class FoodAllocation(TimestampMixin, Base):
    __tablename__ = "food_allocations"
    __table_args__ = (
        CheckConstraint("allocated_quantity > 0", name="ck_allocation_quantity_positive"),
        UniqueConstraint("donation_id", "ngo_id", "request_id", name="uq_donation_ngo_request"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    donation_id: Mapped[int] = mapped_column(ForeignKey("food_donations.id", ondelete="CASCADE"), nullable=False, index=True)
    ngo_id: Mapped[int] = mapped_column(ForeignKey("ngo_profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    request_id: Mapped[int] = mapped_column(ForeignKey("food_requests.id", ondelete="CASCADE"), nullable=False)
    allocated_quantity: Mapped[float] = mapped_column(Float, nullable=False)
    quantity_unit: Mapped[str] = mapped_column(String(30), nullable=False)
    status: Mapped[str] = mapped_column(String(30), default="pending", nullable=False)

    donation: Mapped["FoodDonation"] = relationship(back_populates="allocations")
    ngo: Mapped["NGOProfile"] = relationship(back_populates="allocations")
    request: Mapped["FoodRequest"] = relationship(back_populates="allocations")
    assignment: Mapped["DeliveryAssignment | None"] = relationship(back_populates="allocation", uselist=False, cascade="all, delete-orphan")


class DeliveryAssignment(TimestampMixin, Base):
    __tablename__ = "delivery_assignments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    allocation_id: Mapped[int] = mapped_column(ForeignKey("food_allocations.id", ondelete="CASCADE"), unique=True, nullable=False)
    volunteer_id: Mapped[int] = mapped_column(ForeignKey("volunteer_profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(30), default="assigned", nullable=False)
    pickup_address: Mapped[str] = mapped_column(Text, nullable=False)
    delivery_address: Mapped[str] = mapped_column(Text, nullable=False)

    allocation: Mapped["FoodAllocation"] = relationship(back_populates="assignment")
    volunteer: Mapped["VolunteerProfile"] = relationship(back_populates="assignments")
    tracking_events: Mapped[list["DeliveryTracking"]] = relationship(back_populates="assignment", cascade="all, delete-orphan")
    qr_verification: Mapped["QRVerification | None"] = relationship(back_populates="assignment", uselist=False, cascade="all, delete-orphan")


class DeliveryTracking(TimestampMixin, Base):
    __tablename__ = "delivery_tracking"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    assignment_id: Mapped[int] = mapped_column(ForeignKey("delivery_assignments.id", ondelete="CASCADE"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(30), nullable=False)
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)

    assignment: Mapped["DeliveryAssignment"] = relationship(back_populates="tracking_events")


class QRVerification(TimestampMixin, Base):
    __tablename__ = "qr_verifications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    assignment_id: Mapped[int] = mapped_column(ForeignKey("delivery_assignments.id", ondelete="CASCADE"), unique=True, nullable=False)
    qr_token: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    verified_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    assignment: Mapped["DeliveryAssignment"] = relationship(back_populates="qr_verification")


class Notification(TimestampMixin, Base):
    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    recipient_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    notification_type: Mapped[str] = mapped_column(String(50), nullable=False)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    recipient: Mapped["User"] = relationship(back_populates="notifications")


class AuditLog(TimestampMixin, Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    actor_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    action: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    entity_type: Mapped[str] = mapped_column(String(100), nullable=False)
    entity_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    details: Mapped[str | None] = mapped_column(Text, nullable=True)
