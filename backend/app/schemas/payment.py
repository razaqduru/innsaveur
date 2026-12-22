from datetime import datetime
from decimal import Decimal
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


PaymentMethod = Literal["mobile_money", "bank_transfer", "cash"]


class PaymentCreate(BaseModel):
    order_id: UUID
    payment_method: PaymentMethod
    transaction_reference: str | None = Field(default=None, max_length=150)


class PaymentReview(BaseModel):
    status: Literal["approved", "rejected"]
    admin_note: str | None = None


class PaymentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    order_id: UUID
    user_id: UUID
    payment_method: str
    amount: Decimal
    currency: str
    status: str
    transaction_reference: str | None
    admin_note: str | None
    verified_by: UUID | None
    verified_at: datetime | None
    created_at: datetime
    updated_at: datetime
