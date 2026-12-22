import uuid

from sqlalchemy import (
    CHAR, CheckConstraint, Column, DateTime, ForeignKey,
    Numeric, String, Integer, Text, func
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.models.base import Base


class Order(Base):
    __tablename__ = "orders"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    order_number = Column(String(50), nullable=False, unique=True)

    user_id = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
    )

    hotel_id = Column(
        UUID(as_uuid=True),
        ForeignKey("hotels.id", ondelete="RESTRICT"),
        nullable=False,
    )

    driver_id = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    fulfillment_type = Column(String(20), nullable=False)
    status = Column(String(30), nullable=False, server_default="pending")

    delivery_address = Column(Text, nullable=True)
    customer_phone = Column(String(30), nullable=True)
    table_number = Column(String(30), nullable=True)

    subtotal = Column(Numeric(12, 2), nullable=False)
    delivery_fee = Column(Numeric(12, 2), nullable=False, server_default="0")
    discount = Column(Numeric(12, 2), nullable=False, server_default="0")
    total = Column(Numeric(12, 2), nullable=False)

    currency = Column(CHAR(3), nullable=False, server_default="TZS")

    estimated_preparation_minutes = Column(Integer, nullable=True)

    created_at = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    items = relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete-orphan",
    )

    status_history = relationship(
        "OrderStatusHistory",
        back_populates="order",
        cascade="all, delete-orphan",
        order_by=(
            "OrderStatusHistory.created_at, "
            "OrderStatusHistory.id"
        ),
    )

    hotel = relationship("Hotel")

    @property
    def hotel_name(self):
        return self.hotel.name if self.hotel else ""

    __table_args__ = (
        CheckConstraint(
            "fulfillment_type IN ('table', 'delivery')",
            name="orders_fulfillment_check",
        ),
        CheckConstraint(
            "status IN ('pending', 'accepted', 'preparing', 'ready', "
            "'on_the_way', 'delivered', 'cancelled')",
            name="orders_status_check",
        ),
        CheckConstraint(
            "subtotal >= 0 AND delivery_fee >= 0 "
            "AND discount >= 0 AND total >= 0",
            name="orders_amounts_check",
        ),
    )
