from app.schemas.membership import MembershipSummary


def list_memberships_for_user(user_id: str) -> list[MembershipSummary]:
    # Supabase is not connected yet. Keep membership checks behind a service boundary.
    _ = user_id
    return []
