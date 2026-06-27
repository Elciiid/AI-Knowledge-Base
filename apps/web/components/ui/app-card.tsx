import type { ReactNode } from "react";

type AppCardProps = {
  children: ReactNode;
  className?: string;
};

export function AppCard({ children, className = "" }: AppCardProps) {
  return (
    <section className={`rounded-xl border border-[#1E1E24] bg-[#131316] ${className}`}>
      {children}
    </section>
  );
}
