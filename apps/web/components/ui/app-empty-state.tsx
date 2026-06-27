import type { ReactNode } from "react";

import { AppCard } from "@/components/ui/app-card";

type AppEmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function AppEmptyState({ title, description, action }: AppEmptyStateProps) {
  return (
    <AppCard className="p-8">
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto h-12 w-12 rounded-[10px] border border-accent/30 bg-accent/10 shadow-[0_0_45px_rgba(91,140,255,0.2)]" />
        <h2 className="mt-6 text-2xl font-semibold tracking-normal text-ink">{title}</h2>
        <p className="mt-3 text-sm leading-6 text-steel">{description}</p>
        {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
      </div>
    </AppCard>
  );
}
