import { ArrowRight, BookOpen, ClipboardList, FileCheck, ScrollText } from "lucide-react";

const GC = "rounded-2xl border border-white/[0.08] bg-white/[0.06] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]";

const tools = [
  { icon: ClipboardList, title: "SOP Generator",       description: "Turn internal procedures and policies into structured operational playbooks your team can follow.", tag: "Operations", accent: "#5E6AD2" },
  { icon: BookOpen,      title: "Checklist Generator", description: "Convert complex work sequences into repeatable, accountable checklists that scale across teams.",    tag: "Process",    accent: "#9B8EF0" },
  { icon: FileCheck,     title: "Policy Summarizer",   description: "Make dense internal regulations readable. Distil policy docs into clear summaries your people will actually read.", tag: "Compliance", accent: "#5E6AD2" },
  { icon: ScrollText,    title: "Proposal Generator",  description: "Prepare company-aware commercial drafts grounded in approved knowledge — not hallucinated generics.", tag: "Commercial",  accent: "#9B8EF0" },
];

export default function BusinessToolsPage() {
  return (
    <div className="space-y-5">

      {/* ── Page title ── */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">Outputs</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#EEEEF2]">Business Tools</h1>
        <p className="mt-2 max-w-md text-sm leading-[1.7] text-[#8886A8]">
          Operational documents grounded in your knowledge base — cited, company-scoped, and workspace-isolated.
        </p>
      </div>

      {/* ── Tool grid ── */}
      <div className="grid gap-3 md:grid-cols-2">
        {tools.map(({ icon: Icon, title, description, tag, accent }) => (
          <div key={title} className={`group relative flex flex-col overflow-hidden ${GC} p-6 transition-all hover:border-white/[0.13] hover:bg-white/[0.08]`}>
            <div
              className="pointer-events-none absolute right-0 top-0 h-48 w-48 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{ background: `radial-gradient(circle, ${accent}13, transparent 65%)` }}
            />
            <div className="relative flex items-start justify-between">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.09)]"
                style={{ borderColor: `${accent}30`, backgroundColor: `${accent}10`, color: accent }}
              >
                <Icon size={18} />
              </div>
              <span
                className="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                style={{ borderColor: `${accent}22`, backgroundColor: `${accent}09`, color: accent }}
              >
                {tag}
              </span>
            </div>
            <div className="relative mt-4">
              <h2 className="font-semibold tracking-[-0.01em] text-[#EEEEF2]">{title}</h2>
              <p className="mt-1.5 text-[13px] leading-[1.7] text-[#8886A8]">{description}</p>
            </div>
            <div className="relative mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
              <span className="text-[11px] font-medium text-[#8886A8]/35">Coming soon</span>
              <div className="flex items-center gap-1 text-[12px] font-medium text-[#8886A8]/25 transition-colors group-hover:text-[#5E6AD2]">
                Configure <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Info strip ── */}
      <div className="rounded-xl border border-white/[0.05] bg-white/[0.02] px-5 py-4 backdrop-blur">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8886A8]/50">How it works</p>
        <p className="mt-2 max-w-2xl text-[13px] leading-[1.75] text-[#8886A8]">
          Business tools draw from your processed knowledge base. Upload and process documents first, then generate grounded outputs. Workspace isolation is enforced at the database layer.
        </p>
      </div>

    </div>
  );
}
