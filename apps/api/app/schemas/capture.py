from typing import Literal

from pydantic import BaseModel, Field


KnowledgeEntryStatus = Literal["draft", "generated", "published"]


class CaptureQuestion(BaseModel):
    id: str
    label: str
    help_text: str
    required: bool = True


class CaptureTemplate(BaseModel):
    id: str
    name: str
    category: str
    description: str
    questions: list[CaptureQuestion]


class KnowledgeEntry(BaseModel):
    id: str
    company_id: str
    title: str
    category: str
    department: str | None = None
    content: str
    source_type: Literal["capture"]
    status: KnowledgeEntryStatus
    template_id: str
    answers: dict[str, str]
    published_document_id: str | None = None
    created_by: str
    created_at: str
    updated_at: str


class CaptureSaveRequest(BaseModel):
    entry_id: str | None = None
    template_id: str = Field(min_length=2, max_length=80)
    title: str = Field(min_length=2, max_length=160)
    category: str = Field(min_length=2, max_length=80)
    department: str | None = Field(default=None, max_length=120)
    answers: dict[str, str] = Field(default_factory=dict)
    content: str | None = Field(default=None, max_length=40000)


class CaptureGenerateRequest(CaptureSaveRequest):
    pass


class CaptureGenerateResponse(BaseModel):
    entry: KnowledgeEntry
    draft: str


class CapturePublishRequest(BaseModel):
    entry_id: str = Field(min_length=8)


class CapturePublishResponse(BaseModel):
    entry: KnowledgeEntry
    document_id: str
    processing_status: str
    message: str
