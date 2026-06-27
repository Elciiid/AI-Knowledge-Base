import type { ReactNode } from "react";

import { AppNavRail, AppMobileNav } from "@/components/ui/app-nav-item";
import { WorkspaceProvider } from "@/features/dashboard/components/workspace-provider";
import type { WorkspaceContext } from "@/lib/workspace/context";

type AppShellProps = {
  children: ReactNode;
  workspace: WorkspaceContext;
};

export function AppShell({ children, workspace }: AppShellProps) {
  const workspaceName = workspace.company?.name ?? "Setup needed";
  const userLabel = workspace.user.fullName || workspace.user.email || "U";
  const workspaceInitials = workspaceName.slice(0, 2).toUpperCase();
  const userInitial = userLabel.slice(0, 1).toUpperCase();

  return (
    <WorkspaceProvider workspace={workspace}>
      {/* ── Scene ── */}
      <div className="fixed inset-0 -z-10 bg-[#060612]">
        <div className="absolute -left-72 -top-48 h-[900px] w-[900px] rounded-full bg-[#5E6AD2] opacity-[0.13] blur-[180px]" />
        <div className="absolute -bottom-48 -right-48 h-[700px] w-[700px] rounded-full bg-[#9B8EF0] opacity-[0.09] blur-[160px]" />
      </div>

      {/* ── Left floating rail ── */}
      <AppNavRail workspaceInitials={workspaceInitials} userInitial={userInitial} />

      {/* ── Content ── */}
      <main className="flex min-h-screen flex-col text-[#EEEEF2] md:pl-[72px]">
        <div className="flex flex-1 flex-col px-4 pb-20 pt-10 md:px-8 lg:px-12">
          {!workspace.company ? (
            <div className="mb-6 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3.5 text-sm leading-6 text-amber-200 backdrop-blur">
              No active company workspace found. Create a workspace before adding documents.
            </div>
          ) : null}
          {children}
        </div>
      </main>

      {/* ── Mobile bottom pill ── */}
      <div className="pb-24 md:pb-0">
        <AppMobileNav />
      </div>
    </WorkspaceProvider>
  );
}
