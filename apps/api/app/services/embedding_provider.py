from __future__ import annotations

import json
import math
from dataclasses import dataclass
from typing import Protocol
from urllib import error, parse, request

from app.core.config import settings


class EmbeddingProviderError(Exception):
    def __init__(self, public_message: str = "Embedding generation failed.") -> None:
        super().__init__(public_message)
        self.public_message = public_message


class EmbeddingProvider(Protocol):
    model: str
    dimension: int

    def embed(self, text: str) -> list[float]:
        ...


@dataclass(frozen=True)
class GeminiEmbeddingProvider:
    model: str = settings.gemini_embedding_model
    dimension: int = settings.gemini_embedding_dimension

    def embed(self, text: str) -> list[float]:
        clean_text = text.strip()
        if not clean_text:
            raise EmbeddingProviderError("Cannot embed empty document content.")

        if not settings.is_gemini_configured or not settings.gemini_api_key:
            raise EmbeddingProviderError("Embedding provider is not configured.")

        payload = {
            "content": {
                "parts": [
                    {
                        "text": clean_text,
                    }
                ]
            },
            "output_dimensionality": self.dimension,
        }

        response_body = self._post_embed_content(payload)
        values = self._extract_values(response_body)
        if len(values) != self.dimension:
            raise EmbeddingProviderError("Embedding provider returned an unexpected vector size.")

        return _normalize_vector(values)

    def _post_embed_content(self, payload: dict[str, object]) -> dict[str, object]:
        model_name = self.model.removeprefix("models/")
        model_path = parse.quote(model_name, safe="")
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_path}:embedContent"
        body = json.dumps(payload).encode("utf-8")
        req = request.Request(
            url,
            data=body,
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": settings.gemini_api_key.get_secret_value(),  # type: ignore[union-attr]
            },
            method="POST",
        )

        try:
            with request.urlopen(req, timeout=30) as response:
                return json.loads(response.read().decode("utf-8"))
        except error.HTTPError as exc:
            raise EmbeddingProviderError("Embedding provider rejected the request.") from exc
        except (error.URLError, TimeoutError, json.JSONDecodeError) as exc:
            raise EmbeddingProviderError("Embedding provider is unavailable.") from exc

    def _extract_values(self, response_body: dict[str, object]) -> list[float]:
        embedding = response_body.get("embedding")
        if not isinstance(embedding, dict):
            embeddings = response_body.get("embeddings")
            if isinstance(embeddings, list) and embeddings and isinstance(embeddings[0], dict):
                embedding = embeddings[0]

        if not isinstance(embedding, dict):
            raise EmbeddingProviderError("Embedding provider returned an invalid response.")

        values = embedding.get("values")
        if not isinstance(values, list):
            raise EmbeddingProviderError("Embedding provider returned an invalid vector.")

        try:
            return [float(value) for value in values]
        except (TypeError, ValueError) as exc:
            raise EmbeddingProviderError("Embedding provider returned an invalid vector.") from exc


def _normalize_vector(values: list[float]) -> list[float]:
    magnitude = math.sqrt(sum(value * value for value in values))
    if magnitude == 0:
        raise EmbeddingProviderError("Embedding provider returned an empty vector.")
    return [value / magnitude for value in values]
