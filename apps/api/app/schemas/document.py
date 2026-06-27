from typing import Literal

from pydantic import BaseModel


DocumentStatus = Literal["uploaded", "processing", "processed", "failed"]
DocumentFileType = Literal["pdf", "docx", "txt"]


class DocumentSummary(BaseModel):
    id: str
    title: str
    status: DocumentStatus
    file_type: DocumentFileType


class DocumentProcessResponse(BaseModel):
    id: str
    status: DocumentStatus
    file_type: DocumentFileType
    extracted_text_length: int | None = None
    chunk_count: int | None = None
    embedding_count: int | None = None
    message: str
