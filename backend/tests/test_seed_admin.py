from app.core.security import verify_password


def test_password_hash_round_trip():
    from app.core.security import hash_password

    password_hash = hash_password("Admin@12345")
    assert verify_password("Admin@12345", password_hash)
    assert not verify_password("wrong-password", password_hash)
