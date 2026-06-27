"use client";

import { FormEvent, useMemo, useState } from "react";

import { getApiBaseUrl } from "@/lib/api";
import { createClient } from "@/lib/supabase/browser";

type ContextChunk = { chunk_id: string; document_id: string; document_title: string; chunk_index: number; similarity_score: number; content: string };
type ContextSource = { document_id: string; document_title: string; chunk_indexes: number[]; max_similarity_score: number };
type ContextResponse = {
  question: string;
  retrieved_chunks: ContextChunk[];
  sources: ContextSource[];
  prompt_context: string;
  metadata: { company_id: string; requested_limit: number; retrieved_count: number; included_count: number; source_count: number; max_context_characters: number; prompt_context_characters: number; truncated: boolean };
};

function similarityPercent(score: number) { return `${Math.max(0, Math.min(100, Math.round(score * 100)))}%`; }

const glassCard = "rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]";
const glassInner = "rounded-xl border border-white/[0.06] bg-white/[0.03] backdrop-blur";
const textareaCls = "w-full rounded-xl border border-white/[0.10] bg-white/[0.05] px-3.5 py-3 text-sm text-[#EEEEF2] placeholder:text-[#8886A8]/50 backdrop-blur outline-none resize-none transition-all focus:border-[#5E6AD2]/60 focus:ring-2 focus:ring-[#5E6AD2]/15";
const inputCls = "w-full rounded-xl border border-white/[0.10] bg-white/[0.05] px-3.5 py-2.5 text-sm text-[#EEEEF2] placeholder:text-[#8886A8]/50 backdrop-blur outline-none transition-all focus:border-[#5E6AD2]/60 focus:ring-2 focus:ring-[#5E6AD2]/15";
const selectCls = "w-full h-11 rounded-xl border border-white/[0.10] bg-black/[0.4] px-3 text-sm text-[#EEEEF2] outline-none backdrop-blur transition-all focus:border-[#5E6AD2]/60 focus:ring-2 focus:ring-[#5E6AD2]/15";
const btnPrimary = "inline-flex items-center gap-2 rounded-xl border border-[#5E6AD2]/60 bg-[#5E6AD2] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_32px_rgba(94,106,210,0.35),inset_0_1px_0_rgba(255,255,255,0.15)] transition-all hover:bg-[#6D7FE8] hover:shadow-[0_8px_40px_rgba(94,106,210,0.5)] disabled:cursor-not-allowed disabled:opacity-50";

export function ContextPreview() {
  const supabase = useMemo(() => createClient(), []);
  const [question, setQuestion] = useState("");
  const [limit, setLimit] = useState(5);
  const [maxContextCharacters, setMaxContextCharacters] = useState(6000);
  const [isBuilding, setIsBuilding] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [context, setContext] = useState<ContextResponse | null>(null);

  async function handleBuildContext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedQuestion = question.trim();
    if (cleanedQuestion.length < 2) { setMessage("Enter a question before building context."); return; }
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) { setMessage("Sign in again before building context."); return; }
    setIsBuilding(true); setMessage(null);
    try {
      const response = await fetch(`${getApiBaseUrl()}/context`, { method: "POST", headers: { Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" }, body: JSON.stringify({ question: cleanedQuestion, limit, max_context_characters: maxContextCharacters }) });
      const body = (await response.json().catch(() => null)) as ContextResponse | { detail?: string } | null;
      if (!response.ok) { setContext(null); setMessage("Context building failed. Check workspace access and embedded documents."); return; }
      setContext(body as ContextResponse);
    } catch { setContext(null); setMessage("Context builder is unavailable right now."); }
    finally { setIsBuilding(false); }
  }

  return (
    <div className="space-y-4">

      {/* ── Header + form ── */}
      <div className={`relative overflow-hidden ${glassCard} p-7`}>
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#9B8EF0] opacity-[0.06] blur-[60px]" />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">RAG Context Builder</p>
          <h1 className="mt-2 text-[1.9rem] font-semibold leading-tight tracking-[-0.025em] text-[#EEEEF2]">Preview the evidence packet.</h1>
          <p className="mt-2 mb-5 text-sm leading-[1.75] text-[#8886A8]">Build structured context from company-scoped retrieval results. No AI model is called in this phase.</p>
          <form className="space-y-3" onSubmit={handleBuildContext}>
            <textarea
              className={`${textareaCls} min-h-[90px]`}
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question that future Jarvis chat should answer from company documents…"
              aria-label="Question for context builder"
            />
            <div className="grid gap-3 lg:grid-cols-[1fr_1fr_auto]">
              <label className="block">
                <span className="text-[11px] uppercase tracking-wider text-[#8886A8]/70">Result limit</span>
                <select className={`${selectCls} mt-2`} value={limit} onChange={(e) => setLimit(Number(e.target.value))}>
                  {[3, 5, 10, 15, 20].map((v) => <option key={v} value={v}>Top {v}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-wider text-[#8886A8]/70">Max context chars</span>
                <input className={`${inputCls} mt-2`} type="number" min={1000} max={20000} step={500} value={maxContextCharacters} onChange={(e) => setMaxContextCharacters(Number(e.target.value))} />
              </label>
              <div className="flex items-end">
                <button type="submit" disabled={isBuilding} className={btnPrimary}>{isBuilding ? "Building…" : "Build Context"}</button>
              </div>
            </div>
          </form>
          {message && <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-sm text-[#8886A8]">{message}</div>}
        </div>
      </div>

      {/* ── Results ── */}
      {context ? (
        <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">

          <div className="space-y-4">
            {/* Stats */}
            <div className={`${glassCard} p-6`}>
              <h2 className="text-base font-semibold text-[#EEEEF2]">Question</h2>
              <p className="mt-3 text-sm leading-[1.75] text-[#8886A8]">{context.question}</p>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {[
                  ["Included chunks", context.metadata.included_count],
                  ["Prompt chars", context.metadata.prompt_context_characters],
                  ["Retrieved", context.metadata.retrieved_count],
                  ["Sources", context.metadata.source_count],
                ].map(([label, value]) => (
                  <div key={label as string} className={`${glassInner} p-3.5`}>
                    <p className="text-[10px] uppercase tracking-wider text-[#8886A8]/60">{label}</p>
                    <p className="mt-1.5 text-xl font-semibold text-[#EEEEF2]">{value}</p>
                  </div>
                ))}
              </div>
              {context.metadata.truncated && (
                <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3 text-sm text-amber-200">Context was truncated to stay within the configured limit.</div>
              )}
            </div>

            {/* Sources */}
            <div className={`${glassCard} p-6`}>
              <h2 className="text-base font-semibold text-[#EEEEF2]">Sources</h2>
              <div className="mt-4 space-y-2.5">
                {context.sources.length === 0
                  ? <p className="text-sm text-[#8886A8]">No sources returned.</p>
                  : context.sources.map((source) => (
                    <div key={source.document_id} className={`${glassInner} p-3.5`}>
                      <p className="font-medium text-[#EEEEF2]">{source.document_title}</p>
                      <p className="mt-1 text-[11px] text-[#8886A8]">Chunks {source.chunk_indexes.map((i) => i + 1).join(", ")} · {similarityPercent(source.max_similarity_score)} best match</p>
                    </div>
                  ))
                }
              </div>
            </div>

            {/* Retrieved chunks */}
            <div className={`${glassCard} p-6`}>
              <h2 className="text-base font-semibold text-[#EEEEF2]">Retrieved chunks</h2>
              <div className="mt-4 space-y-2.5">
                {context.retrieved_chunks.map((chunk) => (
                  <div key={chunk.chunk_id} className={`${glassInner} p-3.5`}>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#8886A8]/60">
                      <span>{chunk.document_title}</span>
                      <span>Chunk #{chunk.chunk_index + 1}</span>
                      <span>{similarityPercent(chunk.similarity_score)} similar</span>
                    </div>
                    <p className="mt-2.5 line-clamp-5 whitespace-pre-wrap text-sm leading-[1.75] text-[#8886A8]">{chunk.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Formatted prompt context */}
          <div className={`${glassCard} p-6`}>
            <h2 className="text-base font-semibold text-[#EEEEF2]">Formatted prompt context</h2>
            <p className="mt-1.5 text-sm text-[#8886A8]">The bounded source packet future AI generation will consume.</p>
            <pre className="mt-4 max-h-[680px] overflow-auto whitespace-pre-wrap rounded-xl border border-white/[0.06] bg-black/[0.3] p-4 text-[12px] leading-[1.7] text-[#8886A8] backdrop-blur">
              {context.prompt_context}
            </pre>
          </div>
        </div>
      ) : (
        <div className={`${glassCard} p-7`}>
          <h2 className="text-base font-semibold text-[#EEEEF2]">No context built yet.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-[1.75] text-[#8886A8]">Use this page to inspect exactly what Jarvis would send into a future answer-generation step.</p>
        </div>
      )}
    </div>
  );
}
