from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import PurePosixPath
from typing import Any
from urllib import error, parse, request
from uuid import UUID

from fastapi import HTTPException

from app.core.config import settings
from app.core.logging import logger
from app.schemas.document import DocumentFileType, DocumentProcessResponse, DocumentStatus
from app.schemas.user import CurrentUser
from app.services.document_chunker import ChunkingStrategy, RecursiveChunkStrategy
from app.services.document_processor import DocumentExtractionError, DocumentProcessor
from app.services.embedding_service import EmbeddingService, EmbeddingServiceError

JsonObject = dict[str, Any]


class SupabaseRequestError(Exception):
    pass


class DocumentProcessingPublicError(Exception):
    def __init__(self, status_code: int, detail: str) -> None:
        super().__init__(detail)
        self.status_code = status_code
        self.detail = detail

    def to_http_exception(self) -> HTTPException:
        return HTTPException(status_code=self.status_code, detail=self.detail)


class SupabaseDocumentClient:
    def __init__(self, access_token: str, api_key: str | None = None) -> None:
        self.access_token = access_token
        self.api_key = api_key or settings.supabase_publishable_key
        self.base_url = settings.supabase_url.rstrip("/")

    def get_user(self) -> JsonObject:
        return self._request_json("GET", "/auth/v1/user")

    def get_document(self, document_id: str) -> JsonObject | None:
        rows = self._request_json(
            "GET",
            "/rest/v1/documents",
            query={
                "id": f"eq.{document_id}",
                "select": "id,company_id,uploaded_by,title,original_file_name,file_type,file_size,storage_path,status",
            },
        )
        return rows[0] if rows else None

    def get_active_membership(self, *, user_id: str, company_id: str) -> JsonObject | None:
        rows = self._request_json(
            "GET",
            "/rest/v1/memberships",
            query={
                "user_id": f"eq.{user_id}",
                "company_id": f"eq.{company_id}",
                "status": "eq.active",
                "select": "id,role,status",
            },
        )
        return rows[0] if rows else None

    def get_first_active_membership(self, *, user_id: str) -> JsonObject | None:
        rows = self._request_json(
            "GET",
            "/rest/v1/memberships",
            query={
                "user_id": f"eq.{user_id}",
                "status": "eq.active",
                "select": "id,company_id,role,status",
                "order": "created_at.asc",
                "limit": "1",
            },
        )
        return rows[0] if rows else None

    def update_document(
        self,
        *,
        document_id: str,
        status: DocumentStatus,
        extracted_text: str | None = None,
        extraction_error: str | None = None,
        processing_started_at: str | None = None,
        processed_at: str | None = None,
        clear_processed_at: bool = False,
    ) -> JsonObject | None:
        body: JsonObject = {
            "status": status,
            "extracted_text": extracted_text,
            "extraction_error": extraction_error,
        }

        if processing_started_at is not None:
            body["processing_started_at"] = processing_started_at

        if processed_at is not None:
            body["processed_at"] = processed_at
        elif clear_processed_at:
            body["processed_at"] = None

        rows = self._request_json(
            "PATCH",
            "/rest/v1/documents",
            query={
                "id": f"eq.{document_id}",
                "select": "id,status,file_type,extracted_text,extraction_error,processing_started_at,processed_at",
            },
            body=body,
            prefer="return=representation",
        )
        return rows[0] if rows else None

    def download_document_file(self, storage_path: str) -> bytes:
        encoded_path = "/".join(parse.quote(part, safe="") for part in storage_path.split("/"))
        return self._request_bytes(
            "GET",
            f"/storage/v1/object/authenticated/{settings.document_storage_bucket}/{encoded_path}",
        )

    def log_activity(self, *, company_id: str, user_id: str, action: str, metadata: JsonObject) -> None:
        self._request_json(
            "POST",
            "/rest/v1/activity_logs",
            body={
                "company_id": company_id,
                "user_id": user_id,
                "action": action,
                "metadata": metadata,
            },
        )

    def insert_knowledge_entry(self, *, row: JsonObject) -> JsonObject:
        rows = self._request_json(
            "POST",
            "/rest/v1/knowledge_entries",
            body=row,
            prefer="return=representation",
        )
        return rows[0]

    def get_knowledge_entry(self, *, entry_id: str) -> JsonObject | None:
        rows = self._request_json(
            "GET",
            "/rest/v1/knowledge_entries",
            query={
                "id": f"eq.{entry_id}",
                "select": "*",
            },
        )
        return rows[0] if rows else None

    def update_knowledge_entry(self, *, entry_id: str, updates: JsonObject) -> JsonObject:
        rows = self._request_json(
            "PATCH",
            "/rest/v1/knowledge_entries",
            query={
                "id": f"eq.{entry_id}",
                "select": "*",
            },
            body=updates,
            prefer="return=representation",
        )
        return rows[0]

    def insert_document(self, *, row: JsonObject) -> JsonObject:
        rows = self._request_json(
            "POST",
            "/rest/v1/documents",
            body=row,
            prefer="return=representation",
        )
        return rows[0]

    def upload_document_text_file(self, *, storage_path: str, content: str) -> None:
        encoded_path = "/".join(parse.quote(part, safe="") for part in storage_path.split("/"))
        self._request_bytes(
            "POST",
            f"/storage/v1/object/{settings.document_storage_bucket}/{encoded_path}",
            body=content.encode("utf-8"),
            content_type="text/plain",
        )

    def delete_document_chunks(self, *, document_id: str) -> None:
        self._request_json(
            "DELETE",
            "/rest/v1/document_chunks",
            query={"document_id": f"eq.{document_id}"},
        )

    def get_document_chunk_ids(self, *, document_id: str) -> list[str]:
        rows = self._request_json(
            "GET",
            "/rest/v1/document_chunks",
            query={
                "document_id": f"eq.{document_id}",
                "select": "id",
            },
        )
        return [str(row["id"]) for row in rows or []]

    def get_document_chunks(self, *, document_id: str) -> list[JsonObject]:
        rows = self._request_json(
            "GET",
            "/rest/v1/document_chunks",
            query={
                "document_id": f"eq.{document_id}",
                "select": "id,company_id,chunk_index,content",
                "order": "chunk_index.asc",
            },
        )
        return rows or []

    def insert_document_chunks(
        self,
        *,
        document_id: str,
        company_id: str,
        chunks: list[dict[str, Any]],
    ) -> None:
        if not chunks:
            return

        rows = [
            {
                "document_id": document_id,
                "company_id": company_id,
                "chunk_index": chunk["chunk_index"],
                "content": chunk["content"],
                "character_count": chunk["character_count"],
                "estimated_token_count": chunk["estimated_token_count"],
                "metadata": chunk["metadata"],
            }
            for chunk in chunks
        ]

        self._request_json("POST", "/rest/v1/document_chunks", body=rows)

    def delete_document_embeddings_for_chunks(self, *, chunk_ids: list[str]) -> None:
        if not chunk_ids:
            return

        self._request_json(
            "DELETE",
            "/rest/v1/document_embeddings",
            query={"chunk_id": f"in.({','.join(chunk_ids)})"},
        )

    def insert_document_embeddings(self, *, rows: list[dict[str, Any]]) -> None:
        if not rows:
            return

        self._request_json("POST", "/rest/v1/document_embeddings", body=rows)

    def search_document_chunks(
        self,
        *,
        company_id: str,
        query_embedding: list[float],
        match_count: int,
    ) -> list[JsonObject]:
        rows = self._request_json(
            "POST",
            "/rest/v1/rpc/search_document_chunks",
            body={
                "p_company_id": company_id,
                "p_query_embedding": query_embedding,
                "p_match_count": match_count,
            },
        )
        return rows or []

    def _request_json(
        self,
        method: str,
        path: str,
        *,
        query: dict[str, str] | None = None,
        body: Any | None = None,
        prefer: str | None = None,
    ) -> Any:
        response = self._send(method, path, query=query, body=body, prefer=prefer)
        if not response:
            return None
        return json.loads(response.decode("utf-8"))

    def _request_bytes(
        self,
        method: str,
        path: str,
        *,
        query: dict[str, str] | None = None,
        body: bytes | None = None,
        content_type: str | None = None,
    ) -> bytes:
        return self._send(method, path, query=query, body=body, content_type=content_type)

    def _send(
        self,
        method: str,
        path: str,
        *,
        query: dict[str, str] | None = None,
        body: Any | None = None,
        prefer: str | None = None,
        content_type: str | None = None,
    ) -> bytes:
        url = f"{self.base_url}{path}"
        if query:
            url = f"{url}?{parse.urlencode(query)}"

        payload = body if isinstance(body, bytes) else json.dumps(body).encode("utf-8") if body is not None else None
        headers = {
            "apikey": self.api_key,
            "Authorization": f"Bearer {self.access_token}",
        }

        if body is not None:
            headers["Content-Type"] = content_type or "application/json"

        if prefer:
            headers["Prefer"] = prefer

        req = request.Request(url, data=payload, headers=headers, method=method)

        try:
            with request.urlopen(req, timeout=20) as response:
                return response.read()
        except error.HTTPError as exc:
            raise SupabaseRequestError(f"Supabase request failed with status {exc.code}.") from exc
        except error.URLError as exc:
            raise SupabaseRequestError("Supabase request failed.") from exc


def process_document(
    *,
    document_id: str,
    current_user: CurrentUser,
    chunking_strategy: ChunkingStrategy | None = None,
) -> DocumentProcessResponse:
    try:
        UUID(document_id)
    except ValueError:
        raise DocumentProcessingPublicError(400, "Invalid document id.") from None

    if not settings.is_supabase_server_configured or not settings.supabase_secret_key:
        raise DocumentProcessingPublicError(503, "Supabase server processing is not configured.")

    client = SupabaseDocumentClient(current_user.access_token)
    service_key = settings.supabase_secret_key.get_secret_value()
    service_client = SupabaseDocumentClient(access_token=service_key, api_key=service_key)
    processor = DocumentProcessor()
    strategy = chunking_strategy or RecursiveChunkStrategy()
    embedding_service = EmbeddingService(db_client=service_client)

    document = _load_authorized_document(client=client, document_id=document_id, current_user=current_user)
    company_id = str(document["company_id"])
    file_type = _validate_file_type(document.get("file_type"))

    _validate_storage_path(
        storage_path=str(document["storage_path"]),
        company_id=company_id,
        document_id=document_id,
        file_type=file_type,
    )

    logger.info("Document processing started document_id=%s company_id=%s", document_id, company_id)
    _safe_log(
        service_client,
        company_id=company_id,
        user_id=current_user.id,
        action="document_processing_started",
        document_id=document_id,
    )
    _safe_update_status(service_client, document_id=document_id, status="processing")

    try:
        existing_chunk_ids = service_client.get_document_chunk_ids(document_id=document_id)
        service_client.delete_document_embeddings_for_chunks(chunk_ids=existing_chunk_ids)
        service_client.delete_document_chunks(document_id=document_id)
        content = service_client.download_document_file(str(document["storage_path"]))
        extraction = processor.extract_text(file_type=file_type, content=content)
        chunks = strategy.chunk(
            extraction.extracted_text,
            metadata={
                "document_title": str(document["title"]),
                "file_type": file_type,
            },
        )
        service_client.insert_document_chunks(
            document_id=document_id,
            company_id=company_id,
            chunks=[
                {
                    "chunk_index": chunk.chunk_index,
                    "content": chunk.content,
                    "character_count": chunk.character_count,
                    "estimated_token_count": chunk.estimated_token_count,
                    "metadata": chunk.metadata,
                }
                for chunk in chunks
            ],
        )
        embedding_count = embedding_service.generate_for_document(
            document_id=document_id,
            company_id=company_id,
        )
        service_client.update_document(
            document_id=document_id,
            status="processed",
            extracted_text=extraction.extracted_text,
            extraction_error=None,
            processed_at=_utc_now(),
        )
        _safe_log(
            service_client,
            company_id=company_id,
            user_id=current_user.id,
            action="document_processing_completed",
            document_id=document_id,
        )
        logger.info("Document processing completed document_id=%s company_id=%s", document_id, company_id)
        return DocumentProcessResponse(
            id=document_id,
            status="processed",
            file_type=file_type,
            extracted_text_length=len(extraction.extracted_text),
            chunk_count=len(chunks),
            embedding_count=embedding_count,
            message="Document processed, segmented, and embedded.",
        )
    except (DocumentExtractionError, EmbeddingServiceError) as exc:
        _mark_failed(
            client=service_client,
            document_id=document_id,
            company_id=company_id,
            user_id=current_user.id,
            message=exc.public_message,
        )
        return DocumentProcessResponse(
            id=document_id,
            status="failed",
            file_type=file_type,
            extracted_text_length=None,
            chunk_count=None,
            embedding_count=None,
            message=exc.public_message,
        )
    except SupabaseRequestError:
        message = "Document processing failed."
        _mark_failed(
            client=service_client,
            document_id=document_id,
            company_id=company_id,
            user_id=current_user.id,
            message=message,
        )
        raise DocumentProcessingPublicError(502, message) from None


def _load_authorized_document(
    *,
    client: SupabaseDocumentClient,
    document_id: str,
    current_user: CurrentUser,
) -> JsonObject:
    try:
        document = client.get_document(document_id)
        if not document:
            raise DocumentProcessingPublicError(404, "Document was not found.")

        membership = client.get_active_membership(user_id=current_user.id, company_id=str(document["company_id"]))
        if not membership:
            raise DocumentProcessingPublicError(403, "You do not have access to this document.")
    except SupabaseRequestError:
        raise DocumentProcessingPublicError(502, "Document access could not be verified.") from None

    return document


def _validate_file_type(value: Any) -> DocumentFileType:
    if value in ("pdf", "docx", "txt"):
        return value
    raise DocumentProcessingPublicError(400, "Unsupported document type.")


def _validate_storage_path(*, storage_path: str, company_id: str, document_id: str, file_type: DocumentFileType) -> None:
    parts = storage_path.split("/")
    if len(parts) < 3 or parts[0] != company_id or parts[1] != document_id:
        raise DocumentProcessingPublicError(400, "Document storage path is invalid.")

    extension = PurePosixPath(storage_path).suffix.lower().lstrip(".")
    if extension != file_type:
        raise DocumentProcessingPublicError(400, "Document file type does not match the storage path.")


def _safe_update_status(client: SupabaseDocumentClient, *, document_id: str, status: DocumentStatus) -> None:
    try:
        client.update_document(
            document_id=document_id,
            status=status,
            extracted_text=None,
            extraction_error=None,
            processing_started_at=_utc_now() if status == "processing" else None,
            clear_processed_at=status == "processing",
        )
    except SupabaseRequestError:
        logger.warning("Unable to update document status document_id=%s status=%s", document_id, status)


def _mark_failed(
    *,
    client: SupabaseDocumentClient,
    document_id: str,
    company_id: str,
    user_id: str,
    message: str,
) -> None:
    try:
        client.update_document(
            document_id=document_id,
            status="failed",
            extracted_text=None,
            extraction_error=message,
            processed_at=_utc_now(),
        )
    except SupabaseRequestError:
        logger.warning("Unable to mark document failed document_id=%s", document_id)

    _safe_log(
        client,
        company_id=company_id,
        user_id=user_id,
        action="document_processing_failed",
        document_id=document_id,
    )


def _safe_log(
    client: SupabaseDocumentClient,
    *,
    company_id: str,
    user_id: str,
    action: str,
    document_id: str,
) -> None:
    try:
        client.log_activity(
            company_id=company_id,
            user_id=user_id,
            action=action,
            metadata={"document_id": document_id},
        )
    except SupabaseRequestError:
        logger.warning("Unable to write activity log action=%s document_id=%s", action, document_id)


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()
