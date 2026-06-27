# Document Processing

Jarvis now has a backend document processing pipeline in FastAPI.

## Goal

The browser uploads files and triggers processing, but document intelligence work belongs on the backend.

This prepares Jarvis for:

```text
Document Uploaded
-> Backend Processing
-> Chunking
-> Embeddings
-> pgvector
-> Semantic Search
-> RAG
```

Chunking, embeddings, vector search, and AI chat are intentionally not implemented yet.

## Processing Endpoint

```text
POST /api/v1/documents/{document_id}/process
```

The frontend sends the current Supabase access token in the `Authorization` header.

The backend:

1. Validates the Supabase session through Supabase Auth.
2. Loads the document record.
3. Verifies active membership for the document company.
4. Validates the document file type and storage path.
5. Downloads the private file from Supabase Storage.
6. Extracts text.
7. Updates document status and extracted text.
8. Writes safe activity-log events.

## Architecture

```text
API Route
-> Document Service
-> Supabase REST/Storage Client
-> Document Processor
-> Database Updates
```

Routes stay thin. Business rules live in `document_service.py`. File extraction lives in `document_processor.py`.

## Extraction Support

Current:

- TXT: fully supported server-side.
- PDF: supported for text-based PDFs through `pypdf`.
- DOCX: supported through `python-docx`.

OCR is not implemented. Scanned image-only PDFs are marked `failed` with a safe message.

## Extraction Architecture

`DocumentProcessor` delegates to isolated extractors:

```text
DocumentProcessor
-> TXTExtractor
-> PDFExtractor
-> DOCXExtractor
-> TextNormalizer
```

This keeps future formats easy to add, such as OCR, PowerPoint, Excel, or email.

## PDF Extraction Flow

1. Validate that the file starts with a PDF signature.
2. Read the file with `pypdf.PdfReader`.
3. Reject encrypted PDFs unless they can be opened without a password.
4. Extract text page by page using layout-aware extraction when possible.
5. Fail safely if no selectable text is found.

Limitations:

- No OCR.
- Complex tables, columns, headers, and footers may need better extraction later.
- Scanned PDFs will not produce text until an OCR pipeline is added.

## DOCX Extraction Flow

1. Validate that the file looks like a DOCX zip package.
2. Read it with `python-docx`.
3. Walk paragraphs and top-level tables in document order.
4. Preserve paragraph breaks.
5. Represent table rows with pipe-separated cells.

Limitations:

- Images are ignored.
- Deeply nested or unusual Word structures may need richer parsing later.

## Text Normalization

After extraction, all text goes through `TextNormalizer`.

It:

- normalizes line endings
- removes null/form-feed artifacts
- removes soft hyphen artifacts
- repairs simple hyphenated line breaks
- collapses excessive spaces
- preserves readable paragraph spacing

Future chunking should consume this normalized text, not raw extractor output.

## Status Lifecycle

```text
uploaded
-> processing
-> processed
```

Failure path:

```text
uploaded
-> processing
-> failed
```

Errors are saved to `documents.extraction_error` as safe user-facing messages. Internal exception details are not returned to the frontend.

The database also stores:

- `processing_started_at`
- `processed_at`

## Security Decisions

- The backend never trusts frontend `company_id`.
- The backend derives company ownership from the document row.
- The backend verifies active membership before processing.
- The backend validates storage path format: `company_id/document_id/original_filename`.
- Processing updates are backend-owned through `SUPABASE_SECRET_KEY`.
- The service role key is never exposed to frontend code.
- Activity logs include only safe metadata such as `document_id`.
- Full document text is not logged.

## Future Queue Design

The direct endpoint can later enqueue a job instead of processing immediately:

```text
POST /process
-> validate auth and membership
-> create processing job
-> worker downloads file
-> worker extracts text
-> worker chunks text
-> worker creates embeddings
-> worker stores vectors
```

That future worker should reuse the same service and processor boundaries.

## Future OCR Strategy

OCR should be added as a separate extractor or worker path, not mixed into the basic PDF extractor. That keeps text-based PDFs fast while allowing scanned documents to use heavier OCR infrastructure later.
