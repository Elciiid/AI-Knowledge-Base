"use client";

import { FormEvent, useMemo, useState } from "react";

import { getApiBaseUrl } from "@/lib/api";
import { createClient } from "@/lib/supabase/browser";

type AssistantConfidence = "high" | "medium" | "low";
type AssistantCitation = { citation_number: number; chunk_id: string; document_id: string; document_title: string; chunk_index: number; content_preview: string };
type AssistantSource = { document_id: string; document_title: string; chunk_indexes: number[]; max_similarity_score: number; citation_index?: number };
type AssistantUsedChunk = { chunk_id: string; document_id: string; document_title: string; chunk_index: number; similarity_score: number; content_preview: string; cited?: boolean };
type AssistantResponse = { question: string; answer: string; confidence: AssistantConfidence; sources: AssistantSource[]; used_chunks: AssistantUsedChunk[]; citations?: AssistantCitation[]; model: string | null; context_truncated: boolean };

const CONFIDENCE_PILL: Record<AssistantConfidence, string> = {
  high:   "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  medium: "border-amber-500/25 bg-amber-500/10 text-amber-200",
  low:    "border-red-500/25 bg-red-500/10 text-red-200",
};

function similarityPercent(score: number) { return `${Math.max(0, Math.min(100, Math.round(score * 100)))}%`; }

const glassCard = "rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]";
const glassInner = "rounded-xl border border-white/[0.06] bg-white/[0.03] backdrop-blur";
const textareaCls = "w-full rounded-xl border border-white/[0.10] bg-white/[0.05] px-3.5 py-3 text-sm text-[#EEEEF2] placeholder:text-[#8886A8]/50 backdrop-blur outline-none resize-none transition-all focus:border-[#5E6AD2]/60 focus:ring-2 focus:ring-[#5E6AD2]/15";
const selectCls = "h-11 rounded-xl border border-white/[0.10] bg-black/[0.4] px-3 text-sm text-[#EEEEF2] outline-none backdrop-blur transition-all focus:border-[#5E6AD2]/60 focus:ring-2 focus:ring-[#5E6AD2]/15";
const btnPrimary = "inline-flex items-center gap-2 rounded-xl border border-[#5E6AD2]/60 bg-[#5E6AD2] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_32px_rgba(94,106,210,0.35),inset_0_1px_0_rgba(255,255,255,0.15)] transition-all hover:bg-[#6D7FE8] hover:shadow-[0_8px_40px_rgba(94,106,210,0.5)] disabled:cursor-not-allowed disabled:opacity-50";

function AnswerWithCitations({ answer, citations, onCitationClick }: { answer: string; citations: AssistantCitation[]; onCitationClick: (id: string) => void }) {
  const citationMap = useMemo(() => { const m = new Map<number, AssistantCitation>(); for (const c of citations) m.set(c.citation_number, c); return m; }, [citations]);
  const parts = answer.split(/(\[\d+\])/g);
  return (
    <p className="mt-4 whitespace-pre-wrap text-sm leading-[1.85] text-[#8886A8]">
      {parts.map((part, i) => {
        const match = part.match(/^\[(\d+)\]$/);
        if (match) {
          const n = parseInt(match[1]);
          const citation = citationMap.get(n);
          if (!citation) return <span key={i}>{part}</span>;
          return (
            <button key={i} type="button" onClick={() => onCitationClick(citation.chunk_id)} className="mx-0.5 inline-flex items-center align-middle" title={`${citation.document_title} — Chunk ${citation.chunk_index + 1}`}>
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#5E6AD2]/40 bg-[#5E6AD2]/20 text-[10px] font-semibold text-[#9B8EF0] transition-colors hover:bg-[#5E6AD2]/30">{n}</span>
            </button>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </p>
  );
}

export function KnowledgeAssistant() {
  const supabase = useMemo(() => createClient(), []);
  const [question, setQuestion] = useState("");
  const [limit, setLimit] = useState(5);
  const [isAsking, setIsAsking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [response, setResponse] = useState<AssistantResponse | null>(null);
  const [highlightedChunkId, setHighlightedChunkId] = useState<string | null>(null);

  function handleCitationClick(chunkId: string) {
    setHighlightedChunkId(chunkId);
    document.getElementById(`chunk-${chunkId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function handleAsk(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedQuestion = question.trim();
    if (cleanedQuestion.length < 2) { setMessage("Ask a question about your company knowledge."); return; }
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) { setMessage("Sign in again before asking Jarvis."); return; }
    setIsAsking(true); setMessage(null); setHighlightedChunkId(null);
    try {
      const apiResponse = await fetch(`${getApiBaseUrl()}/assistant`, { method: "POST", headers: { Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" }, body: JSON.stringify({ question: cleanedQuestion, limit }) });
      const body = (await apiResponse.json().catch(() => null)) as AssistantResponse | { detail?: string } | null;
      if (!apiResponse.ok) { setResponse(null); setMessage("Jarvis could not answer from company knowledge right now."); return; }
      setResponse(body as AssistantResponse);
    } catch { setResponse(null); setMessage("Jarvis is unavailable right now."); }
    finally { setIsAsking(false); }
  }

  return (
    <div className="space-y-4">

      {/* ── Header + ask form ── */}
      <div className={`relative overflow-hidden ${glassCard} p-7`}>
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#9B8EF0] opacity-[0.07] blur-[60px]" />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">Company Knowledge Assistant</p>
          <h1 className="mt-2 text-[1.9rem] font-semibold leading-tight tracking-[-0.025em] text-[#EEEEF2]">Answers grounded in your knowledge.</h1>
          <p className="mt-2 mb-5 text-sm leading-[1.75] text-[#8886A8]">Jarvis retrieves company documents to answer. If available information doesn't support an answer, Jarvis will say so.</p>
          <form className="space-y-3" onSubmit={handleAsk}>
            <textarea
              className={`${textareaCls} min-h-[100px]`}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask Jarvis a question about your company knowledge…"
              aria-label="Question for Jarvis"
              rows={4}
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex items-center gap-2.5 text-[11px] uppercase tracking-wider text-[#8886A8]/70">
                Evidence limit
                <select className={selectCls} value={limit} onChange={(e) => setLimit(Number(e.target.value))}>
                  {[3, 5, 10, 15, 20].map((v) => <option key={v} value={v}>Top {v}</option>)}
                </select>
              </label>
              <button type="submit" disabled={isAsking} className={btnPrimary}>
                {isAsking ? "Asking…" : "Ask Jarvis"}
              </button>
            </div>
          </form>
          {message && <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-sm text-[#8886A8]">{message}</div>}
        </div>
      </div>

      {/* ── Response ── */}
      {response ? (
        <div className="grid gap-4 xl:grid-cols-[1fr_0.85fr]">

          {/* Answer */}
          <div className={`${glassCard} p-6`}>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-lg font-semibold text-[#EEEEF2]">Answer</h2>
              <span className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${CONFIDENCE_PILL[response.confidence]}`}>{response.confidence} confidence</span>
              {response.citations && response.citations.length > 0 && (
                <span className="rounded-full border border-[#5E6AD2]/30 bg-[#5E6AD2]/10 px-2.5 py-1 text-[10px] font-medium text-[#9B8EF0]">
                  {response.citations.length} {response.citations.length === 1 ? "citation" : "citations"}
                </span>
              )}
            </div>
            {response.citations && response.citations.length > 0
              ? <AnswerWithCitations answer={response.answer} citations={response.citations} onCitationClick={handleCitationClick} />
              : <p className="mt-4 whitespace-pre-wrap text-sm leading-[1.85] text-[#8886A8]">{response.answer}</p>
            }
            {response.context_truncated && (
              <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3 text-sm text-amber-200">Some retrieved context was truncated before generation.</div>
            )}
          </div>

          {/* Sources */}
          <div className={`${glassCard} p-6`}>
            <h2 className="text-base font-semibold text-[#EEEEF2]">Source documents</h2>
            <div className="mt-4 space-y-2.5">
              {response.sources.length === 0
                ? <p className="text-sm text-[#8886A8]">No supporting sources were available.</p>
                : response.sources.map((source) => (
                  <div key={source.document_id} className={`${glassInner} p-3.5`}>
                    <div className="flex items-start gap-2">
                      {source.citation_index != null && (
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#5E6AD2]/40 bg-[#5E6AD2]/20 text-[10px] font-semibold text-[#9B8EF0]">{source.citation_index}</span>
                      )}
                      <p className="font-medium text-[#EEEEF2]">{source.document_title}</p>
                    </div>
                    <p className="mt-1 text-[11px] text-[#8886A8]">Chunks {source.chunk_indexes.map((i) => i + 1).join(", ")} · {similarityPercent(source.max_similarity_score)} best match</p>
                  </div>
                ))
              }
            </div>
          </div>

          {/* Evidence chunks */}
          <div className={`${glassCard} p-6 xl:col-span-2`}>
            <h2 className="text-base font-semibold text-[#EEEEF2]">Supporting evidence</h2>
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              {response.used_chunks.map((chunk) => {
                const isHighlighted = highlightedChunkId === chunk.chunk_id;
                return (
                  <div
                    key={chunk.chunk_id}
                    id={`chunk-${chunk.chunk_id}`}
                    className={`rounded-xl border p-4 transition-all duration-300 backdrop-blur ${
                      isHighlighted ? "border-[#5E6AD2]/50 bg-[#5E6AD2]/10 ring-1 ring-[#5E6AD2]/25"
                      : chunk.cited ? "border-[#5E6AD2]/20 bg-white/[0.04]"
                      : "border-white/[0.06] bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-[#8886A8]/60">
                      {chunk.cited && <span className="rounded-full border border-[#5E6AD2]/30 bg-[#5E6AD2]/10 px-2 py-0.5 text-[#9B8EF0]">cited</span>}
                      <span>{chunk.document_title}</span>
                      <span>Chunk #{chunk.chunk_index + 1}</span>
                      <span>{similarityPercent(chunk.similarity_score)} similar</span>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-[1.75] text-[#8886A8]">{chunk.content_preview}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className={`${glassCard} p-7`}>
          <h2 className="text-base font-semibold text-[#EEEEF2]">Ask one grounded question.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-[1.75] text-[#8886A8]">Jarvis retrieves company knowledge, generates a single answer, and shows the supporting source chunks.</p>
        </div>
      )}
    </div>
  );
}
