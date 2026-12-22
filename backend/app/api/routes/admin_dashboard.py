from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import get_db
from app.core.permissions import require_platform_admin
from app.models.order import Order
from app.models.user import User
from app.schemas.admin_dashboard import AdminDashboardOverview

router = APIRouter(
    prefix="/admin/dashboard",
    tags=["Admin Dashboard"],
)


@router.get("/overview", response_model=AdminDashboardOverview)
def get_dashboard_overview(
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    total_orders = db.query(func.count(Order.id)).scalar() or 0

    total_customers = (
        db.query(func.count(User.id))
        .filter(User.role == "customer")
        .scalar()
        or 0
    )

    delivered_revenue = (
        db.query(func.coalesce(func.sum(Order.total), 0))
        .filter(Order.status == "delivered")
        .scalar()
    )

    outstanding_orders_value = (
        db.query(func.coalesce(func.sum(Order.total), 0))
        .filter(
            Order.status.notin_(["delivered", "cancelled"])
        )
        .scalar()
    )

    status_rows = (
        db.query(Order.status, func.count(Order.id))
        .group_by(Order.status)
        .all()
    )

    orders_by_status = {
        status: count for status, count in status_rows
    }

    recent_orders = (
        db.query(Order)
        .options(joinedload(Order.items))
        .order_by(Order.created_at.desc())
        .limit(10)
        .all()
    )

    return AdminDashboardOverview(
        total_orders=total_orders,
        total_customers=total_customers,
        delivered_revenue=delivered_revenue,
        outstanding_orders_value=outstanding_orders_value,
        orders_by_status=orders_by_status,
        recent_orders=recent_orders,
    )
