import type { ReactNode } from "react";

type AppSectionProps = {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
};

export function AppSection({ title, description, children, className = "" }: AppSectionProps) {
  return (
    <section className={`space-y-4 ${className}`}>
      {title || description ? (
        <div>
          {title ? <h2 className="text-xl font-semibold text-ink">{title}</h2> : null}
          {description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-steel">{description}</p> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
