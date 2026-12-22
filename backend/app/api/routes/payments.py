from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.dependencies import get_db
from app.core.permissions import require_hotel_member
from app.models.user import User
from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse,
    PaymentReview,
)
from app.services.payment_service import (
    create_payment,
    get_customer_payments,
    get_hotel_payments,
    review_payment,
)

router = APIRouter(tags=["Payments"])


@router.post("/payments", response_model=PaymentResponse, status_code=201)
def create_payment_endpoint(
    data: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "customer":
        raise HTTPException(status_code=403, detail="Customer account required")

    try:
        return create_payment(db, current_user, data)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.get("/payments/my", response_model=list[PaymentResponse])
def list_my_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_customer_payments(db, current_user.id)


@router.get(
    "/hotels/{hotel_id}/payments",
    response_model=list[PaymentResponse],
)
def list_hotel_payments(
    hotel_id: UUID,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager")),
):
    return get_hotel_payments(db, hotel_id)


@router.patch(
    "/hotels/{hotel_id}/payments/{payment_id}/verify",
    response_model=PaymentResponse,
)
def verify_payment_endpoint(
    hotel_id: UUID,
    payment_id: UUID,
    data: PaymentReview,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager")),
):
    try:
        verifier_id = (
            current_member.id
            if isinstance(current_member, User)
            else current_member.user_id
        )

        return review_payment(
            db=db,
            hotel_id=hotel_id,
            payment_id=payment_id,
            decision=data.status,
            admin_note=data.admin_note,
            verifier_id=verifier_id,
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
