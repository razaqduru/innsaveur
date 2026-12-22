from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.order import Order
from app.models.payment import Payment
from app.models.user import User
from app.schemas.payment import PaymentCreate


def create_payment(db: Session, user: User, data: PaymentCreate):
    order = db.query(Order).filter(
        Order.id == data.order_id,
        Order.user_id == user.id,
    ).first()

    if not order:
        raise ValueError("Order not found")

    if order.status == "cancelled":
        raise ValueError("Cannot pay for a cancelled order")

    existing = db.query(Payment).filter(
        Payment.order_id == order.id,
        Payment.status.in_(["pending", "approved"]),
    ).first()

    if existing:
        raise ValueError(
            "This order already has a pending or approved payment"
        )

    payment = Payment(
        order_id=order.id,
        user_id=user.id,
        payment_method=data.payment_method,
        amount=order.total,
        currency=order.currency,
        status="pending",
        transaction_reference=data.transaction_reference,
    )

    try:
        db.add(payment)
        db.commit()
        db.refresh(payment)
        return payment
    except Exception:
        db.rollback()
        raise


def get_customer_payments(db: Session, user_id):
    return (
        db.query(Payment)
        .filter(Payment.user_id == user_id)
        .order_by(Payment.created_at.desc())
        .all()
    )


def get_hotel_payments(db: Session, hotel_id):
    return (
        db.query(Payment)
        .join(Order, Payment.order_id == Order.id)
        .filter(Order.hotel_id == hotel_id)
        .order_by(Payment.created_at.desc())
        .all()
    )


def review_payment(
    db: Session,
    hotel_id,
    payment_id,
    decision: str,
    admin_note: str | None,
    verifier_id,
):
    payment = (
        db.query(Payment)
        .join(Order, Payment.order_id == Order.id)
        .filter(
            Payment.id == payment_id,
            Order.hotel_id == hotel_id,
        )
        .first()
    )

    if not payment:
        raise ValueError("Payment not found")

    if payment.status != "pending":
        raise ValueError("Only pending payments can be reviewed")

    try:
        payment.status = decision
        payment.admin_note = admin_note
        payment.verified_by = verifier_id
        payment.verified_at = datetime.now(timezone.utc)

        db.commit()
        db.refresh(payment)
        return payment
    except Exception:
        db.rollback()
        raise
