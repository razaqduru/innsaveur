from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.permissions import require_hotel_member
from app.schemas.hotel_member import HotelMemberCreate, HotelMemberResponse
from app.services.hotel_member_service import (
    get_hotel_members,
    assign_hotel_member,
)

router = APIRouter(
    prefix="/hotels/{hotel_id}/members",
    tags=["Hotel Members"],
)


@router.get("", response_model=list[HotelMemberResponse])
def list_my_hotel_members(
    hotel_id: UUID,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager")),
):
    return get_hotel_members(db, hotel_id)


@router.post(
    "",
    response_model=HotelMemberResponse,
    status_code=status.HTTP_201_CREATED,
)
def invite_hotel_member(
    hotel_id: UUID,
    member_data: HotelMemberCreate,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager")),
):
    if current_member.role not in ("owner", "manager"):
        raise HTTPException(status_code=403, detail="Hotel owner or manager access required")

    if member_data.role not in ("manager", "staff"):
        raise HTTPException(
            status_code=403,
            detail="Only managers and staff can be invited",
        )

    if current_member.role == "manager" and member_data.role != "staff":
        raise HTTPException(
            status_code=403,
            detail="Managers can only invite staff",
        )

    try:
        return assign_hotel_member(db, hotel_id, member_data)
    except ValueError as error:
        code = (
            status.HTTP_404_NOT_FOUND
            if str(error) in ("Hotel not found", "User not found")
            else status.HTTP_409_CONFLICT
        )
        raise HTTPException(status_code=code, detail=str(error)) from error
