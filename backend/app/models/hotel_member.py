import uuid

from sqlalchemy import (
    CheckConstraint,
    Column,
    DateTime,
    ForeignKey,
    String,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import UUID

from app.models.base import Base


class HotelMember(Base):
    __tablename__ = "hotel_members"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    hotel_id = Column(
        UUID(as_uuid=True),
        ForeignKey("hotels.id", ondelete="CASCADE"),
        nullable=False,
    )

    user_id = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )

    role = Column(String(30), nullable=False)
    status = Column(String(20), nullable=False, default="invited")

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    __table_args__ = (
        CheckConstraint(
            "role IN ('owner', 'manager', 'staff')",
            name="hotel_members_role_check",
        ),
        CheckConstraint(
            "status IN ('active', 'invited', 'suspended')",
            name="hotel_members_status_check",
        ),
        UniqueConstraint(
            "hotel_id",
            "user_id",
            name="hotel_members_unique",
        ),
    )
