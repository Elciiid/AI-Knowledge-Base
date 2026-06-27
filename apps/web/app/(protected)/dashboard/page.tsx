import Link from "next/link";
import { Bot, Briefcase, FileText, PenLine } from "lucide-react";

const GC = "rounded-2xl border border-white/[0.08] bg-white/[0.06] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]";

const stats = [
  { label: "Knowledge Coverage", value: "Live",       sub: "Documents feed the RAG pipeline" },
  { label: "Business Tools",     value: "4 ready",    sub: "SOPs, checklists, policies, proposals" },
  { label: "Workspace Status",   value: "Protected",  sub: "Routes guarded by workspace context" },
  { label: "Security Posture",   value: "RLS active", sub: "Company-scoped membership enforced" },
];

const quickActions = [
  { href: "/documents",      icon: FileText,  label: "Documents",      desc: "Upload and process company knowledge files",                  accent: "#5E6AD2" },
  { href: "/assistant",      icon: Bot,       label: "Ask Jarvis",     desc: "Get cited, grounded answers from your knowledge base",        accent: "#9B8EF0" },
  { href: "/capture",        icon: PenLine,   label: "Capture",        desc: "Turn tribal knowledge into searchable documents",             accent: "#5E6AD2" },
  { href: "/business-tools", icon: Briefcase, label: "Business Tools", desc: "Generate SOPs, policies and proposals from your docs",        accent: "#9B8EF0" },
];

const pipeline = ["Upload", "Extract", "Chunk", "Embed", "Retrieve", "Answer"];

export default function DashboardPage() {
  return (
    <div className="space-y-5">

      {/* ── Page title ── */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">AI Operations Cockpit</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#EEEEF2]">Dashboard</h1>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-1.5 backdrop-blur">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          <span className="text-[11px] font-medium text-emerald-400">Pipeline live</span>
        </div>
      </div>

      {/* ── Stats row ── */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={`${GC} p-5`}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8886A8]/70">{s.label}</p>
            <p className="mt-3 text-xl font-semibold tracking-[-0.02em] text-[#EEEEF2]">{s.value}</p>
            <p className="mt-1 text-[11px] leading-[1.5] text-[#8886A8]">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* ── Quick actions ── */}
      <div>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8886A8]/50">Quick access</p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map(({ href, icon: Icon, label, desc, accent }) => (
            <Link
              key={href}
              href={href}
              className={`group relative flex flex-col overflow-hidden ${GC} p-5 transition-all hover:border-white/[0.13] hover:bg-white/[0.08]`}
            >
              <div
                className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{ background: `radial-gradient(circle, ${accent}18, transparent 65%)` }}
              />
              <div
                className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]"
                style={{ borderColor: `${accent}30`, backgroundColor: `${accent}12`, color: accent }}
              >
                <Icon size={16} />
              </div>
              <p className="text-sm font-semibold text-[#EEEEF2]">{label}</p>
              <p className="mt-1.5 text-[12px] leading-[1.65] text-[#8886A8]">{desc}</p>
              <div className="mt-4 flex items-center gap-1 text-[11px] font-medium" style={{ color: accent }}>
                Open
                <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3 transition-transform group-hover:translate-x-0.5" stroke="currentColor" strokeWidth={2}>
                  <path d="M4 8h8m0 0-3-3m3 3-3 3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Pipeline ── */}
      <div className={`${GC} p-6`}>
        <p className="mb-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8886A8]/50">Knowledge Pipeline</p>
        <div className="flex flex-wrap items-center gap-y-4">
          {pipeline.map((step, i) => (
            <div key={step} className="flex items-center">
              <div className="flex flex-col items-center">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#5E6AD2]/25 bg-[#5E6AD2]/08 shadow-[0_0_12px_rgba(94,106,210,0.12),inset_0_1px_0_rgba(255,255,255,0.07)]">
                  <span className="text-[9px] font-bold text-[#5E6AD2]">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <p className="mt-2 text-[11px] font-medium text-[#EEEEF2]">{step}</p>
              </div>
              {i < pipeline.length - 1 && (
                <div className="mx-2 mb-5 h-px w-6 bg-gradient-to-r from-[#5E6AD2]/35 to-[#5E6AD2]/08 sm:w-10" />
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
