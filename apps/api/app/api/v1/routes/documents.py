from fastapi import APIRouter, Depends

from app.api.dependencies.auth import get_current_user
from app.schemas.document import DocumentProcessResponse, DocumentSummary
from app.schemas.user import CurrentUser
from app.services.document_service import DocumentProcessingPublicError, process_document
from app.services.documents import list_documents

router = APIRouter(prefix="/documents", tags=["documents"])


@router.get("", response_model=list[DocumentSummary])
def get_documents() -> list[DocumentSummary]:
    return list_documents()


@router.post("/{document_id}/process", response_model=DocumentProcessResponse)
def process_document_route(
    document_id: str,
    current_user: CurrentUser = Depends(get_current_user),
) -> DocumentProcessResponse:
    try:
        return process_document(document_id=document_id, current_user=current_user)
    except DocumentProcessingPublicError as exc:
        raise exc.to_http_exception() from None
