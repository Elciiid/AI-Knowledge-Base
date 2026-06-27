import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

const fieldClass =
  "w-full rounded-lg border border-[#2A2A30] bg-[#141416] px-4 py-3 text-sm text-[#EEEEF2] outline-none transition-colors placeholder:text-[#8886A8]/55 focus:border-[#5E6AD2]/55 focus:ring-2 focus:ring-[#5E6AD2]/10 disabled:cursor-not-allowed disabled:opacity-50";

export function AppInput({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${fieldClass} ${className}`} {...props} />;
}

export function AppTextarea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${fieldClass} leading-6 ${className}`} {...props} />;
}
