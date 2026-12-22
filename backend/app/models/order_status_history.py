import uuid

from sqlalchemy import (
    Column, DateTime, ForeignKey, String, Text,
    CheckConstraint, func
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.models.base import Base


class OrderStatusHistory(Base):
    __tablename__ = "order_status_history"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    order_id = Column(
        UUID(as_uuid=True),
        ForeignKey("orders.id", ondelete="CASCADE"),
        nullable=False,
    )

    status = Column(String, nullable=False)
    message = Column(Text, nullable=True)

    changed_by = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    created_at = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    order = relationship("Order", back_populates="status_history")

    __table_args__ = (
        CheckConstraint(
            "status IN ('pending', 'accepted', 'preparing', 'ready', "
            "'on_the_way', 'delivered', 'cancelled')",
            name="order_history_status_check",
        ),
    )
