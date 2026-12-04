from app.database.init_db import init_db
from sqlalchemy import inspect

from app.database.session import engine
from app.models import models

init_db()


def test_database_tables_can_be_inspected():
    inspector = inspect(engine)
    table_names = set(inspector.get_table_names())

    assert "users" in table_names
    assert "ngo_profiles" in table_names
    assert "volunteer_profiles" in table_names
    assert "food_donations" in table_names
    assert "food_requests" in table_names
    assert "food_allocations" in table_names
    assert "delivery_assignments" in table_names
    assert "delivery_tracking" in table_names
    assert "qr_verifications" in table_names
    assert "notifications" in table_names
    assert "audit_logs" in table_names


def test_positive_quantity_constraints_exist():
    donation_constraints = {
        constraint.name
        for constraint in models.FoodDonation.__table__.constraints
        if hasattr(constraint, "name")
    }
    assert "ck_donation_quantity_positive" in donation_constraints
