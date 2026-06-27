"use client";

import { FormEvent, useMemo, useState } from "react";

import { getApiBaseUrl } from "@/lib/api";
import { createClient } from "@/lib/supabase/browser";

type SearchResult = { chunk_id: string; document_id: string; document_title: string; chunk_index: number; similarity_score: number; content: string; metadata: Record<string, unknown> };
type SearchResponse = { query: string; company_id: string; results: SearchResult[] };

function getPreview(content: string) { return content.length > 520 ? `${content.slice(0, 520).trim()}...` : content; }
function similarityPercent(score: number) { return `${Math.max(0, Math.min(100, Math.round(score * 100)))}%`; }

function highlightTerms(content: string, query: string) {
  const terms = query.toLowerCase().split(/\s+/).map((t) => t.replace(/[^a-z0-9]/g, "")).filter((t) => t.length > 2);
  if (terms.length === 0) return content;
  return content.split(/(\s+)/).map((token, i) => {
    const norm = token.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!terms.includes(norm)) return token;
    return <mark key={`${token}-${i}`} className="rounded bg-[#5E6AD2]/20 px-0.5 text-[#C5CAFF]">{token}</mark>;
  });
}

const glassCard = "rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]";
const inputCls = "w-full rounded-xl border border-white/[0.10] bg-white/[0.05] px-3.5 py-2.5 text-sm text-[#EEEEF2] placeholder:text-[#8886A8]/50 backdrop-blur outline-none transition-all focus:border-[#5E6AD2]/60 focus:ring-2 focus:ring-[#5E6AD2]/15";
const selectCls = "h-11 rounded-xl border border-white/[0.10] bg-black/[0.4] px-3 text-sm text-[#EEEEF2] outline-none backdrop-blur transition-all focus:border-[#5E6AD2]/60 focus:ring-2 focus:ring-[#5E6AD2]/15";
const btnPrimary = "inline-flex items-center gap-2 rounded-xl border border-[#5E6AD2]/60 bg-[#5E6AD2] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_32px_rgba(94,106,210,0.35),inset_0_1px_0_rgba(255,255,255,0.15)] transition-all hover:bg-[#6D7FE8] hover:shadow-[0_8px_40px_rgba(94,106,210,0.5)] disabled:cursor-not-allowed disabled:opacity-50";

export function KnowledgeSearch() {
  const supabase = useMemo(() => createClient(), []);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(5);
  const [isSearching, setIsSearching] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [searchResponse, setSearchResponse] = useState<SearchResponse | null>(null);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedQuery = query.trim();
    if (cleanedQuery.length < 2) { setMessage("Enter at least two characters to search company knowledge."); return; }
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) { setMessage("Sign in again before searching knowledge."); return; }
    setIsSearching(true); setMessage(null);
    try {
      const response = await fetch(`${getApiBaseUrl()}/search`, { method: "POST", headers: { Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" }, body: JSON.stringify({ query: cleanedQuery, limit }) });
      const body = (await response.json().catch(() => null)) as SearchResponse | { detail?: string } | null;
      if (!response.ok) { setSearchResponse(null); setMessage("Knowledge search failed. Check your workspace and try again."); return; }
      setSearchResponse(body as SearchResponse);
    } catch { setSearchResponse(null); setMessage("Knowledge search is unavailable right now."); }
    finally { setIsSearching(false); }
  }

  const results = searchResponse?.results ?? [];

  return (
    <div className="space-y-4">

      {/* ── Header + search form ── */}
      <div className={`relative overflow-hidden ${glassCard} p-7`}>
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#5E6AD2] opacity-[0.07] blur-[60px]" />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">Knowledge Workspace</p>
          <h1 className="mt-2 text-[1.9rem] font-semibold leading-tight tracking-[-0.025em] text-[#EEEEF2]">Search by meaning.</h1>
          <p className="mt-2 mb-5 text-sm leading-[1.75] text-[#8886A8]">Retrieve the most relevant source chunks from uploaded and captured company knowledge.</p>
          <form className="grid gap-3 lg:grid-cols-[1fr_auto_auto]" onSubmit={handleSearch}>
            <input
              className={inputCls}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SOPs, contracts, policies, internal documentation…"
              aria-label="Search company knowledge"
            />
            <select className={selectCls} value={limit} onChange={(e) => setLimit(Number(e.target.value))} aria-label="Number of search results">
              {[3, 5, 10, 15, 20].map((v) => <option key={v} value={v}>Top {v}</option>)}
            </select>
            <button type="submit" disabled={isSearching} className={btnPrimary}>{isSearching ? "Searching…" : "Search"}</button>
          </form>
          {message && <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-sm text-[#8886A8]">{message}</div>}
        </div>
      </div>

      {/* ── Results ── */}
      <div className={glassCard}>
        <div className="border-b border-white/[0.06] px-6 py-4">
          <h2 className="text-base font-semibold text-[#EEEEF2]">Retrieved knowledge</h2>
          <p className="mt-1 text-sm text-[#8886A8]">
            {searchResponse
              ? `${results.length} chunks returned for "${searchResponse.query}".`
              : "Search returns document chunks only. No AI answer is generated in this phase."}
          </p>
        </div>

        {isSearching ? (
          <p className="p-6 text-sm text-[#8886A8]">Searching embedded company knowledge…</p>
        ) : results.length === 0 ? (
          <p className="p-6 text-sm text-[#8886A8]">
            {searchResponse ? "No relevant chunks were returned." : "Run a search to inspect retrieved source chunks."}
          </p>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {results.map((result) => (
              <article key={result.chunk_id} className="p-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <h3 className="font-semibold text-[#EEEEF2]">{result.document_title}</h3>
                    <p className="mt-1 text-[11px] text-[#8886A8]/60">Chunk #{result.chunk_index + 1} · {result.chunk_id}</p>
                  </div>
                  <span className="w-fit rounded-full border border-[#5E6AD2]/25 bg-[#5E6AD2]/10 px-2.5 py-1 text-[10px] font-medium text-[#9DB8FF]">
                    {similarityPercent(result.similarity_score)} similar
                  </span>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-[1.8] text-[#8886A8]">
                  {highlightTerms(getPreview(result.content), searchResponse?.query ?? "")}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
