"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { WorkspaceContext } from "@/lib/workspace/context";

const WorkspaceContextValue = createContext<WorkspaceContext | null>(null);

export function WorkspaceProvider({
  workspace,
  children,
}: {
  workspace: WorkspaceContext;
  children: ReactNode;
}) {
  return <WorkspaceContextValue.Provider value={workspace}>{children}</WorkspaceContextValue.Provider>;
}

export function useWorkspace() {
  const workspace = useContext(WorkspaceContextValue);

  if (!workspace) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider.");
  }

  return workspace;
}
