import uuid

from sqlalchemy import (
    CHAR, CheckConstraint, Column, DateTime, ForeignKey,
    Numeric, String, Text, func
)
from sqlalchemy.dialects.postgresql import UUID

from app.models.base import Base


class Payment(Base):
    __tablename__ = "payments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    order_id = Column(
        UUID(as_uuid=True),
        ForeignKey("orders.id", ondelete="RESTRICT"),
        nullable=False,
    )

    user_id = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
    )

    payment_method = Column(String(30), nullable=False)
    amount = Column(Numeric(12, 2), nullable=False)
    currency = Column(CHAR(3), nullable=False, server_default="TZS")
    status = Column(String(30), nullable=False, server_default="pending")

    transaction_reference = Column(String(150), nullable=True)
    admin_note = Column(Text, nullable=True)

    verified_by = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    verified_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    __table_args__ = (
        CheckConstraint("amount > 0", name="payments_amount_check"),
        CheckConstraint(
            "payment_method IN ('mobile_money', 'bank_transfer', 'cash')",
            name="payments_method_check",
        ),
        CheckConstraint(
            "status IN ('pending', 'approved', 'rejected', 'refunded')",
            name="payments_status_check",
        ),
    )
