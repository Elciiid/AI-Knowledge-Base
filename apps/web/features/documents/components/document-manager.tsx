"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";

import { getApiBaseUrl } from "@/lib/api";
import { createClient } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/types";
import { useWorkspace } from "@/features/dashboard/components/workspace-provider";
import {
  DOCUMENT_BUCKET,
  formatFileSize,
  getStorageContentType,
  getTitleFromFileName,
  sanitizeFileName,
  validateDocumentFile,
} from "@/features/documents/lib/document-files";
import { ChevronLeft, ChevronRight, FileText, RefreshCw, Trash2, Upload, X } from "lucide-react";

type DocumentRecord = Database["public"]["Tables"]["documents"]["Row"];
type DocumentChunk = Database["public"]["Tables"]["document_chunks"]["Row"];
type DocumentStatus = DocumentRecord["status"];

const STATUS_CFG: Record<DocumentStatus, { label: string; dot: string; pill: string }> = {
  uploaded:   { label: "Uploaded",   dot: "bg-[#8886A8]",              pill: "border-white/[0.08] bg-white/[0.04] text-[#8886A8]" },
  processing: { label: "Processing", dot: "bg-[#5B8CFF] animate-pulse", pill: "border-[#5B8CFF]/30 bg-[#5B8CFF]/10 text-[#9DB8FF]" },
  processed:  { label: "Processed",  dot: "bg-emerald-400",             pill: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300" },
  failed:     { label: "Failed",     dot: "bg-red-400",                 pill: "border-red-500/25 bg-red-500/10 text-red-300" },
};

const TYPE_COLOR: Record<string, string> = { pdf: "#FF6B6B", docx: "#5B8CFF", txt: "#8886A8" };

const CHUNK_PAGE_SIZE = 5;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

function publicError() { return "Document action failed. Check your workspace access and try again."; }
function processingError() { return "Document processing could not be completed. Check your session and try again."; }

function getPreviewText(text: string | null) {
  if (!text) return "No extracted text yet.";
  return text.length > 1800 ? `${text.slice(0, 1800).trim()}...` : text;
}

// Shared glass class helpers
const glassCard = "rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]";
const glassInner = "rounded-xl border border-white/[0.06] bg-white/[0.03] backdrop-blur";
const inputCls = "w-full rounded-xl border border-white/[0.10] bg-white/[0.05] px-3.5 py-2.5 text-sm text-[#EEEEF2] placeholder:text-[#8886A8]/50 backdrop-blur outline-none transition-all focus:border-[#5E6AD2]/60 focus:ring-2 focus:ring-[#5E6AD2]/15";
const btnPrimary = "inline-flex items-center gap-2 rounded-xl border border-[#5E6AD2]/60 bg-[#5E6AD2] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_32px_rgba(94,106,210,0.35),inset_0_1px_0_rgba(255,255,255,0.15)] transition-all hover:bg-[#6D7FE8] hover:shadow-[0_8px_40px_rgba(94,106,210,0.5)] disabled:cursor-not-allowed disabled:opacity-50";
const btnSecondary = "inline-flex items-center gap-2 rounded-xl border border-white/[0.10] bg-white/[0.05] px-3.5 py-2 text-sm font-medium text-[#8886A8] backdrop-blur transition-all hover:bg-white/[0.08] hover:border-white/[0.15] hover:text-[#EEEEF2] disabled:opacity-50";
const btnDanger = "inline-flex items-center gap-2 rounded-xl border border-red-500/25 bg-red-500/[0.08] px-3.5 py-2 text-sm font-medium text-red-400 transition-all hover:border-red-500/40 hover:bg-red-500/[0.12]";

export function DocumentManager() {
  const workspace = useWorkspace();
  const companyId = workspace.company?.id ?? null;
  const supabase = useMemo(() => createClient(), []);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<DocumentRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingChunks, setIsLoadingChunks] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [processingDocumentId, setProcessingDocumentId] = useState<string | null>(null);
  const [chunks, setChunks] = useState<DocumentChunk[]>([]);
  const [chunkCount, setChunkCount] = useState(0);
  const [chunkPage, setChunkPage] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  async function loadDocuments() {
    if (!companyId) { setDocuments([]); setIsLoading(false); return; }
    setIsLoading(true);
    const { data, error } = await supabase.from("documents").select("*").eq("company_id", companyId).order("created_at", { ascending: false });
    if (error) { setMessage(publicError()); setIsLoading(false); return; }
    const nextDocuments = (data ?? []) as DocumentRecord[];
    setDocuments(nextDocuments);
    setSelectedDocument((current) => {
      if (!current) return current;
      return nextDocuments.find((d) => d.id === current.id) ?? null;
    });
    setIsLoading(false);
  }

  useEffect(() => { void loadDocuments(); }, [companyId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function loadChunks(documentId: string, page: number) {
    setIsLoadingChunks(true);
    const from = page * CHUNK_PAGE_SIZE;
    const { data, error, count } = await supabase.from("document_chunks").select("*", { count: "exact" }).eq("document_id", documentId).order("chunk_index", { ascending: true }).range(from, from + CHUNK_PAGE_SIZE - 1);
    if (error) { setChunks([]); setChunkCount(0); setIsLoadingChunks(false); return; }
    setChunks((data ?? []) as DocumentChunk[]);
    setChunkCount(count ?? 0);
    setIsLoadingChunks(false);
  }

  useEffect(() => {
    if (!selectedDocument) { setChunks([]); setChunkCount(0); return; }
    void loadChunks(selectedDocument.id, chunkPage);
  }, [selectedDocument?.id, chunkPage]); // eslint-disable-line react-hooks/exhaustive-deps

  async function logActivity(action: string, metadata: Record<string, string>) {
    if (!companyId) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("activity_logs").insert({ company_id: companyId, user_id: user.id, action, metadata });
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !companyId) return;
    const validation = validateDocumentFile(file);
    if (!validation.ok) { setMessage(validation.message); return; }
    setMessage("Creating document record...");
    setIsUploading(true);
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) { setMessage("Sign in again before uploading documents."); setIsUploading(false); return; }
    const documentId = crypto.randomUUID();
    const safeFileName = sanitizeFileName(file.name);
    const storagePath = `${companyId}/${documentId}/${safeFileName}`;
    const { error: insertError } = await supabase.from("documents").insert({ id: documentId, company_id: companyId, uploaded_by: user.id, title: getTitleFromFileName(file.name), original_file_name: file.name, file_type: validation.fileType, file_size: file.size, storage_path: storagePath, status: "uploaded" });
    if (insertError) { setMessage(publicError()); setIsUploading(false); return; }
    setMessage("Uploading file to secure storage...");
    const { error: uploadError } = await supabase.storage.from(DOCUMENT_BUCKET).upload(storagePath, file, { cacheControl: "3600", contentType: getStorageContentType(validation.fileType), upsert: false });
    if (uploadError) { await supabase.from("documents").delete().eq("id", documentId); setMessage(publicError()); setIsUploading(false); await loadDocuments(); return; }
    setMessage("Processing document on the backend...");
    const processed = await processDocument(documentId);
    if (processed.ok) { setMessage(processed.message); await logActivity("document.uploaded", { document_id: documentId, file_type: validation.fileType }); }
    else { setMessage(processed.message); }
    setIsUploading(false);
    await loadDocuments();
  }

  async function processDocument(documentId: string) {
    setProcessingDocumentId(documentId);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) { setProcessingDocumentId(null); return { ok: false, message: "Sign in again before processing documents." }; }
    try {
      const response = await fetch(`${getApiBaseUrl()}/documents/${documentId}/process`, { method: "POST", headers: { Authorization: `Bearer ${session.access_token}` } });
      const body = (await response.json().catch(() => null)) as { message?: string } | null;
      return { ok: response.ok, message: body?.message ?? (response.ok ? "Document processed." : processingError()) };
    } catch { return { ok: false, message: processingError() }; }
    finally { setProcessingDocumentId(null); }
  }

  async function handleReprocess(document: DocumentRecord) {
    setMessage("Processing document on the backend...");
    const result = await processDocument(document.id);
    setMessage(result.message);
    setChunkPage(0);
    await loadDocuments();
    await loadChunks(document.id, 0);
  }

  async function handleDelete(document: DocumentRecord) {
    setMessage("Deleting document...");
    const { error: storageError } = await supabase.storage.from(DOCUMENT_BUCKET).remove([document.storage_path]);
    if (storageError) { setMessage(publicError()); return; }
    const { error: deleteError } = await supabase.from("documents").delete().eq("id", document.id);
    if (deleteError) { setMessage(publicError()); return; }
    await logActivity("document.deleted", { document_id: document.id, file_type: document.file_type });
    setSelectedDocument(null);
    setMessage("Document deleted.");
    await loadDocuments();
  }

  if (!companyId) {
    return (
      <div className={`${glassCard} flex flex-col items-center justify-center p-16 text-center`}>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-[#8886A8]">
          <FileText size={22} />
        </div>
        <p className="mt-4 font-semibold text-[#EEEEF2]">Workspace required</p>
        <p className="mt-2 max-w-xs text-sm leading-[1.7] text-[#8886A8]">Create or recover an active company workspace before uploading documents.</p>
      </div>
    );
  }

  const selCfg = selectedDocument ? STATUS_CFG[selectedDocument.status] : null;

  return (
    <div className="space-y-4">

      {/* ── Upload hero ── */}
      <div className={`relative overflow-hidden ${glassCard} p-7`}>
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#5E6AD2] opacity-[0.07] blur-[70px]" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">Document Intelligence</p>
            <h1 className="mt-2 text-[1.9rem] font-semibold leading-tight tracking-[-0.025em] text-[#EEEEF2]">Company knowledge</h1>
            <p className="mt-1.5 text-sm leading-[1.75] text-[#8886A8]">PDF · DOCX · TXT · up to 10 MB · auto-extracted and embedded</p>
          </div>
          <label className={`${btnPrimary} cursor-pointer`}>
            <Upload size={14} />
            {isUploading ? "Uploading…" : "Upload document"}
            <input type="file" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" className="sr-only" disabled={isUploading} onChange={handleUpload} />
          </label>
        </div>
        {message && (
          <div className="relative mt-5 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3">
            <p className="text-sm leading-[1.6] text-[#8886A8]">{message}</p>
          </div>
        )}
      </div>

      {/* ── Document grid ── */}
      <div>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8886A8]/60">
          {isLoading ? "Loading…" : `${documents.length} document${documents.length !== 1 ? "s" : ""}`}
        </p>
        {isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => <div key={n} className="h-40 animate-pulse rounded-2xl border border-white/[0.05] bg-white/[0.02]" />)}
          </div>
        ) : documents.length === 0 ? (
          <div className={`${glassCard} flex flex-col items-center justify-center p-16 text-center`}>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-[#8886A8]">
              <FileText size={22} />
            </div>
            <p className="mt-4 font-semibold text-[#EEEEF2]">No documents yet</p>
            <p className="mt-1.5 text-sm text-[#8886A8]">Upload your first document to start building knowledge.</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => {
              const cfg = STATUS_CFG[doc.status];
              const typeColor = TYPE_COLOR[doc.file_type] ?? "#8886A8";
              const isSelected = selectedDocument?.id === doc.id;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => { setSelectedDocument(doc); setChunkPage(0); }}
                  className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white/[0.03] p-5 text-left backdrop-blur-xl transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] ${
                    isSelected ? "border-[#5E6AD2]/50 bg-white/[0.05] ring-1 ring-[#5E6AD2]/25" : "border-white/[0.07] hover:border-white/[0.12] hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: typeColor, backgroundColor: `${typeColor}15`, border: `1px solid ${typeColor}25` }}>{doc.file_type}</span>
                    <span className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium ${cfg.pill}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                      {cfg.label}
                    </span>
                  </div>
                  <p className="mt-3.5 line-clamp-2 font-semibold leading-snug text-[#EEEEF2]">{doc.title}</p>
                  <p className="mt-1 truncate text-[11px] text-[#8886A8]">{doc.original_file_name}</p>
                  <div className="mt-auto flex items-center gap-3 pt-4 text-[11px] text-[#8886A8]/60">
                    <span>{formatFileSize(doc.file_size)}</span>
                    <span className="h-3 w-px bg-white/[0.08]" />
                    <span>{formatDate(doc.created_at)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Detail panel ── */}
      {selectedDocument && selCfg && (
        <div className={glassCard}>
          <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-4">
            <div className="flex items-center gap-3">
              <span className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium ${selCfg.pill}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${selCfg.dot}`} />
                {selCfg.label}
              </span>
              <h2 className="font-semibold text-[#EEEEF2]">{selectedDocument.title}</h2>
            </div>
            <button type="button" onClick={() => setSelectedDocument(null)} className="flex h-7 w-7 items-center justify-center rounded-lg text-[#8886A8] transition-all hover:bg-white/[0.06] hover:text-[#EEEEF2]">
              <X size={14} />
            </button>
          </div>

          <div className="grid gap-5 p-6 xl:grid-cols-2">
            {/* Meta + actions */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  ["File type", selectedDocument.file_type.toUpperCase()],
                  ["File size", formatFileSize(selectedDocument.file_size)],
                  ["Processing started", selectedDocument.processing_started_at ? formatDate(selectedDocument.processing_started_at) : "Not started"],
                  ["Processed at", selectedDocument.processed_at ? formatDate(selectedDocument.processed_at) : "Not finished"],
                ].map(([label, value]) => (
                  <div key={label} className={`${glassInner} p-3.5`}>
                    <p className="text-[10px] uppercase tracking-wider text-[#8886A8]/60">{label}</p>
                    <p className="mt-1.5 text-sm font-medium text-[#EEEEF2]">{value}</p>
                  </div>
                ))}
              </div>
              <div className={`${glassInner} p-3.5`}>
                <p className="text-[10px] uppercase tracking-wider text-[#8886A8]/60">Storage path</p>
                <p className="mt-1.5 break-all text-[11px] leading-[1.6] text-[#8886A8]">{selectedDocument.storage_path}</p>
              </div>
              {selectedDocument.extraction_error && (
                <div className="rounded-xl border border-red-500/25 bg-red-500/[0.08] p-3.5">
                  <p className="text-[10px] uppercase tracking-wider text-red-400/70">Extraction error</p>
                  <p className="mt-1.5 text-sm text-red-300">{selectedDocument.extraction_error}</p>
                </div>
              )}
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button type="button" disabled={processingDocumentId === selectedDocument.id} onClick={() => void handleReprocess(selectedDocument)} className={btnSecondary}>
                  <RefreshCw size={13} className={processingDocumentId === selectedDocument.id ? "animate-spin" : ""} />
                  {processingDocumentId === selectedDocument.id ? "Processing…" : "Reprocess"}
                </button>
                <button type="button" onClick={() => void handleDelete(selectedDocument)} className={btnDanger}>
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>

            {/* Text + chunks */}
            <div className="space-y-3">
              <div className={`${glassInner} p-4`}>
                <p className="text-[10px] uppercase tracking-wider text-[#8886A8]/60">Extracted text preview</p>
                <p className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap text-[12px] leading-[1.75] text-[#8886A8]">{getPreviewText(selectedDocument.extracted_text)}</p>
              </div>
              <div className={`${glassInner} p-4`}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#8886A8]/60">Knowledge chunks</p>
                    <p className="mt-1 text-sm text-[#EEEEF2]">{chunkCount} chunks embedded</p>
                  </div>
                  {chunkCount > CHUNK_PAGE_SIZE && (
                    <div className="flex items-center gap-1">
                      <button type="button" disabled={chunkPage === 0} onClick={() => setChunkPage((p) => Math.max(0, p - 1))} className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] text-[#8886A8] transition-all hover:bg-white/[0.06] disabled:opacity-40"><ChevronLeft size={13} /></button>
                      <button type="button" disabled={(chunkPage + 1) * CHUNK_PAGE_SIZE >= chunkCount} onClick={() => setChunkPage((p) => p + 1)} className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] text-[#8886A8] transition-all hover:bg-white/[0.06] disabled:opacity-40"><ChevronRight size={13} /></button>
                    </div>
                  )}
                </div>
                {isLoadingChunks ? (
                  <p className="mt-3 text-sm text-[#8886A8]">Loading chunks…</p>
                ) : chunks.length === 0 ? (
                  <p className="mt-3 text-sm text-[#8886A8]">No chunks generated yet.</p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {chunks.map((chunk) => (
                      <div key={chunk.id} className="rounded-lg border border-white/[0.06] bg-white/[0.03] p-3">
                        <div className="flex flex-wrap gap-2 text-[10px] text-[#8886A8]/60">
                          <span className="font-semibold text-[#5E6AD2]">#{chunk.chunk_index + 1}</span>
                          <span>{chunk.character_count} chars</span>
                          <span>{chunk.estimated_token_count} tokens</span>
                        </div>
                        <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-[12px] leading-[1.7] text-[#8886A8]">{chunk.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
