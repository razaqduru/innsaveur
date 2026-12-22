from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class AdminPaymentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    order_id: UUID
    order_number: str
    user_id: UUID
    customer_name: str
    hotel_id: UUID
    hotel_name: str
    payment_method: str
    amount: Decimal
    currency: str
    status: str
    transaction_reference: str | None
    admin_note: str | None
    verified_by: UUID | None
    verified_by_name: str | None
    verified_at: datetime | None
    created_at: datetime
    updated_at: datetime
