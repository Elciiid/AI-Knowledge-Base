from app.schemas.document import DocumentSummary


def list_documents() -> list[DocumentSummary]:
    """Placeholder service for future backend-owned document workflows.

    The current MVP writes documents through Supabase client-side RLS. When Jarvis
    moves extraction to workers, this service should validate membership before
    returning or mutating company-owned document records.
    """
    return [
        DocumentSummary(id="placeholder-company-handbook", title="Company handbook", status="uploaded", file_type="txt"),
        DocumentSummary(id="placeholder-sales-playbook", title="Sales playbook", status="uploaded", file_type="pdf"),
    ]
