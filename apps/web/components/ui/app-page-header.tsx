import type { ReactNode } from "react";

type AppPageHeaderProps = {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
};

export function AppPageHeader({ eyebrow, title, description, action }: AppPageHeaderProps) {
  return (
    <header className="mb-7 flex flex-col justify-between gap-4 border-b border-[#1E1E24] pb-6 lg:flex-row lg:items-end">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5E6AD2]">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="max-w-2xl text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] text-[#EEEEF2]">
          {title}
        </h1>
        <p className="mt-2.5 max-w-xl text-sm leading-6 text-[#8886A8]">{description}</p>
      </div>
      {action ? <div className="flex shrink-0 items-center gap-3">{action}</div> : null}
    </header>
  );
}
