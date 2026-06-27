from fastapi import APIRouter

from app.schemas.knowledge import KnowledgeRequest, KnowledgeResponse
from app.services.knowledge import create_placeholder_knowledge_response

router = APIRouter(prefix="/chat", tags=["knowledge"])


@router.post("", response_model=KnowledgeResponse)
def post_chat(request: KnowledgeRequest) -> KnowledgeResponse:
    return create_placeholder_knowledge_response(request)
