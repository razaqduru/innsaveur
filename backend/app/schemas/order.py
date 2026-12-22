from datetime import datetime
from decimal import Decimal
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field, ConfigDict, model_validator


OrderStatus = Literal[
    "pending", "accepted", "preparing", "ready",
    "on_the_way", "delivered", "cancelled",
]

FulfillmentType = Literal["table", "delivery"]


class OrderItemCreate(BaseModel):
    meal_id: UUID
    quantity: int = Field(gt=0, le=99)
    special_instructions: str | None = None


class OrderCreate(BaseModel):
    hotel_id: UUID
    fulfillment_type: FulfillmentType
    delivery_address: str | None = None
    customer_phone: str | None = None
    table_number: str | None = None
    items: list[OrderItemCreate] = Field(min_length=1)

    @model_validator(mode="after")
    def validate_fulfillment_details(self):
        if self.fulfillment_type == "delivery":
            if not self.delivery_address or not self.delivery_address.strip():
                raise ValueError("Delivery address is required")
            if not self.customer_phone or not self.customer_phone.strip():
                raise ValueError("Customer phone is required")

        if self.fulfillment_type == "table":
            if not self.table_number or not self.table_number.strip():
                raise ValueError("Table number is required")

        return self


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    meal_id: UUID | None
    meal_name: str
    quantity: int
    unit_price: Decimal
    special_instructions: str | None
    created_at: datetime


class OrderStatusHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    status: OrderStatus
    message: str | None
    created_at: datetime


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    order_number: str
    user_id: UUID
    hotel_id: UUID
    hotel_name: str
    driver_id: UUID | None = None
    fulfillment_type: str
    status: str
    delivery_address: str | None
    customer_phone: str | None
    table_number: str | None
    subtotal: Decimal
    delivery_fee: Decimal
    discount: Decimal
    total: Decimal
    currency: str
    estimated_preparation_minutes: int | None
    created_at: datetime
    updated_at: datetime
    items: list[OrderItemResponse] = Field(default_factory=list)
    status_history: list[OrderStatusHistoryResponse] = Field(default_factory=list)


class OrderStatusUpdate(BaseModel):
    status: OrderStatus
    message: str | None = None


class DriverAssignment(BaseModel):
    driver_id: UUID
