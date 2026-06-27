from __future__ import annotations

from app.core.config import settings
from app.core.logging import logger
from app.schemas.search import KnowledgeSearchResponse, KnowledgeSearchResult
from app.schemas.user import CurrentUser
from app.services.document_service import SupabaseDocumentClient, SupabaseRequestError
from app.services.embedding_provider import EmbeddingProvider, EmbeddingProviderError, GeminiEmbeddingProvider


class RetrievalPublicError(Exception):
    def __init__(self, status_code: int, detail: str) -> None:
        super().__init__(detail)
        self.status_code = status_code
        self.detail = detail


class RetrievalService:
    def __init__(
        self,
        *,
        user_client: SupabaseDocumentClient,
        service_client: SupabaseDocumentClient,
        embedding_provider: EmbeddingProvider | None = None,
    ) -> None:
        self.user_client = user_client
        self.service_client = service_client
        self.embedding_provider = embedding_provider or GeminiEmbeddingProvider()

    def search(
        self,
        *,
        query: str,
        limit: int,
        current_user: CurrentUser,
    ) -> KnowledgeSearchResponse:
        company_id = self._get_active_company_id(current_user=current_user)
        query_embedding = self._embed_query(query=query)

        try:
            rows = self.service_client.search_document_chunks(
                company_id=company_id,
                query_embedding=query_embedding,
                match_count=limit,
            )
        except SupabaseRequestError:
            raise RetrievalPublicError(502, "Knowledge search failed.") from None

        results = [
            KnowledgeSearchResult(
                chunk_id=str(row["chunk_id"]),
                document_id=str(row["document_id"]),
                document_title=str(row["document_title"]),
                chunk_index=int(row["chunk_index"]),
                similarity_score=float(row["similarity_score"]),
                content=str(row["content"]),
                metadata=row["metadata"] if isinstance(row.get("metadata"), dict) else {},
            )
            for row in rows
        ]

        logger.info(
            "Knowledge search completed user_id=%s company_id=%s result_count=%s",
            current_user.id,
            company_id,
            len(results),
        )
        return KnowledgeSearchResponse(query=query, company_id=company_id, results=results)

    def _get_active_company_id(self, *, current_user: CurrentUser) -> str:
        try:
            membership = self.user_client.get_first_active_membership(user_id=current_user.id)
        except SupabaseRequestError:
            raise RetrievalPublicError(502, "Workspace access could not be verified.") from None

        if not membership:
            raise RetrievalPublicError(403, "An active workspace membership is required.")

        return str(membership["company_id"])

    def _embed_query(self, *, query: str) -> list[float]:
        try:
            return self.embedding_provider.embed(query)
        except EmbeddingProviderError as exc:
            raise RetrievalPublicError(503, exc.public_message) from exc


def search_knowledge(
    *,
    query: str,
    limit: int,
    current_user: CurrentUser,
) -> KnowledgeSearchResponse:
    if not settings.is_supabase_server_configured or not settings.supabase_secret_key:
        raise RetrievalPublicError(503, "Supabase server search is not configured.")

    user_client = SupabaseDocumentClient(current_user.access_token)
    service_key = settings.supabase_secret_key.get_secret_value()
    service_client = SupabaseDocumentClient(access_token=service_key, api_key=service_key)
    service = RetrievalService(user_client=user_client, service_client=service_client)
    return service.search(query=query, limit=limit, current_user=current_user)
