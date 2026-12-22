from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, aliased

from app.core.dependencies import get_db
from app.core.permissions import require_platform_admin
from app.models.hotel import Hotel
from app.models.order import Order
from app.models.payment import Payment
from app.models.user import User
from app.schemas.admin_payment import AdminPaymentResponse
from app.schemas.payment import PaymentReview
from app.services.payment_service import review_payment

router = APIRouter(
    prefix="/admin/payments",
    tags=["Admin Payments"],
)


def payment_response_query(db: Session, payment_id: UUID):
    verifier = aliased(User)

    row = (
        db.query(Payment, Order, User, Hotel, verifier)
        .join(Order, Payment.order_id == Order.id)
        .join(User, Payment.user_id == User.id)
        .join(Hotel, Order.hotel_id == Hotel.id)
        .outerjoin(verifier, Payment.verified_by == verifier.id)
        .filter(Payment.id == payment_id)
        .first()
    )

    if not row:
        return None

    payment, order, customer, hotel, verified_by_user = row

    return AdminPaymentResponse(
        id=payment.id,
        order_id=order.id,
        order_number=order.order_number,
        user_id=customer.id,
        customer_name=customer.full_name,
        hotel_id=hotel.id,
        hotel_name=hotel.name,
        payment_method=payment.payment_method,
        amount=payment.amount,
        currency=payment.currency,
        status=payment.status,
        transaction_reference=payment.transaction_reference,
        admin_note=payment.admin_note,
        verified_by=payment.verified_by,
        verified_by_name=(
            verified_by_user.full_name if verified_by_user else None
        ),
        verified_at=payment.verified_at,
        created_at=payment.created_at,
        updated_at=payment.updated_at,
    )


@router.get("", response_model=list[AdminPaymentResponse])
def list_admin_payments(
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    payment_ids = (
        db.query(Payment.id)
        .order_by(Payment.created_at.desc())
        .all()
    )

    return [
        response
        for (payment_id,) in payment_ids
        if (response := payment_response_query(db, payment_id)) is not None
    ]


@router.patch(
    "/{payment_id}/verify",
    response_model=AdminPaymentResponse,
)
def verify_admin_payment(
    payment_id: UUID,
    data: PaymentReview,
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    payment = db.query(Payment).filter(Payment.id == payment_id).first()

    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    order = db.query(Order).filter(Order.id == payment.order_id).first()

    if not order:
        raise HTTPException(status_code=404, detail="Related order not found")

    try:
        review_payment(
            db=db,
            hotel_id=order.hotel_id,
            payment_id=payment_id,
            decision=data.status,
            admin_note=data.admin_note,
            verifier_id=admin.id,
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    response = payment_response_query(db, payment_id)

    if not response:
        raise HTTPException(status_code=404, detail="Payment not found")

    return response
