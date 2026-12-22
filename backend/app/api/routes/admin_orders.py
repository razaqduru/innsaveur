from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload, selectinload

from app.core.dependencies import get_db
from app.core.permissions import require_platform_admin
from app.models.order import Order
from app.models.user import User
from app.schemas.order import OrderResponse, OrderStatusUpdate
from app.services.order_service import update_hotel_order_status

router = APIRouter(
    prefix="/admin/orders",
    tags=["Admin Orders"],
)


@router.get("", response_model=list[OrderResponse])
def list_all_orders(
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    return (
        db.query(Order)
        .options(
            selectinload(Order.items),
            selectinload(Order.status_history),
            joinedload(Order.hotel),
        )
        .order_by(Order.created_at.desc())
        .all()
    )


@router.get("/{order_id}", response_model=OrderResponse)
def get_admin_order(
    order_id: UUID,
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    order = (
        db.query(Order)
        .options(
            joinedload(Order.items),
            joinedload(Order.status_history),
            joinedload(Order.hotel),
        )
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found",
        )

    return order



@router.patch("/{order_id}/status", response_model=OrderResponse)
def update_admin_order_status(
    order_id: UUID,
    status_data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    order = db.query(Order).filter(Order.id == order_id).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    try:
        return update_hotel_order_status(
            db=db,
            hotel_id=order.hotel_id,
            order_id=order.id,
            new_status=status_data.status,
            message=status_data.message,
            user_id=admin.id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
