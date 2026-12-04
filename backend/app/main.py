from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.config import settings
from app.database.init_db import init_db
from app.database.session import engine
from app.routes.auth import router as auth_router
from app.routes.profiles import router as profiles_router
from app.routes.donations import router as donations_router
from app.routes.requests import router as requests_router
from app.routes.deliveries import router as deliveries_router
from app.routes.notifications import router as notifications_router
from app.routes.analytics import router as analytics_router
from app.routes.ml import router as ml_router
from app.routes.routes import router as routes_router


@asynccontextmanager
async def lifespan(application: FastAPI):
    init_db()
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="API for the intelligent FoodRescue food redistribution platform",
    lifespan=lifespan,
)

allowed_origins = [origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(profiles_router)
app.include_router(donations_router)
app.include_router(requests_router)
app.include_router(deliveries_router)
app.include_router(notifications_router)
app.include_router(analytics_router)
app.include_router(ml_router)
app.include_router(routes_router)


@app.get("/", tags=["System"])
def root():
    return {
        "name": settings.app_name,
        "version": settings.app_version,
        "status": "running",
    }


@app.get("/health", tags=["System"])
def health():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    return {
        "status": "ok",
        "database": "connected",
        "environment": settings.environment,
    }
