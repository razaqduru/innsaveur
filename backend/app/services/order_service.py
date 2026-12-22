import uuid
from decimal import Decimal

from sqlalchemy.orm import Session, joinedload, selectinload

from app.models.hotel import Hotel
from app.models.meal import Meal
from app.models.meal_category import MealCategory
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.order_status_history import OrderStatusHistory
from app.models.user import User
from app.schemas.order import OrderCreate


DELIVERY_FEE = Decimal("3000.00")
ZERO = Decimal("0.00")


def create_order(db: Session, user: User, order_data: OrderCreate):
    hotel = db.query(Hotel).filter(
        Hotel.id == order_data.hotel_id,
        Hotel.status == "approved",
    ).first()

    if not hotel:
        raise ValueError("Hotel not found or not approved")

    if (
        order_data.fulfillment_type == "delivery"
        and not hotel.delivery_available
    ):
        raise ValueError("This hotel does not currently offer delivery")

    if (
        order_data.fulfillment_type == "table"
        and not hotel.table_service_available
    ):
        raise ValueError("This hotel does not currently offer table service")

    subtotal = ZERO
    order_items = []
    preparation_times = []

    for item_data in order_data.items:
        meal = (
            db.query(Meal)
            .join(MealCategory, Meal.category_id == MealCategory.id)
            .filter(
                Meal.id == item_data.meal_id,
                Meal.hotel_id == hotel.id,
                MealCategory.hotel_id == hotel.id,
                MealCategory.is_active.is_(True),
            )
            .first()
        )

        if not meal:
            raise ValueError(
                f"Meal {item_data.meal_id} not found for this hotel"
            )

        if meal.availability != "available":
            raise ValueError(f"{meal.name} is currently unavailable")

        unit_price = (
            meal.discounted_price
            if meal.discounted_price is not None
            else meal.price
        )

        line_total = Decimal(str(unit_price)) * item_data.quantity
        subtotal += line_total

        order_items.append({
            "meal_id": meal.id,
            "meal_name": meal.name,
            "quantity": item_data.quantity,
            "unit_price": unit_price,
            "special_instructions": item_data.special_instructions,
        })

        if meal.preparation_time_minutes:
            preparation_times.append(meal.preparation_time_minutes)

    delivery_fee = (
        DELIVERY_FEE
        if order_data.fulfillment_type == "delivery"
        else ZERO
    )

    total = subtotal + delivery_fee

    estimated_time = (
        max(preparation_times) if preparation_times else None
    )

    order = Order(
        order_number=f"INS-{uuid.uuid4().hex[:10].upper()}",
        user_id=user.id,
        hotel_id=hotel.id,
        fulfillment_type=order_data.fulfillment_type,
        delivery_address=order_data.delivery_address,
        customer_phone=order_data.customer_phone,
        table_number=order_data.table_number,
        status="pending",
        subtotal=subtotal,
        delivery_fee=delivery_fee,
        discount=ZERO,
        total=total,
        currency="TZS",
        estimated_preparation_minutes=estimated_time,
    )

    try:
        db.add(order)
        db.flush()

        for item_data in order_items:
            db.add(OrderItem(order_id=order.id, **item_data))

        db.add(OrderStatusHistory(
            order_id=order.id,
            status="pending",
            message="Order placed",
            changed_by=user.id,
        ))

        db.commit()

        return get_order_by_id(db, order.id)

    except Exception:
        db.rollback()
        raise


def get_order_by_id(db: Session, order_id):
    return (
        db.query(Order)
        .options(
            joinedload(Order.hotel),
            selectinload(Order.items),
            selectinload(Order.status_history),
        )
        .filter(Order.id == order_id)
        .first()
    )


def get_customer_orders(db: Session, user_id):
    return (
        db.query(Order)
        .options(
            joinedload(Order.hotel),
            selectinload(Order.items),
            selectinload(Order.status_history),
        )
        .filter(Order.user_id == user_id)
        .order_by(Order.created_at.desc())
        .all()
    )


def get_hotel_orders(db: Session, hotel_id):
    return (
        db.query(Order)
        .options(
            joinedload(Order.hotel),
            selectinload(Order.items),
            selectinload(Order.status_history),
        )
        .filter(Order.hotel_id == hotel_id)
        .order_by(Order.created_at.desc())
        .all()
    )


def update_hotel_order_status(
    db: Session,
    hotel_id,
    order_id,
    new_status: str,
    message: str | None,
    user_id,
):
    allowed_transitions = {
        "pending": ["accepted", "cancelled"],
        "accepted": ["preparing", "cancelled"],
        "preparing": ["ready"],
        "ready": ["delivered", "on_the_way"],
        "on_the_way": ["delivered"],
        "delivered": [],
        "cancelled": [],
    }

    order = db.query(Order).filter(
        Order.id == order_id,
        Order.hotel_id == hotel_id,
    ).first()

    if not order:
        raise ValueError("Order not found")

    if new_status not in allowed_transitions.get(order.status, []):
        raise ValueError(
            f"Cannot change order from {order.status} to {new_status}"
        )

    if new_status == "on_the_way" and order.fulfillment_type != "delivery":
        raise ValueError("Only delivery orders can be on the way")

    if new_status == "delivered":
        if order.fulfillment_type == "delivery" and order.status != "on_the_way":
            raise ValueError("Delivery order must be on the way first")

    try:
        order.status = new_status

        db.add(OrderStatusHistory(
            order_id=order.id,
            status=new_status,
            message=message or f"Order {new_status}",
            changed_by=user_id,
        ))

        db.commit()
        return get_order_by_id(db, order.id)

    except Exception:
        db.rollback()
        raise


def assign_order_driver(db: Session, hotel_id, order_id, driver_id):
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.hotel_id == hotel_id,
    ).first()

    if not order:
        raise ValueError("Order not found")

    if order.fulfillment_type != "delivery":
        raise ValueError("A driver can only be assigned to delivery orders")

    if order.status in ("delivered", "cancelled"):
        raise ValueError("Cannot assign a driver to a completed order")

    driver = db.query(User).filter(
        User.id == driver_id,
        User.role == "driver",
        User.is_active.is_(True),
    ).first()

    if not driver:
        raise ValueError("Active driver account not found")

    try:
        order.driver_id = driver.id
        db.commit()
        return get_order_by_id(db, order.id)
    except Exception:
        db.rollback()
        raise


def get_driver_orders(db: Session, driver_id):
    return (
        db.query(Order)
        .options(
            joinedload(Order.hotel),
            selectinload(Order.items),
            selectinload(Order.status_history),
        )
        .filter(
            Order.driver_id == driver_id,
            Order.fulfillment_type == "delivery",
        )
        .order_by(Order.created_at.desc())
        .all()
    )


def update_driver_order_status(
    db: Session,
    order_id,
    driver_id,
    new_status: str,
    message: str | None = None,
):
    if new_status not in ("on_the_way", "delivered"):
        raise ValueError("Driver can only mark orders on_the_way or delivered")

    order = db.query(Order).filter(
        Order.id == order_id,
        Order.driver_id == driver_id,
        Order.fulfillment_type == "delivery",
    ).first()

    if not order:
        raise ValueError("Assigned delivery order not found")

    allowed_transitions = {
        "ready": "on_the_way",
        "on_the_way": "delivered",
    }

    if allowed_transitions.get(order.status) != new_status:
        raise ValueError(
            f"Cannot change order from {order.status} to {new_status}"
        )

    try:
        order.status = new_status

        db.add(OrderStatusHistory(
            order_id=order.id,
            status=new_status,
            message=message or f"Order {new_status}",
            changed_by=driver_id,
        ))

        db.commit()
        return get_order_by_id(db, order.id)

    except Exception:
        db.rollback()
        raise
