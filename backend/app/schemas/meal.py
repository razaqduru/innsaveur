from datetime import datetime
from decimal import Decimal
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class MealCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    category_id: UUID
    name: str = Field(min_length=1, max_length=255)
    slug: str = Field(min_length=1, max_length=255)
    description: Optional[str] = None
    image_url: Optional[str] = None

    price: Decimal = Field(ge=0)
    discounted_price: Optional[Decimal] = Field(default=None, ge=0)

    currency: str = Field(default="TZS", min_length=3, max_length=3)
    availability: str = "available"

    dietary_tags: list[str] = Field(default_factory=list)
    allergens: list[str] = Field(default_factory=list)

    preparation_time_minutes: Optional[int] = Field(default=None, gt=0)
    is_featured: bool = False

    @model_validator(mode="after")
    def validate_discount(self):
        if (
            self.discounted_price is not None
            and self.discounted_price >= self.price
        ):
            raise ValueError("Discounted price must be lower than price")
        return self

    @model_validator(mode="after")
    def validate_availability(self):
        if self.availability not in ("available", "unavailable", "sold_out"):
            raise ValueError("Invalid meal availability")
        return self


class MealUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    category_id: Optional[UUID] = None
    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    slug: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = None
    image_url: Optional[str] = None

    price: Optional[Decimal] = Field(default=None, ge=0)
    discounted_price: Optional[Decimal] = Field(default=None, ge=0)

    currency: Optional[str] = Field(default=None, min_length=3, max_length=3)
    availability: Optional[str] = None

    dietary_tags: Optional[list[str]] = None
    allergens: Optional[list[str]] = None

    preparation_time_minutes: Optional[int] = Field(default=None, gt=0)
    is_featured: Optional[bool] = None

    @model_validator(mode="after")
    def reject_null_non_nullable_fields(self):
        required_fields = (
            "category_id",
            "name",
            "slug",
            "price",
            "currency",
            "availability",
            "dietary_tags",
            "allergens",
            "is_featured",
        )

        for field in required_fields:
            if field in self.model_fields_set and getattr(self, field) is None:
                raise ValueError(f"{field} cannot be null")

        return self


class MealResponse(BaseModel):
    id: UUID
    hotel_id: UUID
    category_id: UUID
    name: str
    slug: str
    description: Optional[str]
    image_url: Optional[str]
    price: Decimal
    discounted_price: Optional[Decimal]
    currency: str
    availability: str
    dietary_tags: list[str]
    allergens: list[str]
    preparation_time_minutes: Optional[int]
    is_featured: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
