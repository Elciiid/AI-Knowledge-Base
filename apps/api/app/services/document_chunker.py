from __future__ import annotations

from dataclasses import dataclass
from math import ceil
from typing import Protocol


PROCESSOR_VERSION = "v1"


@dataclass(frozen=True)
class ChunkingConfig:
    chunk_size: int = 1000
    overlap: int = 200

    def __post_init__(self) -> None:
        if self.chunk_size <= 0:
            raise ValueError("chunk_size must be positive")
        if self.overlap < 0:
            raise ValueError("overlap cannot be negative")
        if self.overlap >= self.chunk_size:
            raise ValueError("overlap must be smaller than chunk_size")


@dataclass(frozen=True)
class KnowledgeChunk:
    chunk_index: int
    content: str
    character_count: int
    estimated_token_count: int
    metadata: dict[str, object]


class ChunkingStrategy(Protocol):
    name: str
    config: ChunkingConfig

    def chunk(self, text: str, *, metadata: dict[str, object]) -> list[KnowledgeChunk]:
        ...


class RecursiveChunkStrategy:
    name = "recursive"

    def __init__(self, config: ChunkingConfig | None = None) -> None:
        self.config = config or ChunkingConfig()

    def chunk(self, text: str, *, metadata: dict[str, object]) -> list[KnowledgeChunk]:
        paragraphs = [paragraph.strip() for paragraph in text.split("\n\n") if paragraph.strip()]
        raw_chunks: list[str] = []
        current = ""

        for paragraph in paragraphs:
            if len(paragraph) > self.config.chunk_size:
                if current:
                    raw_chunks.append(current)
                    current = ""
                raw_chunks.extend(self._split_long_text(paragraph))
                continue

            candidate = paragraph if not current else f"{current}\n\n{paragraph}"
            if len(candidate) <= self.config.chunk_size:
                current = candidate
            else:
                raw_chunks.append(current)
                current = self._with_overlap(current, paragraph)

        if current:
            raw_chunks.append(current)

        enriched_metadata = {
            **metadata,
            "chunk_strategy": self.name,
            "chunk_size": self.config.chunk_size,
            "overlap": self.config.overlap,
            "processor_version": PROCESSOR_VERSION,
        }

        return [
            KnowledgeChunk(
                chunk_index=index,
                content=chunk,
                character_count=len(chunk),
                estimated_token_count=max(1, ceil(len(chunk) / 4)),
                metadata=enriched_metadata,
            )
            for index, chunk in enumerate(raw_chunks)
            if chunk.strip()
        ]

    def _split_long_text(self, text: str) -> list[str]:
        chunks: list[str] = []
        start = 0
        text_length = len(text)

        while start < text_length:
            end = min(start + self.config.chunk_size, text_length)
            if end < text_length:
                end = self._find_boundary(text, start, end)

            chunk = text[start:end].strip()
            if chunk:
                chunks.append(chunk)

            if end >= text_length:
                break

            start = max(end - self.config.overlap, 0)
            if start > 0:
                start = self._move_to_word_start(text, start)

        return chunks

    def _with_overlap(self, previous: str, next_text: str) -> str:
        if self.config.overlap == 0:
            return next_text

        overlap_text = previous[-self.config.overlap :].strip()
        overlap_text = overlap_text[overlap_text.find(" ") + 1 :].strip() if " " in overlap_text else overlap_text
        candidate = f"{overlap_text}\n\n{next_text}" if overlap_text else next_text

        if len(candidate) <= self.config.chunk_size:
            return candidate

        return next_text

    def _find_boundary(self, text: str, start: int, end: int) -> int:
        boundary_window = text[start:end]
        for separator in ("\n\n", ". ", "? ", "! ", "; ", ", ", " "):
            index = boundary_window.rfind(separator)
            if index > 0:
                return start + index + len(separator)
        return end

    def _move_to_word_start(self, text: str, start: int) -> int:
        while start < len(text) and text[start].isalnum() and text[start - 1].isalnum():
            start += 1
        return start
