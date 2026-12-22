from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.permissions import require_platform_admin
from app.schemas.hotel_member import HotelMemberCreate, HotelMemberResponse
from app.services.hotel_member_service import (
    assign_hotel_member,
    get_hotel_members,
    activate_hotel_member,
)

router = APIRouter(
    prefix="/admin/hotels/{hotel_id}/members",
    tags=["Admin Hotel Members"],
)


@router.post(
    "",
    response_model=HotelMemberResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_hotel_member(
    hotel_id: UUID,
    member_data: HotelMemberCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_platform_admin),
):
    try:
        return assign_hotel_member(db, hotel_id, member_data)
    except ValueError as error:
        code = (
            status.HTTP_404_NOT_FOUND
            if str(error) in ("Hotel not found", "User not found")
            else status.HTTP_409_CONFLICT
        )
        raise HTTPException(status_code=code, detail=str(error)) from error


@router.get("", response_model=list[HotelMemberResponse])
def list_hotel_members(
    hotel_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(require_platform_admin),
):
    return get_hotel_members(db, hotel_id)


@router.patch(
    "/{member_id}/activate",
    response_model=HotelMemberResponse,
)
def activate_member(
    hotel_id: UUID,
    member_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(require_platform_admin),
):
    try:
        return activate_hotel_member(db, hotel_id, member_id)
    except ValueError as error:
        code = (
            status.HTTP_404_NOT_FOUND
            if str(error) == "Hotel member not found"
            else status.HTTP_409_CONFLICT
        )
        raise HTTPException(status_code=code, detail=str(error)) from error
