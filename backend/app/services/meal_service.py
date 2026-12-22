from sqlalchemy.orm import Session

from app.models.hotel import Hotel
from app.models.meal import Meal
from app.models.meal_category import MealCategory
from app.schemas.meal import MealCreate, MealUpdate


class MealNotFoundError(ValueError):
    pass


VALID_AVAILABILITY = {"available", "unavailable", "sold_out"}


def validate_category(db: Session, hotel_id, category_id):
    category = db.query(MealCategory).filter(
        MealCategory.id == category_id,
        MealCategory.hotel_id == hotel_id,
    ).first()

    if not category:
        raise ValueError("Meal category not found for this hotel")

    if not category.is_active:
        raise ValueError("Cannot assign a meal to an inactive category")


def validate_meal_values(price, discounted_price, availability):
    if price is not None and price < 0:
        raise ValueError("Price cannot be negative")

    if discounted_price is not None:
        if price is None or discounted_price < 0 or discounted_price >= price:
            raise ValueError("Discounted price must be lower than price")

    if availability not in VALID_AVAILABILITY:
        raise ValueError("Invalid meal availability")


def create_meal(db: Session, hotel_id, meal_data: MealCreate):
    validate_category(db, hotel_id, meal_data.category_id)

    validate_meal_values(
        meal_data.price,
        meal_data.discounted_price,
        meal_data.availability,
    )

    meal = Meal(hotel_id=hotel_id, **meal_data.model_dump())
    db.add(meal)
    db.commit()
    db.refresh(meal)
    return meal


def get_meals(
    db: Session,
    hotel_id,
    category_id=None,
    include_inactive_categories=False,
):
    query = (
        db.query(Meal)
        .join(Hotel, Meal.hotel_id == Hotel.id)
        .join(MealCategory, Meal.category_id == MealCategory.id)
        .filter(
            Meal.hotel_id == hotel_id,
            MealCategory.hotel_id == hotel_id,
            Hotel.status == "approved",
        )
    )

    if not include_inactive_categories:
        query = query.filter(MealCategory.is_active.is_(True))

    if category_id:
        query = query.filter(Meal.category_id == category_id)

    return query.order_by(Meal.created_at.desc()).all()


def get_meal_by_id(db: Session, hotel_id, meal_id):
    return (
        db.query(Meal)
        .join(Hotel, Meal.hotel_id == Hotel.id)
        .join(MealCategory, Meal.category_id == MealCategory.id)
        .filter(
            Meal.id == meal_id,
            Meal.hotel_id == hotel_id,
            MealCategory.hotel_id == hotel_id,
            Hotel.status == "approved",
            MealCategory.is_active.is_(True),
        )
        .first()
    )


def update_meal(db: Session, hotel_id, meal_id, meal_data: MealUpdate):
    meal = db.query(Meal).filter(
        Meal.id == meal_id,
        Meal.hotel_id == hotel_id,
    ).first()

    if not meal:
        raise MealNotFoundError("Meal not found")

    updates = meal_data.model_dump(exclude_unset=True)

    category_id = updates.get("category_id", meal.category_id)

    # Keep an existing inactive category when editing other meal fields.
    # A newly selected category must still be active.
    if category_id != meal.category_id:
        validate_category(db, hotel_id, category_id)

    price = updates.get("price", meal.price)
    discounted_price = updates.get("discounted_price", meal.discounted_price)
    availability = updates.get("availability", meal.availability)

    validate_meal_values(price, discounted_price, availability)

    for field, value in updates.items():
        setattr(meal, field, value)

    db.commit()
    db.refresh(meal)
    return meal


def delete_meal(db: Session, hotel_id, meal_id):
    meal = db.query(Meal).filter(
        Meal.id == meal_id,
        Meal.hotel_id == hotel_id,
    ).first()

    if not meal:
        raise ValueError("Meal not found")

    db.delete(meal)
    db.commit()
    return True
