from app.database.session import Base, engine


def init_db() -> None:
    import app.models  # Import all models before create_all

    Base.metadata.create_all(bind=engine)
