from decimal import Decimal
from typing import Optional
from uuid import UUID
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class HotelCreate(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: str
    city: str
    region: Optional[str] = None
    country: str = "Tanzania"
    latitude: Optional[Decimal] = None
    longitude: Optional[Decimal] = None
    delivery_available: bool = False
    table_service_available: bool = False
    logo_url: Optional[str] = None
    cover_image_url: Optional[str] = None


class HotelResponse(BaseModel):
    id: UUID
    name: str
    slug: str
    description: Optional[str]
    email: Optional[EmailStr]
    phone: Optional[str]
    address: str
    city: str
    region: Optional[str]
    country: str
    latitude: Optional[Decimal]
    longitude: Optional[Decimal]
    delivery_available: bool
    table_service_available: bool
    logo_url: Optional[str]
    cover_image_url: Optional[str]
    status: str
    created_by: Optional[UUID]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class HotelUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    region: Optional[str] = None
    country: Optional[str] = None
    latitude: Optional[Decimal] = None
    longitude: Optional[Decimal] = None
    delivery_available: Optional[bool] = None
    table_service_available: Optional[bool] = None
    logo_url: Optional[str] = None
    cover_image_url: Optional[str] = None
