from app.algorithms.matching import calculate_match_score, fair_allocate, haversine_km


def test_haversine_distance():
    distance = haversine_km(13.0827, 80.2707, 13.0827, 80.2707)
    assert distance == 0


def test_category_matching_score_rejects_mismatch():
    score = calculate_match_score(False, 50, 1000, 10, "high", 5)
    assert score == -1


def test_fair_allocate_never_exceeds_available_quantity():
    allocations = fair_allocate(75, [50, 50, 50])
    assert sum(allocations) == 75
    assert max(allocations) <= 50
