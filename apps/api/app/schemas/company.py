from datetime import datetime

from pydantic import BaseModel


class CompanySummary(BaseModel):
    id: str
    name: str
    slug: str
    created_at: datetime | None = None
    updated_at: datetime | None = None


class CompanyCreate(BaseModel):
    name: str
    slug: str
