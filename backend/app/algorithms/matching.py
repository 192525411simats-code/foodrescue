from datetime import datetime
from math import radians, sin, cos, asin, sqrt


URGENCY_WEIGHT = {"critical": 100, "high": 75, "medium": 50, "normal": 25}


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    lat1, lon1, lat2, lon2 = map(radians, (lat1, lon1, lat2, lon2))
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    distance = 2 * 6371 * asin(sqrt(sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2))
    return distance


def urgency_score(needed_by: datetime) -> float:
    remaining = (needed_by.replace(tzinfo=None) - datetime.utcnow()).total_seconds()
    if remaining <= 0:
        return 0
    return max(0, 100 - remaining / 3600)


def calculate_match_score(
    category_match: bool,
    request_quantity: float,
    storage_capacity: float,
    distance_km: float,
    urgency: str,
    deadline_hours_remaining: float,
) -> float:
    if not category_match:
        return -1
    if storage_capacity < request_quantity:
        return -1
    if deadline_hours_remaining <= 0:
        return -1

    urgency_points = URGENCY_WEIGHT.get(urgency, 25)
    distance_points = max(0, 40 - distance_km)
    expiry_points = max(0, 30 - deadline_hours_remaining)
    capacity_points = min(30, storage_capacity / max(request_quantity, 1) * 3)
    return round(urgency_points * 0.4 + distance_points * 0.35 + expiry_points * 0.15 + capacity_points * 0.10, 2)


def fair_allocate(total_quantity: float, request_quantities: list[float]) -> list[float]:
    allocations = [0.0] * len(request_quantities)
    remaining = total_quantity

    for index in sorted(range(len(request_quantities)), key=lambda i: request_quantities[i]):
        if remaining <= 0:
            break
        allocated = min(request_quantities[index], remaining)
        allocations[index] = allocated
        remaining -= allocated

    return allocations
