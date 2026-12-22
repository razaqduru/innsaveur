import uuid

from sqlalchemy import (
    Boolean, Column, DateTime, ForeignKey,
    String, Text, UniqueConstraint, func
)
from sqlalchemy.dialects.postgresql import UUID

from app.models.base import Base


class MealCategory(Base):
    __tablename__ = "meal_categories"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    hotel_id = Column(
        UUID(as_uuid=True),
        ForeignKey("hotels.id", ondelete="CASCADE"),
        nullable=False,
    )

    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    image_url = Column(Text, nullable=True)

    is_active = Column(Boolean, nullable=False, server_default="true")

    created_at = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    __table_args__ = (
        UniqueConstraint(
            "hotel_id", "name",
            name="meal_categories_hotel_name_unique",
        ),
    )
