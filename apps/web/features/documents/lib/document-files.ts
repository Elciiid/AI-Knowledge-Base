import type { Database } from "@/lib/supabase/types";

export const DOCUMENT_BUCKET = "company-documents";
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

export type DocumentFileType = Database["public"]["Tables"]["documents"]["Row"]["file_type"];

const allowedTypes: Record<DocumentFileType, string[]> = {
  pdf: ["application/pdf"],
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  txt: ["text/plain", ""],
};

export function getDocumentFileType(file: File): DocumentFileType | null {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "pdf" || extension === "docx" || extension === "txt") {
    return extension;
  }

  return null;
}

export function validateDocumentFile(file: File): { ok: true; fileType: DocumentFileType } | { ok: false; message: string } {
  const fileType = getDocumentFileType(file);

  if (!fileType) {
    return { ok: false, message: "Upload a PDF, DOCX, or TXT file." };
  }

  if (!allowedTypes[fileType].includes(file.type)) {
    return { ok: false, message: "The selected file type does not match the file extension." };
  }

  if (file.size > MAX_DOCUMENT_BYTES) {
    return { ok: false, message: "Documents must be 10MB or smaller." };
  }

  return { ok: true, fileType };
}

export function sanitizeFileName(fileName: string) {
  const safeName = fileName
    .trim()
    .replace(/[/\\?%*:|"<>]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);

  return safeName || "document";
}

export function getTitleFromFileName(fileName: string) {
  return fileName.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ").trim() || "Untitled document";
}

export function formatFileSize(bytes: number | null) {
  if (bytes === null) {
    return "Unknown";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getStorageContentType(fileType: DocumentFileType) {
  if (fileType === "pdf") {
    return "application/pdf";
  }

  if (fileType === "docx") {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }

  return "text/plain";
}
