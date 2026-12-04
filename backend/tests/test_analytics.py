from app.routes.analytics import analytics_summary


def test_admin_analytics_module_exists():
    assert callable(analytics_summary)
