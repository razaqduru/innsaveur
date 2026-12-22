from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import case, func
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import get_db
from app.core.permissions import require_platform_admin
from app.models.hotel import Hotel
from app.models.order import Order
from app.models.user import User
from app.schemas.admin_customer import (
    AdminCustomerDetail,
    AdminCustomerOrder,
    AdminCustomerSummary,
)
from app.schemas.order import OrderResponse

router = APIRouter(
    prefix="/admin/customers",
    tags=["Admin Customers"],
)


@router.get("", response_model=list[AdminCustomerSummary])
def list_admin_customers(
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    rows = (
        db.query(
            User,
            func.count(Order.id).label("order_count"),
            func.coalesce(
                func.sum(
                    case(
                        (Order.status != "cancelled", Order.total),
                        else_=0,
                    )
                ),
                0,
            ).label("total_spent"),
        )
        .outerjoin(Order, Order.user_id == User.id)
        .filter(User.role == "customer")
        .group_by(User.id)
        .order_by(User.created_at.desc())
        .all()
    )

    return [
        AdminCustomerSummary(
            id=user.id,
            full_name=user.full_name,
            email=user.email,
            phone=user.phone,
            is_verified=user.is_verified,
            is_active=user.is_active,
            created_at=user.created_at,
            order_count=order_count,
            total_spent=total_spent,
        )
        for user, order_count, total_spent in rows
    ]


@router.get("/{customer_id}", response_model=AdminCustomerDetail)
def get_admin_customer(
    customer_id: UUID,
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    customer = (
        db.query(User)
        .filter(
            User.id == customer_id,
            User.role == "customer",
        )
        .first()
    )

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    order_rows = (
        db.query(Order, Hotel.name)
        .join(Hotel, Hotel.id == Order.hotel_id)
        .options(joinedload(Order.items))
        .filter(Order.user_id == customer_id)
        .order_by(Order.created_at.desc())
        .all()
    )

    orders = []
    total_spent = 0

    for order, hotel_name in order_rows:
        order_data = OrderResponse.model_validate(order).model_dump()
        order_data["hotel_name"] = hotel_name
        orders.append(AdminCustomerOrder(**order_data))

        if order.status != "cancelled":
            total_spent += order.total

    return AdminCustomerDetail(
        id=customer.id,
        full_name=customer.full_name,
        email=customer.email,
        phone=customer.phone,
        is_verified=customer.is_verified,
        is_active=customer.is_active,
        created_at=customer.created_at,
        order_count=len(orders),
        total_spent=total_spent,
        orders=orders,
    )
