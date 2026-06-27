from __future__ import annotations

import re
from dataclasses import dataclass
from io import BytesIO

from docx import Document
from docx.table import Table
from docx.text.paragraph import Paragraph
from pypdf import PdfReader
from pypdf.errors import PdfReadError

from app.schemas.document import DocumentFileType


class DocumentExtractionError(Exception):
    def __init__(self, public_message: str) -> None:
        super().__init__(public_message)
        self.public_message = public_message


@dataclass(frozen=True)
class ExtractionResult:
    extracted_text: str


class TextNormalizer:
    def normalize(self, text: str) -> str:
        normalized = text.replace("\r\n", "\n").replace("\r", "\n")
        normalized = normalized.replace("\x00", "").replace("\f", "\n")
        normalized = normalized.replace("\u00ad", "")
        normalized = re.sub(r"([A-Za-z])-\n([A-Za-z])", r"\1\2", normalized)
        normalized = re.sub(r"[ \t]+", " ", normalized)
        normalized = "\n".join(line.strip() for line in normalized.split("\n"))
        normalized = re.sub(r"\n{3,}", "\n\n", normalized)
        return normalized.strip()


class TXTExtractor:
    def extract(self, content: bytes) -> str:
        try:
            return content.decode("utf-8-sig")
        except UnicodeDecodeError:
            return content.decode("utf-8", errors="replace")


class PDFExtractor:
    def extract(self, content: bytes) -> str:
        if not content.startswith(b"%PDF"):
            raise DocumentExtractionError("The uploaded PDF appears to be malformed.")

        try:
            reader = PdfReader(BytesIO(content), strict=False)
        except PdfReadError:
            raise DocumentExtractionError("The uploaded PDF could not be read.") from None
        except Exception:
            raise DocumentExtractionError("The uploaded PDF could not be processed.") from None

        if reader.is_encrypted:
            try:
                decrypt_result = reader.decrypt("")
            except Exception:
                raise DocumentExtractionError("Encrypted PDFs are not supported yet.") from None

            if decrypt_result == 0:
                raise DocumentExtractionError("Encrypted PDFs are not supported yet.")

        page_text: list[str] = []

        try:
            for page in reader.pages:
                extracted = page.extract_text(extraction_mode="layout") or page.extract_text() or ""
                if extracted.strip():
                    page_text.append(extracted)
        except Exception:
            raise DocumentExtractionError("Text could not be extracted from this PDF.") from None

        text = "\n\n".join(page_text)
        if not text.strip():
            raise DocumentExtractionError("No selectable text was found in this PDF. OCR is not implemented yet.")

        return text


class DOCXExtractor:
    def extract(self, content: bytes) -> str:
        if not content.startswith(b"PK"):
            raise DocumentExtractionError("The uploaded DOCX appears to be malformed.")

        try:
            document = Document(BytesIO(content))
        except Exception:
            raise DocumentExtractionError("The uploaded DOCX could not be read.") from None

        parts: list[str] = []

        for block in document.iter_inner_content():
            if isinstance(block, Paragraph):
                text = block.text.strip()
                if text:
                    parts.append(text)
            elif isinstance(block, Table):
                table_text = self._extract_table(block)
                if table_text:
                    parts.append(table_text)

        text = "\n\n".join(parts)
        if not text.strip():
            raise DocumentExtractionError("No readable text was found in this DOCX.")

        return text

    def _extract_table(self, table: Table) -> str:
        rows: list[str] = []
        for row in table.rows:
            cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if cells:
                rows.append(" | ".join(cells))
        return "\n".join(rows)


class DocumentProcessor:
    def __init__(self) -> None:
        self.normalizer = TextNormalizer()
        self.extractors = {
            "txt": TXTExtractor(),
            "pdf": PDFExtractor(),
            "docx": DOCXExtractor(),
        }

    def extract_text(self, *, file_type: DocumentFileType, content: bytes) -> ExtractionResult:
        extractor = self.extractors.get(file_type)
        if not extractor:
            raise DocumentExtractionError("Unsupported document type.")

        raw_text = extractor.extract(content)
        normalized_text = self.normalizer.normalize(raw_text)

        if not normalized_text:
            raise DocumentExtractionError("No readable text was found in this document.")

        return ExtractionResult(extracted_text=normalized_text)
