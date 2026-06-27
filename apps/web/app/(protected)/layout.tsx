import type { ReactNode } from "react";

import { AppShell } from "@/features/dashboard/components/app-shell";
import { getWorkspaceContext } from "@/lib/workspace/context";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const workspace = await getWorkspaceContext();

  return <AppShell workspace={workspace}>{children}</AppShell>;
}
