from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.permissions import require_hotel_member
from app.schemas.meal_category import (
    MealCategoryCreate,
    MealCategoryUpdate,
    MealCategoryResponse,
)
from app.services.meal_category_service import (
    create_category,
    get_categories,
    update_category,
    delete_category,
)

router = APIRouter(
    prefix="/hotels/{hotel_id}/categories",
    tags=["Meal Categories"],
)


@router.get("", response_model=list[MealCategoryResponse])
def list_categories(
    hotel_id: UUID,
    db: Session = Depends(get_db),
):
    return get_categories(db, hotel_id)


@router.get("/manage", response_model=list[MealCategoryResponse])
def list_categories_for_management(
    hotel_id: UUID,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager")),
):
    return get_categories(db, hotel_id, include_inactive=True)


@router.post("", response_model=MealCategoryResponse, status_code=201)
def create_category_endpoint(
    hotel_id: UUID,
    category_data: MealCategoryCreate,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager")),
):
    try:
        return create_category(db, hotel_id, category_data)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="A category with this name already exists for this hotel",
        )


@router.patch("/{category_id}", response_model=MealCategoryResponse)
def update_category_endpoint(
    hotel_id: UUID,
    category_id: UUID,
    category_data: MealCategoryUpdate,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner", "manager")),
):
    try:
        return update_category(db, hotel_id, category_id, category_data)
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="A category with this name already exists for this hotel",
        )


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category_endpoint(
    hotel_id: UUID,
    category_id: UUID,
    db: Session = Depends(get_db),
    current_member=Depends(require_hotel_member("owner")),
):
    try:
        delete_category(db, hotel_id, category_id)
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Cannot delete a category that still contains meals",
        )
