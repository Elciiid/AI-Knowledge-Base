import type { ReactNode } from "react";

type SectionContainerProps = {
  children: ReactNode;
  className?: string;
  id?: string;
};

export function SectionContainer({ children, className = "", id }: SectionContainerProps) {
  return (
    <section id={id} className={`mx-auto max-w-7xl px-5 md:px-8 ${className}`}>
      {children}
    </section>
  );
}
