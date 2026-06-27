from datetime import datetime
from typing import Literal

from pydantic import BaseModel

MembershipRole = Literal["owner", "admin", "member"]
MembershipStatus = Literal["active", "invited", "disabled"]


class MembershipSummary(BaseModel):
    id: str
    user_id: str
    company_id: str
    role: MembershipRole
    status: MembershipStatus
    created_at: datetime | None = None


class MembershipCreate(BaseModel):
    user_id: str
    company_id: str
    role: MembershipRole = "member"
    status: MembershipStatus = "invited"
