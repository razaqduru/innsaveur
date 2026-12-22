from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.routes import (
    users,
    hotels,
    admin_hotels,
    admin_dashboard,
    admin_orders,
    admin_customers,
    admin_payments,
    admin_hotel_members,
    hotel_members,
    meal_categories,
    meals,
    orders,
    payments,
)

app = FastAPI(
    title="InnSaveur API",
    description="Backend API for the InnSaveur platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path(__file__).resolve().parents[1] / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app.mount(
    "/uploads",
    StaticFiles(directory=str(UPLOAD_DIR)),
    name="uploads",
)

app.include_router(users.router)
app.include_router(hotels.router)
app.include_router(admin_hotels.router)
app.include_router(admin_dashboard.router)
app.include_router(admin_orders.router)
app.include_router(admin_customers.router)
app.include_router(admin_payments.router)
app.include_router(admin_hotel_members.router)
app.include_router(hotel_members.router)
app.include_router(meal_categories.router)
app.include_router(meals.router)
app.include_router(orders.router)
app.include_router(payments.router)


@app.get("/")
def home():
    return {
        "message": "Welcome to InnSaveur API",
        "status": "running",
    }
