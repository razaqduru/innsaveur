from sqlalchemy.orm import Session

from app.models.hotel import Hotel
from app.models.meal_category import MealCategory
from app.schemas.meal_category import MealCategoryCreate, MealCategoryUpdate


def create_category(db: Session, hotel_id, category_data: MealCategoryCreate):
    category = MealCategory(
        hotel_id=hotel_id,
        **category_data.model_dump(),
    )

    db.add(category)
    db.commit()
    db.refresh(category)
    return category


def get_categories(db: Session, hotel_id, include_inactive=False):
    query = (
        db.query(MealCategory)
        .join(Hotel, MealCategory.hotel_id == Hotel.id)
        .filter(
            MealCategory.hotel_id == hotel_id,
            Hotel.status == "approved",
        )
    )

    if not include_inactive:
        query = query.filter(MealCategory.is_active.is_(True))

    return query.order_by(MealCategory.name.asc()).all()


def get_category_by_id(db: Session, hotel_id, category_id):
    return db.query(MealCategory).filter(
        MealCategory.id == category_id,
        MealCategory.hotel_id == hotel_id,
    ).first()


def update_category(
    db: Session,
    hotel_id,
    category_id,
    category_data: MealCategoryUpdate,
):
    category = get_category_by_id(db, hotel_id, category_id)

    if not category:
        raise ValueError("Meal category not found")

    for field, value in category_data.model_dump(exclude_unset=True).items():
        setattr(category, field, value)

    db.commit()
    db.refresh(category)
    return category


def delete_category(db: Session, hotel_id, category_id):
    category = get_category_by_id(db, hotel_id, category_id)

    if not category:
        raise ValueError("Meal category not found")

    db.delete(category)
    db.commit()
    return True
