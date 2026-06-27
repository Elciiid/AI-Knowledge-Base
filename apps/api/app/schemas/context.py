from typing import Any

from pydantic import BaseModel, Field


class ContextBuildRequest(BaseModel):
    question: str = Field(min_length=2, max_length=1000)
    limit: int = Field(default=5, ge=1, le=20)
    max_context_characters: int = Field(default=6000, ge=1000, le=20000)


class ContextChunk(BaseModel):
    chunk_id: str
    document_id: str
    document_title: str
    chunk_index: int
    similarity_score: float
    content: str


class ContextSource(BaseModel):
    document_id: str
    document_title: str
    chunk_indexes: list[int]
    max_similarity_score: float


class ContextMetadata(BaseModel):
    company_id: str
    requested_limit: int
    retrieved_count: int
    included_count: int
    source_count: int
    max_context_characters: int
    prompt_context_characters: int
    truncated: bool


class ContextBuildResponse(BaseModel):
    question: str
    retrieved_chunks: list[ContextChunk]
    sources: list[ContextSource]
    prompt_context: str
    metadata: ContextMetadata
    retrieval_metadata: dict[str, Any] = Field(default_factory=dict)
