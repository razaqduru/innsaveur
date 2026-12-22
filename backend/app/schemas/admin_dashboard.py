from decimal import Decimal

from pydantic import BaseModel

from app.schemas.order import OrderResponse


class AdminDashboardOverview(BaseModel):
    total_orders: int
    total_customers: int
    delivered_revenue: Decimal
    outstanding_orders_value: Decimal
    orders_by_status: dict[str, int]
    recent_orders: list[OrderResponse]
