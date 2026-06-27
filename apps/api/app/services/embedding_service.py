from __future__ import annotations

from typing import Any

from app.core.logging import logger
from app.services.embedding_provider import EmbeddingProvider, EmbeddingProviderError, GeminiEmbeddingProvider


class EmbeddingServiceError(Exception):
    def __init__(self, public_message: str = "Embedding generation failed.") -> None:
        super().__init__(public_message)
        self.public_message = public_message


class EmbeddingService:
    embedding_version = 1

    def __init__(
        self,
        *,
        db_client: Any,
        provider: EmbeddingProvider | None = None,
    ) -> None:
        self.db_client = db_client
        self.provider = provider or GeminiEmbeddingProvider()

    def generate_for_document(self, *, document_id: str, company_id: str) -> int:
        chunks = self.db_client.get_document_chunks(document_id=document_id)
        if not chunks:
            return 0

        chunk_ids = [str(chunk["id"]) for chunk in chunks]
        self.db_client.delete_document_embeddings_for_chunks(chunk_ids=chunk_ids)

        rows: list[dict[str, Any]] = []
        try:
            for chunk in chunks:
                if str(chunk["company_id"]) != company_id:
                    raise EmbeddingServiceError("Document chunk ownership could not be verified.")

                vector = self.provider.embed(str(chunk["content"]))
                rows.append(
                    {
                        "chunk_id": str(chunk["id"]),
                        "company_id": company_id,
                        "embedding": vector,
                        "embedding_model": self.provider.model,
                        "embedding_dimension": self.provider.dimension,
                        "embedding_version": self.embedding_version,
                    }
                )
        except EmbeddingProviderError as exc:
            logger.warning("Embedding generation failed document_id=%s company_id=%s", document_id, company_id)
            raise EmbeddingServiceError(exc.public_message) from exc

        self.db_client.insert_document_embeddings(rows=rows)
        logger.info(
            "Document embeddings generated document_id=%s company_id=%s embedding_count=%s",
            document_id,
            company_id,
            len(rows),
        )
        return len(rows)
