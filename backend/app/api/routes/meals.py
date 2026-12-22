from io import BytesIO
from pathlib import Path
from uuid import UUID, uuid4
import warnings

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
)
from PIL import Image, UnidentifiedImageError
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.permissions import require_hotel_member
from app.models.meal import Meal
from app.schemas.meal import MealCreate, MealUpdate, MealResponse
from app.services.meal_service import (
    MealNotFoundError,
    create_meal,
    get_meals,
    get_meal_by_id,
    update_meal,
    delete_meal,
)

router = APIRouter(
    prefix="/hotels/{hotel_id}/meals",
    tags=["Meals"],
)

UPLOAD_DIR = Path(__file__).resolve().parents[3] / "uploads" / "meals"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_IMAGE_SIZE = 5 * 1024 * 1024
MAX_IMAGE_PIXELS = 20_000_000

ALLOWED_IMAGE_FORMATS = {
    "JPEG": "jpg",
    "PNG": "png",
    "WEBP": "webp",
}


def remove_old_meal_image(image_url: str | None):
    if not image_url or not image_url.startswith("/uploads/meals/"):
        return

    filename = image_url.removeprefix("/uploads/meals/")

    if not filename or "/" in filename or "\\" in filename:
        return

    old_file = (UPLOAD_DIR / filename).resolve()

    if old_file.parent == UPLOAD_DIR.resolve() and old_file.is_file():
        try:
            old_file.unlink()
        except OSError:
            pass


async def save_meal_image(file: UploadFile) -> tuple[Path, str]:
    content = await file.read(MAX_IMAGE_SIZE + 1)

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Please select an image.",
        )

    if len(content) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image must not exceed 5 MB.",
        )

    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)

            with Image.open(BytesIO(content)) as image:
                image_format = image.format
                image.verify()

            if image_format not in ALLOWED_IMAGE_FORMATS:
                raise HTTPException(
                    status_code=400,
                    detail="Only JPEG, PNG and WebP images are supported.",
                )

            with Image.open(BytesIO(content)) as image:
                if (
                    image.width < 1
                    or image.height < 1
                    or image.width * image.height > MAX_IMAGE_PIXELS
                ):
                    raise HTTPException(
                        status_code=400,
                        detail="Image dimensions must not exceed 20 megapixels.",
                    )

    except (
        UnidentifiedImageError,
        OSError,
        Image.DecompressionBombError,
        Image.DecompressionBombWarning,
    ):
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is not a valid image.",
        )

    extension = ALLOWED_IMAGE_FORMATS[image_format]
    filename = f"{uuid4().hex}.{extension}"
    destination = UPLOAD_DIR / filename

    destination.write_bytes(content)

    return destination, f"/uploads/meals/{filename}"


@router.get("", response_model=list[MealResponse])
def list_meals(
    hotel_id: UUID,
    category_id: UUID | None = None,
    db: Session = Depends(get_db),
):
    return get_meals(db, hotel_id, category_id)


@router.get("/manage", response_model=list[MealResponse])
def list_meals_for_management(
    hotel_id: UUID,
    category_id: UUID | None = None,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager")),
):
    return get_meals(
        db,
        hotel_id,
        category_id,
        include_inactive_categories=True,
    )


@router.get("/{meal_id}", response_model=MealResponse)
def read_meal(
    hotel_id: UUID,
    meal_id: UUID,
    db: Session = Depends(get_db),
):
    meal = get_meal_by_id(db, hotel_id, meal_id)

    if not meal:
        raise HTTPException(status_code=404, detail="Meal not found")

    return meal


@router.post("", response_model=MealResponse, status_code=201)
def create_meal_endpoint(
    hotel_id: UUID,
    meal_data: MealCreate,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager")),
):
    try:
        return create_meal(db, hotel_id, meal_data)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="A meal with this slug already exists for this hotel",
        )


@router.patch("/{meal_id}", response_model=MealResponse)
def update_meal_endpoint(
    hotel_id: UUID,
    meal_id: UUID,
    meal_data: MealUpdate,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager")),
):
    try:
        return update_meal(db, hotel_id, meal_id, meal_data)
    except MealNotFoundError as error:
        raise HTTPException(status_code=404, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="A meal with this slug already exists for this hotel",
        )


@router.post("/{meal_id}/image", response_model=MealResponse)
async def upload_meal_image(
    hotel_id: UUID,
    meal_id: UUID,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager")),
):
    meal = db.query(Meal).filter(
        Meal.id == meal_id,
        Meal.hotel_id == hotel_id,
    ).first()

    if not meal:
        raise HTTPException(
            status_code=404,
            detail="Meal not found for this hotel.",
        )

    destination, image_url = await save_meal_image(file)
    old_image_url = meal.image_url

    try:
        meal.image_url = image_url
        db.commit()
        db.refresh(meal)
    except Exception:
        db.rollback()
        destination.unlink(missing_ok=True)
        raise

    remove_old_meal_image(old_image_url)

    return meal


@router.delete("/{meal_id}", status_code=204)
def delete_meal_endpoint(
    hotel_id: UUID,
    meal_id: UUID,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner")),
):
    meal = db.query(Meal).filter(
        Meal.id == meal_id,
        Meal.hotel_id == hotel_id,
    ).first()

    if not meal:
        raise HTTPException(status_code=404, detail="Meal not found")

    image_url = meal.image_url

    try:
        delete_meal(db, hotel_id, meal_id)
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))

    remove_old_meal_image(image_url)
