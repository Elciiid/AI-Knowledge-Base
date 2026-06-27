import type { ReactNode } from "react";

type CardProps = {
  children: ReactNode;
  className?: string;
};

export function Card({ children, className = "" }: CardProps) {
  return (
    <section className={`rounded-[8px] border border-line bg-surface/95 shadow-soft ${className}`}>
      {children}
    </section>
  );
}
