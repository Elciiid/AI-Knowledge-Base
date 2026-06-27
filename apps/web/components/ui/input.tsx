import type { InputHTMLAttributes } from "react";

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-md border border-line bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-steel focus:border-accent ${className}`}
      {...props}
    />
  );
}
