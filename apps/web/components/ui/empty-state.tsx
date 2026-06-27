import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Card className="p-8">
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto h-12 w-12 rounded-md border border-line bg-elevated shadow-glow" />
        <h2 className="mt-6 text-2xl font-semibold tracking-normal">{title}</h2>
        <p className="mt-3 text-sm leading-6 text-steel">{description}</p>
        {action ? <div className="mt-6">{action}</div> : null}
      </div>
    </Card>
  );
}
