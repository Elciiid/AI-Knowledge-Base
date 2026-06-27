import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

type FeatureCardProps = {
  title: string;
  description: string;
  eyebrow?: string;
  children?: ReactNode;
  className?: string;
};

export function FeatureCard({ title, description, eyebrow, children, className = "" }: FeatureCardProps) {
  return (
    <Card className={`group overflow-hidden p-6 transition duration-300 hover:border-accent/50 ${className}`}>
      {children ? (
        children
      ) : (
        <div className="h-28 rounded-[6px] border border-line bg-[radial-gradient(circle_at_30%_20%,rgba(91,140,255,0.28),transparent_32%),linear-gradient(135deg,#171A20,#0B0D10)] transition-transform duration-700 ease-out group-hover:scale-[1.02]" />
      )}
      {eyebrow ? <p className="mt-6 text-xs font-medium uppercase text-accent">{eyebrow}</p> : null}
      <h3 className={`${eyebrow ? "mt-3" : "mt-6"} text-xl font-semibold tracking-normal`}>{title}</h3>
      <p className="mt-3 text-sm leading-6 text-steel">{description}</p>
    </Card>
  );
}
