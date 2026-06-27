import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  href?: string;
  children: ReactNode;
};

const variants = {
  primary:
    "bg-accent text-white shadow-glow hover:-translate-y-0.5 hover:bg-[#6D9AFF] disabled:bg-steel disabled:text-paper",
  secondary:
    "border border-line bg-surface text-ink hover:-translate-y-0.5 hover:border-accent/60 hover:bg-elevated",
  ghost: "text-steel hover:text-ink hover:bg-surface"
};

export function Button({ variant = "primary", href, children, className = "", ...props }: ButtonProps) {
  const classes = `inline-flex min-h-11 w-fit shrink-0 items-center justify-center rounded-md px-5 py-3 text-sm font-semibold transition duration-300 focus:outline-none focus:ring-2 focus:ring-accent/60 focus:ring-offset-2 focus:ring-offset-paper ${variants[variant]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
