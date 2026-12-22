from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.schemas.order import OrderResponse


class AdminCustomerSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    full_name: str
    email: str
    phone: str | None
    is_verified: bool
    is_active: bool
    created_at: datetime
    order_count: int
    total_spent: Decimal


class AdminCustomerOrder(OrderResponse):
    hotel_name: str


class AdminCustomerDetail(AdminCustomerSummary):
    orders: list[AdminCustomerOrder]
