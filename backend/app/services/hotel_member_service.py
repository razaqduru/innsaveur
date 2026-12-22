from uuid import UUID

from sqlalchemy.orm import Session

from app.models.hotel import Hotel
from app.models.hotel_member import HotelMember
from app.models.user import User
from app.schemas.hotel_member import HotelMemberCreate


def assign_hotel_member(
    db: Session,
    hotel_id: UUID,
    member_data: HotelMemberCreate,
) -> HotelMember:
    hotel = db.query(Hotel).filter(Hotel.id == hotel_id).first()
    if not hotel:
        raise ValueError("Hotel not found")

    user = db.query(User).filter(User.id == member_data.user_id).first()
    if not user:
        raise ValueError("User not found")

    existing = db.query(HotelMember).filter(
        HotelMember.hotel_id == hotel_id,
        HotelMember.user_id == member_data.user_id,
    ).first()

    if existing:
        raise ValueError("User is already assigned to this hotel")

    member_status = "invited"

    if member_data.role == "owner":
        if user.role != "hotel_admin" or not user.is_active:
            raise ValueError("Owner must be an active hotel_admin account")

        existing_owner = db.query(HotelMember).filter(
            HotelMember.user_id == user.id,
            HotelMember.role == "owner",
        ).first()

        if existing_owner:
            raise ValueError("This account is already assigned as a hotel owner")

        hotel_owner = db.query(HotelMember).filter(
            HotelMember.hotel_id == hotel_id,
            HotelMember.role == "owner",
            HotelMember.status == "active",
        ).first()

        if hotel_owner:
            raise ValueError("This hotel already has an active owner")

        member_status = "active"

    member = HotelMember(
        hotel_id=hotel_id,
        user_id=member_data.user_id,
        role=member_data.role,
        status=member_status,
    )

    db.add(member)
    db.commit()
    db.refresh(member)

    return member


def get_hotel_members(db: Session, hotel_id: UUID):
    return (
        db.query(HotelMember)
        .filter(HotelMember.hotel_id == hotel_id)
        .order_by(HotelMember.created_at.desc())
        .all()
    )


def activate_hotel_member(
    db: Session,
    hotel_id: UUID,
    member_id: UUID,
) -> HotelMember:
    member = db.query(HotelMember).filter(
        HotelMember.id == member_id,
        HotelMember.hotel_id == hotel_id,
    ).first()

    if not member:
        raise ValueError("Hotel member not found")

    if member.status != "invited":
        raise ValueError("Only invited members can be activated")

    member.status = "active"
    db.commit()
    db.refresh(member)

    return member
