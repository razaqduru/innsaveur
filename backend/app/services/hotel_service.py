from sqlalchemy.orm import Session

from app.models.hotel import Hotel
from app.schemas.hotel import HotelCreate


def create_hotel(db: Session, hotel_data: HotelCreate, user_id) -> Hotel:
    existing = db.query(Hotel).filter(
        (Hotel.slug == hotel_data.slug) |
        (Hotel.name == hotel_data.name)
    ).first()

    if existing:
        raise ValueError("A hotel with this name or slug already exists")

    new_hotel = Hotel(
        **hotel_data.model_dump(),
        created_by=user_id,
    )

    db.add(new_hotel)
    db.commit()
    db.refresh(new_hotel)

    return new_hotel


def get_hotels(db: Session):
    return (
        db.query(Hotel)
        .filter(Hotel.status == "approved")
        .order_by(Hotel.created_at.desc())
        .all()
    )


def get_hotel_by_id(db: Session, hotel_id):
    return db.query(Hotel).filter(
        Hotel.id == hotel_id,
        Hotel.status == "approved",
    ).first()


def approve_hotel(db: Session, hotel_id):
    hotel = db.query(Hotel).filter(Hotel.id == hotel_id).first()

    if not hotel:
        raise ValueError("Hotel not found")

    hotel.status = "approved"
    db.commit()
    db.refresh(hotel)
    return hotel


def reject_hotel(db: Session, hotel_id):
    hotel = db.query(Hotel).filter(Hotel.id == hotel_id).first()

    if not hotel:
        raise ValueError("Hotel not found")

    hotel.status = "rejected"
    db.commit()
    db.refresh(hotel)
    return hotel


def update_hotel(db: Session, hotel_id, hotel_data):
    hotel = db.query(Hotel).filter(Hotel.id == hotel_id).first()

    if not hotel:
        raise ValueError("Hotel not found")

    updates = hotel_data.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(hotel, field, value)

    db.commit()
    db.refresh(hotel)

    return hotel
