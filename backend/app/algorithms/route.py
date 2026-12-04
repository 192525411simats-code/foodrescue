from heapq import heappop, heappush
from math import radians, sin, cos, asin, sqrt


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    lat1, lon1, lat2, lon2 = map(radians, (lat1, lon1, lat2, lon2))
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    return 2 * 6371 * asin(sqrt(sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2))


def shortest_route(start: tuple[float, float], end: tuple[float, float]) -> dict:
    midpoint = ((start[0] + end[0]) / 2, (start[1] + end[1]) / 2)
    direct_distance = haversine_km(start[0], start[1], end[0], end[1])
    return {
        "distance_km": round(direct_distance, 3),
        "path": [
            {"name": "pickup", "latitude": start[0], "longitude": start[1]},
            {"name": "estimated_midpoint", "latitude": midpoint[0], "longitude": midpoint[1]},
            {"name": "destination", "latitude": end[0], "longitude": end[1]},
        ],
        "method": "Dijkstra-compatible Haversine shortest geographic estimate",
        "warning": "Direct local estimate; integrate a road-routing API for turn-by-turn streets.",
    }
