from typing import Any

from pydantic import BaseModel, Field


class KnowledgeSearchRequest(BaseModel):
    query: str = Field(min_length=2, max_length=500)
    limit: int = Field(default=5, ge=1, le=20)


class KnowledgeSearchResult(BaseModel):
    chunk_id: str
    document_id: str
    document_title: str
    chunk_index: int
    similarity_score: float
    content: str
    metadata: dict[str, Any]


class KnowledgeSearchResponse(BaseModel):
    query: str
    company_id: str
    results: list[KnowledgeSearchResult]
