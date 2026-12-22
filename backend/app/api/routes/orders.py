from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.dependencies import get_db
from app.core.permissions import require_hotel_member
from app.models.user import User
from app.schemas.order import (OrderCreate, OrderResponse, OrderStatusUpdate, DriverAssignment)
from app.services.order_service import (
    create_order,
    get_customer_orders,
    get_hotel_orders,
    update_hotel_order_status,
    assign_order_driver,
    get_driver_orders,
    update_driver_order_status,
)

router = APIRouter(tags=["Orders"])


@router.post("/orders", response_model=OrderResponse, status_code=201)
def create_order_endpoint(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != 'customer':
        raise HTTPException(status_code=403, detail='Customer account required')
    try:
        return create_order(db, current_user, order_data)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.get("/orders/my", response_model=list[OrderResponse])
def list_my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_customer_orders(db, current_user.id)


@router.get(
    "/hotels/{hotel_id}/orders",
    response_model=list[OrderResponse],
)
def list_hotel_orders(
    hotel_id: UUID,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager", "staff")),
):
    return get_hotel_orders(db, hotel_id)



@router.patch(
    "/hotels/{hotel_id}/orders/{order_id}/status",
    response_model=OrderResponse,
)
def update_order_status_endpoint(
    hotel_id: UUID,
    order_id: UUID,
    status_data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager", "staff")),
    current_user: User = Depends(get_current_user),
):
    try:
        return update_hotel_order_status(
            db=db,
            hotel_id=hotel_id,
            order_id=order_id,
            new_status=status_data.status,
            message=status_data.message,
            user_id=current_user.id,
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))



@router.patch(
    "/hotels/{hotel_id}/orders/{order_id}/assign-driver",
    response_model=OrderResponse,
)
def assign_driver_endpoint(
    hotel_id: UUID,
    order_id: UUID,
    data: DriverAssignment,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager")),
):
    try:
        return assign_order_driver(
            db=db,
            hotel_id=hotel_id,
            order_id=order_id,
            driver_id=data.driver_id,
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.get(
    "/drivers/orders/my",
    response_model=list[OrderResponse],
)
def list_driver_orders_endpoint(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "driver":
        raise HTTPException(
            status_code=403,
            detail="Driver account required",
        )

    return get_driver_orders(db, current_user.id)


@router.patch(
    "/drivers/orders/{order_id}/status",
    response_model=OrderResponse,
)
def update_driver_status_endpoint(
    order_id: UUID,
    status_data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "driver":
        raise HTTPException(
            status_code=403,
            detail="Driver account required",
        )

    try:
        return update_driver_order_status(
            db=db,
            order_id=order_id,
            driver_id=current_user.id,
            new_status=status_data.status,
            message=status_data.message,
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
