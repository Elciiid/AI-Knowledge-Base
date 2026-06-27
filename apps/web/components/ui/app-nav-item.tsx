"use client";

import {
  Bot,
  Briefcase,
  FileText,
  HelpCircle,
  Layers,
  LayoutDashboard,
  LogOut,
  PenLine,
  Search,
  Settings,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/features/auth/lib/auth";

const navItems = [
  { href: "/dashboard",      label: "Dashboard",     Icon: LayoutDashboard },
  { href: "/documents",      label: "Documents",     Icon: FileText },
  { href: "/capture",        label: "Capture",       Icon: PenLine },
  { href: "/knowledge",      label: "Knowledge",     Icon: Search },
  { href: "/context",        label: "Context",       Icon: Layers },
  { href: "/assistant",      label: "Assistant",     Icon: Bot },
  { href: "/business-tools", label: "Business Tools",Icon: Briefcase },
  { href: "/settings",       label: "Settings",      Icon: Settings },
];

const guideSteps = [
  {
    icon: FileText,
    title: "Upload documents",
    href: "/documents",
    body: "Go to Documents and upload your company files — PDFs, Word docs, or plain text. Jarvis extracts, chunks, and embeds each one into your private knowledge base.",
  },
  {
    icon: PenLine,
    title: "Capture tribal knowledge",
    href: "/capture",
    body: "Use Capture to write down internal procedures and know-how that never made it into a document. These entries are searchable just like uploaded files.",
  },
  {
    icon: Search,
    title: "Search your knowledge base",
    href: "/knowledge",
    body: "The Knowledge page lets you search across everything you've uploaded or captured. Results are retrieved by semantic similarity, not keyword matching.",
  },
  {
    icon: Layers,
    title: "Build a context window",
    href: "/context",
    body: "Context lets you pin specific knowledge entries as live context for the assistant. Useful when you want Jarvis to focus on a particular set of documents.",
  },
  {
    icon: Bot,
    title: "Ask Jarvis questions",
    href: "/assistant",
    body: "The Assistant answers questions using your knowledge base as its source. Every answer includes citations so you can trace it back to the original document.",
  },
  {
    icon: Briefcase,
    title: "Generate business outputs",
    href: "/business-tools",
    body: "Business Tools turn your knowledge into structured outputs — SOPs, checklists, policy summaries, and proposals — grounded in what your company actually does.",
  },
];

/* ── Guide modal ── */
function GuideModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-[#060612]/80 backdrop-blur-sm" />

      {/* Panel */}
      <div
        className="relative w-full max-w-xl max-h-[80vh] overflow-y-auto rounded-2xl border border-white/[0.10] bg-[#0A0A18]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_24px_80px_rgba(0,0,0,0.6)] backdrop-blur-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.07] bg-[#0A0A18]/80 px-6 py-4 backdrop-blur">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">Getting started</p>
            <h2 className="mt-0.5 text-base font-semibold text-[#EEEEF2]">How to use Jarvis</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#8886A8]/50 transition-all hover:bg-white/[0.07] hover:text-[#EEEEF2]"
          >
            <X size={14} />
          </button>
        </div>

        {/* Steps */}
        <div className="px-6 py-5 space-y-2">
          {guideSteps.map(({ icon: Icon, title, href, body }, i) => (
            <div key={title} className="flex gap-4 rounded-xl border border-white/[0.06] bg-white/[0.03] p-4 transition-all hover:border-white/[0.10] hover:bg-white/[0.05]">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#5E6AD2]/22 bg-[#5E6AD2]/10 text-[#5E6AD2]">
                <Icon size={14} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-[#5E6AD2]/60">{String(i + 1).padStart(2, "0")}</span>
                  <Link href={href} onClick={onClose} className="text-sm font-semibold text-[#EEEEF2] hover:text-[#9B8EF0] transition-colors">
                    {title}
                  </Link>
                </div>
                <p className="mt-1.5 text-[12px] leading-[1.7] text-[#8886A8]">{body}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-white/[0.07] px-6 py-4">
          <p className="text-[11px] leading-[1.6] text-[#8886A8]/50">
            All data is scoped to your company workspace. Documents, answers, and outputs are never shared between workspaces.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Nav rail item ── */
function RailItem({ href, label, Icon }: (typeof navItems)[number]) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="group relative w-full">
      <Link
        href={href}
        prefetch
        aria-current={isActive ? "page" : undefined}
        className={`relative flex h-9 w-full items-center justify-center rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#5E6AD2]/40 ${
          isActive
            ? "bg-[#5E6AD2]/22 text-[#5E6AD2] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
            : "text-[#8886A8]/55 hover:bg-white/[0.07] hover:text-[#EEEEF2]"
        }`}
      >
        {isActive && (
          <span className="absolute left-0 top-1/2 h-4 w-[2.5px] -translate-y-1/2 rounded-full bg-[#5E6AD2] shadow-[0_0_6px_rgba(94,106,210,0.8)]" />
        )}
        <Icon size={15} strokeWidth={isActive ? 2.2 : 1.8} />
      </Link>

      {/* Tooltip — right side */}
      <div className="pointer-events-none absolute left-[calc(100%+14px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-xl border border-white/[0.10] bg-[#060612]/90 px-3 py-1.5 text-[12px] font-medium text-[#EEEEF2] opacity-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-opacity duration-150 group-hover:opacity-100">
        {label}
        <span className="absolute right-full top-1/2 -translate-y-1/2 border-[5px] border-transparent border-r-white/[0.10]" />
      </div>
    </div>
  );
}

/* ── Single left floating glass rail ── */
export function AppNavRail({
  workspaceInitials,
  userInitial,
}: {
  workspaceInitials: string;
  userInitial: string;
}) {
  const [signingOut, setSigningOut] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
    window.location.replace("/auth/sign-in");
  }

  return (
    <>
      <aside className="fixed left-4 top-1/2 z-40 hidden w-11 -translate-y-1/2 flex-col items-center gap-1 rounded-2xl border border-white/[0.10] bg-white/[0.05] py-3 px-1 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_4px_24px_rgba(0,0,0,0.35),0_24px_64px_rgba(0,0,0,0.2)] md:flex">

        {/* Logo */}
        <Link
          href="/"
          prefetch
          className="mb-1 flex h-8 w-8 items-center justify-center rounded-xl border border-[#5E6AD2]/30 bg-[#5E6AD2]/12 text-[10px] font-bold text-[#5E6AD2] transition-all hover:bg-[#5E6AD2]/20"
        >
          J
        </Link>

        <div className="w-5 border-t border-white/[0.08]" />

        {/* Nav */}
        <nav className="flex w-full flex-col items-center gap-0.5 px-0.5">
          {navItems.map((item) => (
            <RailItem key={item.href} {...item} />
          ))}
        </nav>

        <div className="w-5 border-t border-white/[0.08]" />

        {/* Guide button */}
        <div className="group relative flex justify-center">
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#8886A8]/40 transition-all hover:bg-[#5E6AD2]/12 hover:text-[#5E6AD2]"
          >
            <HelpCircle size={13} />
          </button>
          <div className="pointer-events-none absolute left-[calc(100%+14px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-xl border border-white/[0.10] bg-[#060612]/90 px-3 py-1.5 text-[12px] font-medium text-[#EEEEF2] opacity-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-opacity group-hover:opacity-100">
            Guide
          </div>
        </div>

        {/* Workspace initials */}
        <div className="group relative flex justify-center">
          <div className="flex h-7 w-7 cursor-default items-center justify-center rounded-lg border border-[#5E6AD2]/20 bg-[#5E6AD2]/10 text-[9px] font-bold tracking-wide text-[#9B8EF0]">
            {workspaceInitials}
          </div>
          <div className="pointer-events-none absolute left-[calc(100%+14px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-xl border border-white/[0.10] bg-[#060612]/90 px-3 py-1.5 text-[12px] font-medium text-[#EEEEF2] opacity-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-opacity group-hover:opacity-100">
            Workspace
          </div>
        </div>

        {/* Sign out */}
        <div className="group relative flex justify-center">
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#8886A8]/40 transition-all hover:bg-red-500/[0.10] hover:text-red-400 disabled:opacity-40"
          >
            <LogOut size={12} />
          </button>
          <div className="pointer-events-none absolute left-[calc(100%+14px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-xl border border-white/[0.10] bg-[#060612]/90 px-3 py-1.5 text-[12px] font-medium text-[#EEEEF2] opacity-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-opacity group-hover:opacity-100">
            {signingOut ? "Signing out…" : "Sign out"}
          </div>
        </div>

        {/* User avatar */}
        <div className="flex h-7 w-7 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] text-[9px] font-semibold text-[#8886A8]">
          {userInitial}
        </div>
      </aside>

      {guideOpen && <GuideModal onClose={() => setGuideOpen(false)} />}
    </>
  );
}

/* ── Mobile bottom pill ── */
export function AppMobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-2xl border border-white/[0.10] bg-white/[0.05] px-2.5 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:hidden">
      {navItems.map(({ href, label, Icon }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            prefetch
            aria-label={label}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all ${
              isActive
                ? "bg-[#5E6AD2]/22 text-[#5E6AD2] shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]"
                : "text-[#8886A8]/55 hover:bg-white/[0.07] hover:text-[#EEEEF2]"
            }`}
          >
            <Icon size={15} strokeWidth={isActive ? 2.2 : 1.8} />
          </Link>
        );
      })}
    </nav>
  );
}

/* Legacy compatibility */
export function AppIconRail({ workspaceInitials, userInitial }: { workspaceInitials: string; userInitial: string }) {
  return <AppNavRail workspaceInitials={workspaceInitials} userInitial={userInitial} />;
}
export function AppNavPill() { return null; }
export function AppUserPill() { return null; }
export function AppSidebarNav() { return null; }
export function AppNavItem({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const isActive = pathname === href;
  return (
    <Link href={href} prefetch className={`block px-3 py-1.5 text-sm ${isActive ? "text-[#EEEEF2]" : "text-[#8886A8]"}`}>
      {label}
    </Link>
  );
}
