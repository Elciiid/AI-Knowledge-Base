import type { ReactNode } from "react";

type AppBadgeProps = {
  children: ReactNode;
  tone?: "neutral" | "blue" | "green" | "amber" | "red";
  className?: string;
};

const tones = {
  neutral: "border-[#2A2A30] bg-[#1C1C2E]/70 text-[#8886A8]",
  blue: "border-[#5E6AD2]/30 bg-[#5E6AD2]/10 text-[#9B8EF0]",
  green: "border-emerald-500/25 bg-emerald-500/8 text-emerald-300",
  amber: "border-amber-500/25 bg-amber-500/8 text-amber-200",
  red: "border-red-500/25 bg-red-500/8 text-red-200",
};

export function AppBadge({ children, tone = "neutral", className = "" }: AppBadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-wide ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
