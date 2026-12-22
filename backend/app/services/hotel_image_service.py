from typing import Literal
from io import BytesIO
from pathlib import Path
from uuid import UUID, uuid4

from fastapi import HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError
from sqlalchemy.orm import Session

from app.models.hotel import Hotel


# Hotel image uploads
UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads" / "hotels"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_IMAGE_SIZE = 5 * 1024 * 1024

ALLOWED_IMAGE_FORMATS = {
    "JPEG": "jpg",
    "PNG": "png",
    "WEBP": "webp",
}


def remove_old_hotel_image(image_url: str | None):
    if not image_url or not image_url.startswith("/uploads/hotels/"):
        return

    filename = image_url.removeprefix("/uploads/hotels/")
    if not filename or "/" in filename or "\\" in filename:
        return

    old_file = (UPLOAD_DIR / filename).resolve()

    if old_file.parent == UPLOAD_DIR.resolve() and old_file.is_file():
        old_file.unlink()


async def save_hotel_image(file: UploadFile) -> tuple[Path, str]:
    content = await file.read(MAX_IMAGE_SIZE + 1)

    if not content:
        raise HTTPException(status_code=400, detail="Please select an image.")

    if len(content) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image must not exceed 5 MB.",
        )

    try:
        with Image.open(BytesIO(content)) as image:
            image_format = image.format
            image.verify()

        if image_format not in ALLOWED_IMAGE_FORMATS:
            raise HTTPException(
                status_code=400,
                detail="Only JPEG, PNG and WebP images are supported.",
            )

        with Image.open(BytesIO(content)) as image:
            if image.width < 1 or image.height < 1:
                raise HTTPException(
                    status_code=400,
                    detail="Invalid image dimensions.",
                )

    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is not a valid image.",
        )

    extension = ALLOWED_IMAGE_FORMATS[image_format]
    filename = f"{uuid4().hex}.{extension}"
    destination = UPLOAD_DIR / filename

    destination.write_bytes(content)

    return destination, f"/uploads/hotels/{filename}"


async def update_hotel_image(
    hotel_id: UUID,
    file: UploadFile,
    image_field: Literal["logo_url", "cover_image_url"],
    db: Session,
):
    hotel = db.query(Hotel).filter(Hotel.id == hotel_id).first()

    if not hotel:
        raise HTTPException(status_code=404, detail="Hotel not found.")

    destination, image_url = await save_hotel_image(file)
    old_image_url = getattr(hotel, image_field)

    try:
        setattr(hotel, image_field, image_url)
        db.commit()
        db.refresh(hotel)
    except Exception:
        db.rollback()
        destination.unlink(missing_ok=True)
        raise

    remove_old_hotel_image(old_image_url)

    return hotel
