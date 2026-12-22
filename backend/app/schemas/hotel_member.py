from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class HotelMemberCreate(BaseModel):
    user_id: UUID
    role: Literal["owner", "manager", "staff"]


class HotelMemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    hotel_id: UUID
    user_id: UUID
    role: str
    status: str
    created_at: datetime
    updated_at: datetime
