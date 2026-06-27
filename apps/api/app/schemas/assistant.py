from typing import Literal

from pydantic import BaseModel, Field


AssistantConfidence = Literal["high", "medium", "low"]


class AssistantRequest(BaseModel):
    question: str = Field(min_length=2, max_length=1000)
    limit: int = Field(default=5, ge=1, le=20)
    max_context_characters: int = Field(default=6000, ge=1000, le=20000)


class AssistantCitation(BaseModel):
    citation_number: int
    chunk_id: str
    document_id: str
    document_title: str
    chunk_index: int
    content_preview: str


class AssistantSource(BaseModel):
    document_id: str
    document_title: str
    chunk_indexes: list[int]
    max_similarity_score: float
    citation_index: int | None = None


class AssistantUsedChunk(BaseModel):
    chunk_id: str
    document_id: str
    document_title: str
    chunk_index: int
    similarity_score: float
    content_preview: str
    cited: bool = False


class AssistantResponse(BaseModel):
    question: str
    answer: str
    confidence: AssistantConfidence
    sources: list[AssistantSource]
    used_chunks: list[AssistantUsedChunk]
    citations: list[AssistantCitation] = []
    model: str | None = None
    context_truncated: bool
