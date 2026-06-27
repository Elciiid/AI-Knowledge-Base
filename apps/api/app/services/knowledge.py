from app.schemas.knowledge import KnowledgeRequest, KnowledgeResponse


def create_placeholder_knowledge_response(request: KnowledgeRequest) -> KnowledgeResponse:
    return KnowledgeResponse(
        message=(
            "Knowledge sessions are not connected to AI yet. "
            f"Received placeholder prompt: {request.message}"
        )
    )
