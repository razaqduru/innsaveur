import uuid

from sqlalchemy import (
    Boolean, CheckConstraint, Column, DateTime,
    ForeignKey, Integer, Numeric, String, Text,
    UniqueConstraint, func, text
)
from sqlalchemy.dialects.postgresql import UUID, ARRAY

from app.models.base import Base


class Meal(Base):
    __tablename__ = "meals"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    hotel_id = Column(
        UUID(as_uuid=True),
        ForeignKey("hotels.id", ondelete="CASCADE"),
        nullable=False,
    )

    category_id = Column(
        UUID(as_uuid=True),
        ForeignKey("meal_categories.id", ondelete="RESTRICT"),
        nullable=False,
    )

    name = Column(String, nullable=False)
    slug = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    image_url = Column(Text, nullable=True)

    price = Column(Numeric, nullable=False)
    discounted_price = Column(Numeric, nullable=True)
    currency = Column(String(3), nullable=False, server_default="TZS")

    availability = Column(
        String,
        nullable=False,
        server_default="available",
    )

    dietary_tags = Column(
        ARRAY(Text),
        nullable=False,
        server_default=text("'{}'::text[]"),
    )

    allergens = Column(
        ARRAY(Text),
        nullable=False,
        server_default=text("'{}'::text[]"),
    )

    preparation_time_minutes = Column(Integer, nullable=True)
    is_featured = Column(Boolean, nullable=False, server_default="false")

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
            "hotel_id", "slug",
            name="meals_hotel_slug_unique",
        ),
        CheckConstraint(
            "price >= 0",
            name="meals_price_check",
        ),
        CheckConstraint(
            "discounted_price IS NULL OR "
            "(discounted_price >= 0 AND discounted_price < price)",
            name="meals_discount_check",
        ),
        CheckConstraint(
            "availability IN ('available', 'unavailable', 'sold_out')",
            name="meals_availability_check",
        ),
        CheckConstraint(
            "preparation_time_minutes IS NULL OR preparation_time_minutes > 0",
            name="meals_preparation_time_check",
        ),
    )
