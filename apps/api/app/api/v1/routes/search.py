from fastapi import APIRouter, Depends, HTTPException

from app.api.dependencies.auth import get_current_user
from app.schemas.search import KnowledgeSearchRequest, KnowledgeSearchResponse
from app.schemas.user import CurrentUser
from app.services.retrieval_service import RetrievalPublicError, search_knowledge

router = APIRouter(prefix="/search", tags=["search"])


@router.post("", response_model=KnowledgeSearchResponse)
def search_route(
    payload: KnowledgeSearchRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> KnowledgeSearchResponse:
    try:
        return search_knowledge(query=payload.query, limit=payload.limit, current_user=current_user)
    except RetrievalPublicError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from None
