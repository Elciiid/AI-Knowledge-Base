from __future__ import annotations

from datetime import datetime, timezone
from uuid import uuid4

from app.core.config import settings
from app.core.logging import logger
from app.schemas.capture import (
    CaptureGenerateResponse,
    CapturePublishResponse,
    CaptureSaveRequest,
    CaptureTemplate,
    KnowledgeEntry,
)
from app.schemas.user import CurrentUser
from app.services.ai_provider import ChatProvider, ChatProviderError, GeminiChatProvider
from app.services.capture_prompt import (
    CAPTURE_SYSTEM_INSTRUCTIONS,
    build_capture_draft_prompt,
    format_answers_for_storage,
)
from app.services.capture_templates import get_capture_template, list_capture_templates
from app.services.document_service import (
    DocumentProcessingPublicError,
    SupabaseDocumentClient,
    SupabaseRequestError,
    process_document,
)


class KnowledgeCapturePublicError(Exception):
    def __init__(self, status_code: int, detail: str) -> None:
        super().__init__(detail)
        self.status_code = status_code
        self.detail = detail


class KnowledgeCaptureService:
    def __init__(
        self,
        *,
        user_client: SupabaseDocumentClient,
        service_client: SupabaseDocumentClient,
        chat_provider: ChatProvider | None = None,
    ) -> None:
        self.user_client = user_client
        self.service_client = service_client
        self.chat_provider = chat_provider or GeminiChatProvider()

    def templates(self) -> list[CaptureTemplate]:
        return list_capture_templates()

    def save_draft(self, *, payload: CaptureSaveRequest, current_user: CurrentUser) -> KnowledgeEntry:
        company_id = self._get_active_company_id(current_user=current_user)
        template = self._get_template(payload.template_id)
        answers = self._clean_answers(template=template, answers=payload.answers)
        content = payload.content.strip() if payload.content and payload.content.strip() else format_answers_for_storage(template=template, answers=answers)
        status = "generated" if payload.content and payload.content.strip() else "draft"

        row = {
            "company_id": company_id,
            "title": payload.title.strip(),
            "category": payload.category.strip(),
            "department": payload.department.strip() if payload.department else None,
            "content": content,
            "source_type": "capture",
            "status": status,
            "template_id": template.id,
            "answers": answers,
            "created_by": current_user.id,
            "updated_at": _utc_now(),
        }

        try:
            if payload.entry_id:
                updates = {key: value for key, value in row.items() if key != "created_by"}
                entry = self.user_client.update_knowledge_entry(entry_id=payload.entry_id, updates=updates)
            else:
                entry = self.user_client.insert_knowledge_entry(row=row)
        except SupabaseRequestError:
            raise KnowledgeCapturePublicError(502, "Knowledge draft could not be saved.") from None

        self._safe_log(company_id=company_id, user_id=current_user.id, action="knowledge_capture_draft_saved", entry_id=str(entry["id"]))
        return _to_entry(entry)

    def generate_draft(self, *, payload: CaptureSaveRequest, current_user: CurrentUser) -> CaptureGenerateResponse:
        company_id = self._get_active_company_id(current_user=current_user)
        template = self._get_template(payload.template_id)
        answers = self._clean_answers(template=template, answers=payload.answers)
        prompt = build_capture_draft_prompt(
            title=payload.title.strip(),
            category=payload.category.strip(),
            department=payload.department.strip() if payload.department else None,
            template=template,
            answers=answers,
        )

        try:
            draft = self.chat_provider.generate(
                system_instruction=CAPTURE_SYSTEM_INSTRUCTIONS,
                prompt=prompt,
            )
        except ChatProviderError as exc:
            raise KnowledgeCapturePublicError(503, exc.public_message) from exc

        row = {
            "company_id": company_id,
            "title": payload.title.strip(),
            "category": payload.category.strip(),
            "department": payload.department.strip() if payload.department else None,
            "content": draft,
            "source_type": "capture",
            "status": "generated",
            "template_id": template.id,
            "answers": answers,
            "created_by": current_user.id,
            "updated_at": _utc_now(),
        }

        try:
            if payload.entry_id:
                updates = {key: value for key, value in row.items() if key != "created_by"}
                entry = self.user_client.update_knowledge_entry(entry_id=payload.entry_id, updates=updates)
            else:
                entry = self.user_client.insert_knowledge_entry(row=row)
        except SupabaseRequestError:
            raise KnowledgeCapturePublicError(502, "Generated draft could not be saved.") from None

        self._safe_log(company_id=company_id, user_id=current_user.id, action="knowledge_capture_draft_generated", entry_id=str(entry["id"]))
        return CaptureGenerateResponse(entry=_to_entry(entry), draft=draft)

    def publish(self, *, entry_id: str, current_user: CurrentUser) -> CapturePublishResponse:
        try:
            entry = self.user_client.get_knowledge_entry(entry_id=entry_id)
        except SupabaseRequestError:
            raise KnowledgeCapturePublicError(502, "Knowledge entry access could not be verified.") from None

        if not entry:
            raise KnowledgeCapturePublicError(404, "Knowledge entry was not found.")

        company_id = str(entry["company_id"])
        membership = self.user_client.get_active_membership(user_id=current_user.id, company_id=company_id)
        if not membership:
            raise KnowledgeCapturePublicError(403, "An active workspace membership is required.")

        content = str(entry.get("content") or "").strip()
        if not content:
            raise KnowledgeCapturePublicError(400, "Knowledge entry content is empty.")

        document_id = str(uuid4())
        file_name = "captured-knowledge.txt"
        storage_path = f"{company_id}/{document_id}/{file_name}"
        content_bytes = content.encode("utf-8")

        try:
            self.service_client.upload_document_text_file(storage_path=storage_path, content=content)
            self.service_client.insert_document(
                row={
                    "id": document_id,
                    "company_id": company_id,
                    "uploaded_by": current_user.id,
                    "title": str(entry["title"]),
                    "original_file_name": file_name,
                    "file_type": "txt",
                    "file_size": len(content_bytes),
                    "storage_path": storage_path,
                    "status": "uploaded",
                }
            )
            process_result = process_document(document_id=document_id, current_user=current_user)
            updated_entry = self.service_client.update_knowledge_entry(
                entry_id=entry_id,
                updates={
                    "status": "published",
                    "published_document_id": document_id,
                    "updated_at": _utc_now(),
                },
            )
        except DocumentProcessingPublicError as exc:
            raise KnowledgeCapturePublicError(exc.status_code, exc.detail) from exc
        except SupabaseRequestError:
            raise KnowledgeCapturePublicError(502, "Knowledge entry could not be published.") from None

        self._safe_log(company_id=company_id, user_id=current_user.id, action="knowledge_capture_published", entry_id=entry_id)
        logger.info("Knowledge entry published entry_id=%s document_id=%s company_id=%s", entry_id, document_id, company_id)

        return CapturePublishResponse(
            entry=_to_entry(updated_entry),
            document_id=document_id,
            processing_status=process_result.status,
            message="Knowledge entry published into the document pipeline.",
        )

    def _get_active_company_id(self, *, current_user: CurrentUser) -> str:
        try:
            membership = self.user_client.get_first_active_membership(user_id=current_user.id)
        except SupabaseRequestError:
            raise KnowledgeCapturePublicError(502, "Workspace access could not be verified.") from None

        if not membership:
            raise KnowledgeCapturePublicError(403, "An active workspace membership is required.")

        return str(membership["company_id"])

    def _get_template(self, template_id: str) -> CaptureTemplate:
        template = get_capture_template(template_id)
        if not template:
            raise KnowledgeCapturePublicError(400, "Unknown capture template.")
        return template

    def _clean_answers(self, *, template: CaptureTemplate, answers: dict[str, str]) -> dict[str, str]:
        allowed_ids = {question.id for question in template.questions}
        return {
            key: value.strip()[:4000]
            for key, value in answers.items()
            if key in allowed_ids and isinstance(value, str) and value.strip()
        }

    def _safe_log(self, *, company_id: str, user_id: str, action: str, entry_id: str) -> None:
        try:
            self.service_client.log_activity(
                company_id=company_id,
                user_id=user_id,
                action=action,
                metadata={"knowledge_entry_id": entry_id},
            )
        except SupabaseRequestError:
            logger.warning("Unable to write capture activity log action=%s entry_id=%s", action, entry_id)


def create_capture_service(current_user: CurrentUser) -> KnowledgeCaptureService:
    if not settings.is_supabase_server_configured or not settings.supabase_secret_key:
        raise KnowledgeCapturePublicError(503, "Supabase server capture is not configured.")

    user_client = SupabaseDocumentClient(current_user.access_token)
    service_key = settings.supabase_secret_key.get_secret_value()
    service_client = SupabaseDocumentClient(access_token=service_key, api_key=service_key)
    return KnowledgeCaptureService(user_client=user_client, service_client=service_client)


def _to_entry(row: dict[str, object]) -> KnowledgeEntry:
    answers = row.get("answers")
    return KnowledgeEntry(
        id=str(row["id"]),
        company_id=str(row["company_id"]),
        title=str(row["title"]),
        category=str(row["category"]),
        department=str(row["department"]) if row.get("department") else None,
        content=str(row.get("content") or ""),
        source_type="capture",
        status=row["status"],  # type: ignore[arg-type]
        template_id=str(row["template_id"]),
        answers=answers if isinstance(answers, dict) else {},
        published_document_id=str(row["published_document_id"]) if row.get("published_document_id") else None,
        created_by=str(row["created_by"]),
        created_at=str(row["created_at"]),
        updated_at=str(row["updated_at"]),
    )


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()
