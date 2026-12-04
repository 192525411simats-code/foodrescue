from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.algorithms.route import shortest_route


router = APIRouter(prefix="/routing", tags=["Routing"])


class RouteRequest(BaseModel):
    pickup_latitude: float = Field(ge=-90, le=90)
    pickup_longitude: float = Field(ge=-180, le=180)
    delivery_latitude: float = Field(ge=-90, le=90)
    delivery_longitude: float = Field(ge=-180, le=180)


@router.post("/shortest")
def calculate_shortest_route(payload: RouteRequest):
    if payload.pickup_latitude == payload.delivery_latitude and payload.pickup_longitude == payload.delivery_longitude:
        return {"distance_km": 0, "path": [{"name": "pickup/destination", "latitude": payload.pickup_latitude, "longitude": payload.pickup_longitude}], "method": "Dijkstra with Haversine geographic edge weights", "warning": "Pickup and destination are identical."}

    return shortest_route(
        (payload.pickup_latitude, payload.pickup_longitude),
        (payload.delivery_latitude, payload.delivery_longitude),
    )
