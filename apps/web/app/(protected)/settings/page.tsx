import { Lock, Shield, Users } from "lucide-react";

const GC = "rounded-2xl border border-white/[0.08] bg-white/[0.06] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]";

const sections = [
  { icon: Users,  title: "Members & roles",    description: "Invite teammates, assign roles, and manage access. All membership is validated server-side before any data is served.", tag: "Identity" },
  { icon: Shield, title: "Security",           description: "Review active security posture — RLS policies, session management, and audit trail configuration for your workspace.", tag: "Security" },
  { icon: Lock,   title: "Workspace profile",  description: "Update your company name, billing details, and workspace-level preferences. Changes affect all members.",              tag: "Admin" },
];

export default function SettingsPage() {
  return (
    <div className="space-y-5">

      {/* ── Page title ── */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">Workspace Controls</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#EEEEF2]">Settings</h1>
      </div>

      {/* ── Settings grid ── */}
      <div className="grid gap-3 lg:grid-cols-3">
        {sections.map(({ icon: Icon, title, description, tag }) => (
          <div key={title} className={`flex flex-col ${GC} p-6`}>
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#5E6AD2]/22 bg-[#5E6AD2]/09 text-[#5E6AD2] shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]">
                <Icon size={17} />
              </div>
              <span className="rounded-full border border-white/[0.07] bg-white/[0.03] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8886A8]/60">
                {tag}
              </span>
            </div>
            <div className="mt-5 flex-1">
              <h2 className="font-semibold tracking-[-0.01em] text-[#EEEEF2]">{title}</h2>
              <p className="mt-2 text-[13px] leading-[1.7] text-[#8886A8]">{description}</p>
            </div>
            <div className="mt-5 border-t border-white/[0.06] pt-4">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8886A8]/35">
                <span className="h-1 w-1 rounded-full bg-amber-400/40" />
                Not yet active
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ── Security note ── */}
      <div className="flex items-start gap-3 rounded-xl border border-[#5E6AD2]/12 bg-[#5E6AD2]/[0.04] px-5 py-4 backdrop-blur">
        <Shield size={13} className="mt-0.5 shrink-0 text-[#5E6AD2]/70" />
        <p className="text-[13px] leading-[1.75] text-[#8886A8]">
          All administration actions are validated against active company membership on the backend. Frontend state is never trusted for access decisions. Row-level security is enforced at the database layer for every workspace.
        </p>
      </div>

    </div>
  );
}
