from fastapi import APIRouter, Depends, HTTPException

from app.api.dependencies.auth import get_current_user
from app.schemas.capture import (
    CaptureGenerateRequest,
    CaptureGenerateResponse,
    CapturePublishRequest,
    CapturePublishResponse,
    CaptureSaveRequest,
    CaptureTemplate,
    KnowledgeEntry,
)
from app.schemas.user import CurrentUser
from app.services.knowledge_capture_service import KnowledgeCapturePublicError, create_capture_service

router = APIRouter(prefix="/capture", tags=["capture"])


@router.get("/templates", response_model=list[CaptureTemplate])
def get_capture_templates(
    current_user: CurrentUser = Depends(get_current_user),
) -> list[CaptureTemplate]:
    service = create_capture_service(current_user)
    return service.templates()


@router.post("/draft", response_model=KnowledgeEntry)
def save_capture_draft(
    payload: CaptureSaveRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> KnowledgeEntry:
    try:
        service = create_capture_service(current_user)
        return service.save_draft(payload=payload, current_user=current_user)
    except KnowledgeCapturePublicError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from None


@router.post("/generate", response_model=CaptureGenerateResponse)
def generate_capture_draft(
    payload: CaptureGenerateRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> CaptureGenerateResponse:
    try:
        service = create_capture_service(current_user)
        return service.generate_draft(payload=payload, current_user=current_user)
    except KnowledgeCapturePublicError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from None


@router.post("/publish", response_model=CapturePublishResponse)
def publish_capture_draft(
    payload: CapturePublishRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> CapturePublishResponse:
    try:
        service = create_capture_service(current_user)
        return service.publish(entry_id=payload.entry_id, current_user=current_user)
    except KnowledgeCapturePublicError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from None
