from app.schemas.company import CompanySummary


def list_companies_for_user(user_id: str) -> list[CompanySummary]:
    # Supabase is not connected yet. Keep company access behind a service boundary.
    _ = user_id
    return []
