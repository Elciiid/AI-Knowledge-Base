import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type AppButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  href?: string;
  children: ReactNode;
};

const variants = {
  primary:
    "border-[#5E6AD2]/50 bg-[#5E6AD2] text-white shadow-[0_0_28px_rgba(94,106,210,0.25)] hover:bg-[#6E7ADE] hover:shadow-[0_0_40px_rgba(94,106,210,0.38)]",
  secondary:
    "border-[#2A2A30] bg-[#141416] text-[#EEEEF2] hover:border-[#5E6AD2]/35 hover:bg-[#1C1C2E]",
  ghost:
    "border-transparent bg-transparent text-[#8886A8] hover:bg-[#161620] hover:text-[#EEEEF2]",
  danger:
    "border-red-500/25 bg-red-500/8 text-red-300 hover:bg-red-500/14 hover:text-red-200",
};

export function AppButton({
  variant = "primary",
  href,
  children,
  className = "",
  disabled,
  ...props
}: AppButtonProps) {
  const classes = `inline-flex min-h-9 w-fit shrink-0 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-[13px] font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#5E6AD2]/40 focus:ring-offset-2 focus:ring-offset-[#0E0E0E] disabled:pointer-events-none disabled:border-[#2A2A30] disabled:bg-[#141416] disabled:text-[#8886A8]/50 ${variants[variant]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes} prefetch>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} disabled={disabled} {...props}>
      {children}
    </button>
  );
}
