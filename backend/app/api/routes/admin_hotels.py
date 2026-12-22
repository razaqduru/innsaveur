from typing import Literal
from io import BytesIO
from pathlib import Path
from uuid import uuid4
from uuid import UUID

from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile, status
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from PIL import Image, UnidentifiedImageError

from app.core.dependencies import get_db
from app.core.permissions import require_platform_admin
from app.models.user import User
from app.models.hotel import Hotel
from app.schemas.hotel import HotelResponse, HotelUpdate
from app.services.hotel_service import approve_hotel, reject_hotel, update_hotel
from app.services.hotel_image_service import update_hotel_image

router = APIRouter(prefix="/admin/hotels", tags=["Admin Hotels"])


class HotelStatusUpdate(BaseModel):
    status: Literal["pending", "approved", "rejected", "suspended"]


@router.get("", response_model=list[HotelResponse])
def list_all_hotels(
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    return db.query(Hotel).order_by(Hotel.created_at.desc()).all()


@router.patch("/{hotel_id}", response_model=HotelResponse)
def admin_update_hotel(
    hotel_id: UUID,
    hotel_data: HotelUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    hotel = db.query(Hotel).filter(Hotel.id == hotel_id).first()

    if not hotel:
        raise HTTPException(status_code=404, detail="Hotel not found")

    updates = hotel_data.model_dump(exclude_unset=True)

    if updates:
        duplicate = db.query(Hotel).filter(
            Hotel.id != hotel_id,
            (Hotel.slug == updates.get("slug", hotel.slug))
            | (Hotel.name == updates.get("name", hotel.name)),
        ).first()

        if duplicate:
            raise HTTPException(
                status_code=409,
                detail="Another hotel already uses this name or slug",
            )

    try:
        return update_hotel(db, hotel_id, hotel_data)
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Hotel name or slug already exists",
        ) from error
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@router.patch("/{hotel_id}/status", response_model=HotelResponse)
def update_hotel_status(
    hotel_id: UUID,
    data: HotelStatusUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    hotel = db.query(Hotel).filter(Hotel.id == hotel_id).first()

    if not hotel:
        raise HTTPException(status_code=404, detail="Hotel not found")

    hotel.status = data.status
    db.commit()
    db.refresh(hotel)
    return hotel


@router.patch("/{hotel_id}/approve", response_model=HotelResponse)
def approve_hotel_endpoint(
    hotel_id: UUID,
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    try:
        return approve_hotel(db, hotel_id)
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@router.patch("/{hotel_id}/reject", response_model=HotelResponse)
def reject_hotel_endpoint(
    hotel_id: UUID,
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    try:
        return reject_hotel(db, hotel_id)
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@router.delete("/{hotel_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_hotel(
    hotel_id: UUID,
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    hotel = db.query(Hotel).filter(Hotel.id == hotel_id).first()

    if not hotel:
        raise HTTPException(status_code=404, detail="Hotel not found")

    protected_tables = {
        "orders": "orders",
        "reviews": "reviews",
        "hotel payment accounts": "hotel_payment_accounts",
    }

    for label, table_name in protected_tables.items():
        count = db.execute(
            text(f"SELECT COUNT(*) FROM {table_name} WHERE hotel_id = :hotel_id"),
            {"hotel_id": hotel_id},
        ).scalar_one()

        if count:
            raise HTTPException(
                status_code=409,
                detail=(
                    f"This hotel has {label} records and cannot be deleted. "
                    "Suspend the hotel to prevent further use while preserving history."
                ),
            )

    db.delete(hotel)

    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="This hotel has linked records and cannot be deleted safely.",
        ) from error

    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{hotel_id}/images/logo", response_model=HotelResponse)
async def upload_hotel_logo(
    hotel_id: UUID,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    return await update_hotel_image(
        hotel_id, file, "logo_url", db
    )


@router.post("/{hotel_id}/images/cover", response_model=HotelResponse)
async def upload_hotel_cover(
    hotel_id: UUID,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    admin: User = Depends(require_platform_admin),
):
    return await update_hotel_image(
        hotel_id, file, "cover_image_url", db
    )
