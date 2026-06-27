from fastapi import APIRouter, Depends, HTTPException

from app.api.dependencies.auth import get_current_user
from app.schemas.context import ContextBuildRequest, ContextBuildResponse
from app.schemas.user import CurrentUser
from app.services.context_builder_service import ContextBuilderPublicError, build_context

router = APIRouter(prefix="/context", tags=["context"])


@router.post("", response_model=ContextBuildResponse)
def context_route(
    payload: ContextBuildRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> ContextBuildResponse:
    try:
        return build_context(
            question=payload.question,
            limit=payload.limit,
            max_context_characters=payload.max_context_characters,
            current_user=current_user,
        )
    except ContextBuilderPublicError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from None
