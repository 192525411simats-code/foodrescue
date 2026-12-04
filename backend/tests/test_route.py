from app.algorithms.route import shortest_route


def test_shortest_route_returns_real_distance():
    route = shortest_route((13.0418, 80.2341), (13.0827, 80.2707))
    assert route["distance_km"] == 6.033
    assert len(route["path"]) == 3
