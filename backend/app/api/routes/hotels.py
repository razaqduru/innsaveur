from uuid import UUID
from typing import Literal

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.auth import get_current_user
from app.core.permissions import require_hotel_admin, require_hotel_member
from app.models.user import User
from app.models.hotel import Hotel
from app.models.hotel_member import HotelMember
from app.schemas.hotel import HotelCreate, HotelResponse, HotelUpdate
from app.services.hotel_image_service import update_hotel_image
from app.services.hotel_service import (
    create_hotel,
    get_hotels,
    get_hotel_by_id,
    update_hotel,
)

router = APIRouter(prefix="/hotels", tags=["Hotels"])


@router.post(
    "",
    response_model=HotelResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_hotel_endpoint(
    hotel_data: HotelCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_hotel_admin),
):
    try:
        return create_hotel(db, hotel_data, current_user.id)
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


@router.get("", response_model=list[HotelResponse])
def list_hotels(db: Session = Depends(get_db)):
    return get_hotels(db)


@router.get("/my/managed", response_model=HotelResponse)
def get_my_managed_hotel(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "hotel_admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Hotel admin access required",
        )

    hotels = (
        db.query(Hotel)
        .join(HotelMember, HotelMember.hotel_id == Hotel.id)
        .filter(
            HotelMember.user_id == current_user.id,
            HotelMember.role == "owner",
            HotelMember.status == "active",
            Hotel.status == "approved",
        )
        .all()
    )

    if not hotels:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No active hotel ownership is assigned to this account",
        )

    if len(hotels) > 1:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Multiple hotels are assigned to this account",
        )

    return hotels[0]


@router.post("/{hotel_id}/images/{image_type}", response_model=HotelResponse)
async def upload_hotel_image_endpoint(
    hotel_id: UUID,
    image_type: Literal["logo", "cover"],
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager")),
):
    image_field = "logo_url" if image_type == "logo" else "cover_image_url"
    return await update_hotel_image(hotel_id, file, image_field, db)


@router.get("/{hotel_id}", response_model=HotelResponse)
def read_hotel(
    hotel_id: UUID,
    db: Session = Depends(get_db),
):
    hotel = get_hotel_by_id(db, hotel_id)

    if not hotel:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hotel not found",
        )

    return hotel


@router.patch("/{hotel_id}", response_model=HotelResponse)
def update_hotel_endpoint(
    hotel_id: UUID,
    hotel_data: HotelUpdate,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager")),
):
    try:
        return update_hotel(db, hotel_id, hotel_data)
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error
