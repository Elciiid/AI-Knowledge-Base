from __future__ import annotations

import re

from app.core.logging import logger
from app.schemas.assistant import (
    AssistantCitation,
    AssistantConfidence,
    AssistantResponse,
    AssistantSource,
    AssistantUsedChunk,
)
from app.schemas.context import ContextBuildResponse
from app.services.ai_provider import ChatProvider, ChatProviderError, GeminiChatProvider
from app.services.assistant_prompt import JARVIS_SYSTEM_INSTRUCTIONS, build_grounded_answer_prompt
from app.services.context_builder_service import ContextBuilderPublicError, build_context
from app.schemas.user import CurrentUser


UNKNOWN_ANSWER = "I don't know based on the available company information."


class AIGenerationPublicError(Exception):
    def __init__(self, status_code: int, detail: str) -> None:
        super().__init__(detail)
        self.status_code = status_code
        self.detail = detail


class AIGenerationService:
    def __init__(self, *, chat_provider: ChatProvider | None = None) -> None:
        self.chat_provider = chat_provider or GeminiChatProvider()

    def generate_grounded_answer(self, *, context: ContextBuildResponse) -> AssistantResponse:
        confidence = self._calculate_confidence(context)

        if not context.retrieved_chunks:
            return AssistantResponse(
                question=context.question,
                answer=UNKNOWN_ANSWER,
                confidence="low",
                sources=[],
                used_chunks=[],
                citations=[],
                model=None,
                context_truncated=context.metadata.truncated,
            )

        prompt = build_grounded_answer_prompt(
            question=context.question,
            prompt_context=context.prompt_context,
        )

        try:
            answer = self.chat_provider.generate(
                system_instruction=JARVIS_SYSTEM_INSTRUCTIONS,
                prompt=prompt,
            )
        except ChatProviderError as exc:
            raise AIGenerationPublicError(503, exc.public_message) from exc

        citations = self._extract_citations(answer, context.retrieved_chunks)
        cited_chunk_ids = {c.chunk_id for c in citations}
        doc_to_first_citation: dict[str, int] = {}
        for citation in citations:
            if citation.document_id not in doc_to_first_citation:
                doc_to_first_citation[citation.document_id] = citation.citation_number

        used_chunks = self._build_used_chunks(context, cited_chunk_ids)
        sources = [
            AssistantSource(
                document_id=s.document_id,
                document_title=s.document_title,
                chunk_indexes=s.chunk_indexes,
                max_similarity_score=s.max_similarity_score,
                citation_index=doc_to_first_citation.get(s.document_id),
            )
            for s in context.sources
        ]

        logger.info(
            "Grounded assistant answer generated company_id=%s source_count=%s chunk_count=%s confidence=%s citation_count=%s",
            context.metadata.company_id,
            len(sources),
            len(used_chunks),
            confidence,
            len(citations),
        )

        return AssistantResponse(
            question=context.question,
            answer=answer,
            confidence=confidence,
            sources=sources,
            used_chunks=used_chunks,
            citations=citations,
            model=self.chat_provider.model,
            context_truncated=context.metadata.truncated,
        )

    def _extract_citations(
        self,
        answer: str,
        retrieved_chunks: list,
    ) -> list[AssistantCitation]:
        seen: set[int] = set()
        citations = []
        for match in re.finditer(r'\[(\d+)\]', answer):
            n = int(match.group(1))
            if n in seen:
                continue
            idx = n - 1
            if 0 <= idx < len(retrieved_chunks):
                chunk = retrieved_chunks[idx]
                citations.append(AssistantCitation(
                    citation_number=n,
                    chunk_id=chunk.chunk_id,
                    document_id=chunk.document_id,
                    document_title=chunk.document_title,
                    chunk_index=chunk.chunk_index,
                    content_preview=chunk.content[:300],
                ))
                seen.add(n)
        return citations

    def _calculate_confidence(self, context: ContextBuildResponse) -> AssistantConfidence:
        if not context.retrieved_chunks:
            return "low"

        best_score = max(chunk.similarity_score for chunk in context.retrieved_chunks)
        source_count = len(context.sources)

        if best_score >= 0.78 and source_count >= 1 and not context.metadata.truncated:
            return "high"
        if best_score >= 0.62:
            return "medium"
        return "low"

    def _build_used_chunks(
        self,
        context: ContextBuildResponse,
        cited_chunk_ids: set[str],
    ) -> list[AssistantUsedChunk]:
        return [
            AssistantUsedChunk(
                chunk_id=chunk.chunk_id,
                document_id=chunk.document_id,
                document_title=chunk.document_title,
                chunk_index=chunk.chunk_index,
                similarity_score=chunk.similarity_score,
                content_preview=self._preview(chunk.content),
                cited=chunk.chunk_id in cited_chunk_ids,
            )
            for chunk in context.retrieved_chunks
        ]

    def _preview(self, content: str) -> str:
        limit = 500
        clean_content = content.strip()
        return f"{clean_content[:limit].rstrip()}..." if len(clean_content) > limit else clean_content


def answer_question(
    *,
    question: str,
    limit: int,
    max_context_characters: int,
    current_user: CurrentUser,
) -> AssistantResponse:
    try:
        context = build_context(
            question=question,
            limit=limit,
            max_context_characters=max_context_characters,
            current_user=current_user,
        )
    except ContextBuilderPublicError as exc:
        raise AIGenerationPublicError(exc.status_code, exc.detail) from exc

    service = AIGenerationService()
    return service.generate_grounded_answer(context=context)
