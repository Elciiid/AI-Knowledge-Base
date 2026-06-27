import Link from "next/link";
import { Bot, Briefcase, FileText, PenLine } from "lucide-react";

const GC = "rounded-2xl border border-white/[0.08] bg-white/[0.06] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]";

const stats = [
  { label: "Knowledge", value: "Live" },
  { label: "Tools",     value: "4 ready" },
  { label: "Workspace", value: "Protected" },
  { label: "Security",  value: "RLS active" },
];

const pipeline = ["Upload", "Extract", "Chunk", "Embed", "Retrieve", "Answer"];

const ArrowRight = () => (
  <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3 transition-transform group-hover:translate-x-0.5" stroke="currentColor" strokeWidth={2}>
    <path d="M4 8h8m0 0-3-3m3 3-3 3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function DashboardPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">

      {/* ── Hero strip ── */}
      <div className={`${GC} flex flex-wrap items-center gap-6 px-6 py-4`}>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">AI Operations Cockpit</p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-[-0.02em] text-[#EEEEF2]">Dashboard</h1>
        </div>

        {/* Inline stats */}
        <div className="hidden items-center divide-x divide-white/[0.06] xl:flex">
          {stats.map((s) => (
            <div key={s.label} className="px-5 first:pl-0 last:pr-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#8886A8]/55">{s.label}</p>
              <p className="mt-0.5 text-sm font-semibold text-[#EEEEF2]">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-1.5">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          <span className="text-[11px] font-medium text-emerald-400">Pipeline live</span>
        </div>
      </div>

      {/* ── Bento — fills remaining height ── */}
      <div
        className="grid min-h-0 flex-1 gap-3"
        style={{
          gridTemplateAreas: '"ask ask docs docs" "ask ask cap  tools"',
          gridTemplateColumns: "repeat(4, 1fr)",
          gridTemplateRows: "1fr 1fr",
        }}
      >

        {/* ── Ask Jarvis — signature card ── */}
        <Link
          href="/assistant"
          className={`group relative overflow-hidden ${GC} flex flex-col justify-between p-8 transition-all hover:border-[#5E6AD2]/30 hover:bg-white/[0.08]`}
          style={{ gridArea: "ask" }}
        >
          {/* Atmospheric orbs */}
          <div className="pointer-events-none absolute -bottom-20 -right-20 h-[320px] w-[320px] rounded-full bg-[#5E6AD2] opacity-[0.09] blur-[80px]" />
          <div className="pointer-events-none absolute -left-10 -top-10 h-[180px] w-[180px] rounded-full bg-[#9B8EF0] opacity-[0.06] blur-[60px]" />

          {/* Top content */}
          <div className="relative">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#5E6AD2]/30 bg-[#5E6AD2]/12 text-[#5E6AD2]">
              <Bot size={20} />
            </div>
            <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]/70">Ask Jarvis</p>
            <h2 className="mt-2 max-w-[280px] text-[1.85rem] font-semibold leading-[1.1] tracking-[-0.025em] text-[#EEEEF2]">
              Cited answers from your knowledge base.
            </h2>
            <p className="mt-3 max-w-[260px] text-[13px] leading-[1.7] text-[#8886A8]">
              Ask anything — Jarvis retrieves context from your documents and grounds every response with source citations.
            </p>
          </div>

          {/* Decorative ghost prompt */}
          <div className="relative">
            <div className="rounded-xl border border-white/[0.06] bg-black/[0.20] px-4 py-3.5">
              <p className="text-[13px] italic text-[#8886A8]/35 select-none">
                "What does our onboarding policy say about remote employees?"
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-[13px] font-semibold text-[#5E6AD2] transition-all duration-150 group-hover:gap-2.5">
              Ask a question
              <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" stroke="currentColor" strokeWidth={2}>
                <path d="M4 8h8m0 0-3-3m3 3-3 3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </Link>

        {/* ── Documents ── */}
        <Link
          href="/documents"
          className={`group relative overflow-hidden ${GC} flex flex-col justify-between p-6 transition-all hover:border-white/[0.13] hover:bg-white/[0.08]`}
          style={{ gridArea: "docs" }}
        >
          <div
            className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: "radial-gradient(circle, rgba(94,106,210,0.10), transparent 65%)" }}
          />
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#5E6AD2]/25 bg-[#5E6AD2]/10 text-[#5E6AD2]">
            <FileText size={17} />
          </div>
          <div>
            <p className="font-semibold text-[#EEEEF2]">Documents</p>
            <p className="mt-1.5 text-[13px] leading-[1.65] text-[#8886A8]">
              Upload PDFs, Word docs, and text files. Jarvis extracts, chunks, and indexes everything automatically.
            </p>
            <div className="mt-3 flex items-center gap-1 text-[12px] font-semibold text-[#5E6AD2]">
              Manage files <ArrowRight />
            </div>
          </div>
        </Link>

        {/* ── Capture ── */}
        <Link
          href="/capture"
          className={`group relative overflow-hidden ${GC} flex flex-col justify-between p-6 transition-all hover:border-white/[0.13] hover:bg-white/[0.08]`}
          style={{ gridArea: "cap" }}
        >
          <div
            className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: "radial-gradient(circle, rgba(155,142,240,0.10), transparent 65%)" }}
          />
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#9B8EF0]/25 bg-[#9B8EF0]/10 text-[#9B8EF0]">
            <PenLine size={17} />
          </div>
          <div>
            <p className="font-semibold text-[#EEEEF2]">Capture</p>
            <p className="mt-1 text-[12px] leading-[1.65] text-[#8886A8]">Turn tribal knowledge into searchable documents.</p>
            <div className="mt-2 flex items-center gap-1 text-[12px] font-semibold text-[#9B8EF0]">
              Capture knowledge <ArrowRight />
            </div>
          </div>
        </Link>

        {/* ── Business Tools ── */}
        <Link
          href="/business-tools"
          className={`group relative overflow-hidden ${GC} flex flex-col justify-between p-6 transition-all hover:border-white/[0.13] hover:bg-white/[0.08]`}
          style={{ gridArea: "tools" }}
        >
          <div
            className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: "radial-gradient(circle, rgba(94,106,210,0.10), transparent 65%)" }}
          />
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#5E6AD2]/25 bg-[#5E6AD2]/10 text-[#5E6AD2]">
            <Briefcase size={17} />
          </div>
          <div>
            <p className="font-semibold text-[#EEEEF2]">Business Tools</p>
            <p className="mt-1 text-[12px] leading-[1.65] text-[#8886A8]">Generate SOPs, policies, and proposals from your docs.</p>
            <div className="mt-2 flex items-center gap-1 text-[12px] font-semibold text-[#5E6AD2]">
              Open tools <ArrowRight />
            </div>
          </div>
        </Link>

      </div>

      {/* ── Pipeline strip ── */}
      <div className={`${GC} flex items-center gap-3 px-6 py-3.5`}>
        <p className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8886A8]/40">Pipeline</p>
        <div className="mx-2 h-3 w-px bg-white/[0.08]" />
        <div className="flex flex-1 items-center">
          {pipeline.map((step, i) => (
            <div key={step} className="flex flex-1 items-center">
              <div className="flex shrink-0 items-center gap-2">
                <div className="flex h-5 w-5 items-center justify-center rounded-full border border-[#5E6AD2]/22 bg-[#5E6AD2]/08">
                  <div className="h-1 w-1 rounded-full bg-[#5E6AD2]/60" />
                </div>
                <span className="text-[11px] font-medium text-[#8886A8]">{step}</span>
              </div>
              {i < pipeline.length - 1 && (
                <div className="mx-2 h-px flex-1 bg-gradient-to-r from-[#5E6AD2]/25 to-transparent" />
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
