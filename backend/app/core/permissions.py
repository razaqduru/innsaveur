from fastapi import Depends, HTTPException, status

from app.core.auth import get_current_user
from app.models.user import User


def require_platform_admin(
    current_user: User = Depends(get_current_user),
) -> User:
    if current_user.role != "platform_admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Platform admin access required",
        )
    return current_user


def require_hotel_admin(
    current_user: User = Depends(get_current_user),
) -> User:
    if current_user.role not in ("hotel_admin", "platform_admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Hotel admin access required",
        )
    return current_user


def require_hotel_member(*allowed_roles: str):
    from uuid import UUID

    from app.core.dependencies import get_db
    from app.models.hotel_member import HotelMember
    from sqlalchemy.orm import Session

    def permission(
        hotel_id: UUID,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
    ):
        if current_user.role == "platform_admin":
            return current_user

        member = db.query(HotelMember).filter(
            HotelMember.hotel_id == hotel_id,
            HotelMember.user_id == current_user.id,
            HotelMember.status == "active",
        ).first()

        if not member:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not an active member of this hotel",
            )

        if allowed_roles and member.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission for this operation",
            )

        return member

    return permission
