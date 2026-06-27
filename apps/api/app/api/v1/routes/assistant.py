from fastapi import APIRouter, Depends, HTTPException

from app.api.dependencies.auth import get_current_user
from app.schemas.assistant import AssistantRequest, AssistantResponse
from app.schemas.user import CurrentUser
from app.services.ai_generation_service import AIGenerationPublicError, answer_question

router = APIRouter(prefix="/assistant", tags=["assistant"])


@router.post("", response_model=AssistantResponse)
def assistant_route(
    payload: AssistantRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> AssistantResponse:
    try:
        return answer_question(
            question=payload.question,
            limit=payload.limit,
            max_context_characters=payload.max_context_characters,
            current_user=current_user,
        )
    except AIGenerationPublicError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from None
