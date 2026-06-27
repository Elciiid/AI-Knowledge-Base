"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import type { InputHTMLAttributes } from "react";
import { FormEvent, useState } from "react";

import { signInWithPassword, signUpWithWorkspace } from "@/features/auth/lib/auth";

type AuthFormProps = {
  mode: "sign-in" | "sign-up";
};

const featureItems = [
  {
    label: "Company-scoped RAG pipeline",
    desc: "Documents, chunks, embeddings, and semantic search — all in your workspace.",
  },
  {
    label: "Multi-tenant isolation",
    desc: "Zero cross-tenant access. Your data never leaves your boundary.",
  },
  {
    label: "Gemini-grounded answers",
    desc: "Every response is cited, source-verified, and explainable.",
  },
  {
    label: "Knowledge Capture",
    desc: "Turn tribal knowledge into searchable documents via AI-guided templates.",
  },
];

function Field({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-lg border border-[#2A2A30] bg-[#141416] px-4 py-3 text-sm text-[#EEEEF2] outline-none placeholder:text-[#8886A8]/60 transition-colors focus:border-[#5E6AD2]/60 focus:ring-2 focus:ring-[#5E6AD2]/10 ${className}`}
    />
  );
}

export function AuthForm({ mode }: AuthFormProps) {
  const isSignUp = mode === "sign-up";
  const [status, setStatus] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    const result = isSignUp
      ? await signUpWithWorkspace({
          fullName: String(formData.get("fullName") ?? ""),
          companyName: String(formData.get("companyName") ?? ""),
          email,
          password,
        })
      : await signInWithPassword({ email, password });

    setIsSubmitting(false);

    if (!result.ok) {
      setStatus(result.message);
      return;
    }

    if (result.needsEmailConfirmation) {
      setStatus("Check your email to confirm your account.");
      return;
    }

    // Hard navigate — ensures server reads the fresh Supabase cookie
    window.location.replace("/dashboard");
  }

  return (
    <div className="flex min-h-screen bg-[#0E0E0E] text-[#EEEEF2]">
      {/* ── Left panel ── */}
      <div className="relative hidden flex-col overflow-hidden bg-[#0A0A10] p-10 lg:flex lg:w-[520px] lg:shrink-0">
        {/* Ambient gradients */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_15%,rgba(94,106,210,0.22)_0%,transparent_52%),radial-gradient(ellipse_at_82%_78%,rgba(155,142,240,0.12)_0%,transparent_48%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(10,10,16,0.9)_100%)]" />

        {/* Logo */}
        <Link href="/" className="relative text-[15px] font-semibold tracking-tight text-[#EEEEF2]">
          Jarvis
        </Link>

        {/* Centered content */}
        <div className="relative flex flex-1 flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] }}
          >
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">
              AI Knowledge Platform
            </p>
            <h2 className="max-w-xs text-[2.4rem] font-semibold leading-[1.06] tracking-[-0.025em]">
              Your company&apos;s AI operations brain.
            </h2>
            <p className="mt-4 max-w-xs text-sm leading-[1.75] text-[#8886A8]">
              Upload documents, ask questions, get cited answers — inside your secure, isolated workspace.
            </p>
          </motion.div>

          <div className="mt-8 grid gap-2.5">
            {featureItems.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.1, duration: 0.5, ease: "easeOut" }}
                className="flex items-start gap-3 rounded-xl border border-[#25253A] bg-[#131320]/60 px-4 py-3.5"
              >
                <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#5E6AD2]/15">
                  <div className="h-1.5 w-1.5 rounded-full bg-[#5E6AD2]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#EEEEF2]">{item.label}</p>
                  <p className="mt-0.5 text-xs leading-[1.6] text-[#8886A8]">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex w-full flex-col px-6 py-8 sm:px-10 lg:border-l lg:border-[#1E1E24] lg:px-16">
        {/* Nav */}
        <nav className="flex items-center justify-between">
          <Link href="/" className="text-[15px] font-semibold tracking-tight text-[#EEEEF2] lg:hidden">
            Jarvis
          </Link>
          <div className="ml-auto">
            <Link
              href={isSignUp ? "/auth/sign-in" : "/auth/sign-up"}
              className="text-sm text-[#8886A8] transition-colors hover:text-[#EEEEF2]"
            >
              {isSignUp ? "Already have an account? Sign in" : "Don't have an account? Create one"}
            </Link>
          </div>
        </nav>

        {/* Form area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-1 flex-col justify-center"
        >
          <div className="mx-auto w-full max-w-[380px]">
            <h1 className="text-2xl font-semibold tracking-[-0.015em]">
              {isSignUp ? "Create your workspace" : "Sign in to Jarvis"}
            </h1>
            <p className="mt-2 text-sm leading-[1.6] text-[#8886A8]">
              {isSignUp
                ? "Start your AI knowledge operations in minutes."
                : "Welcome back. Your workspace is waiting."}
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-3">
              {isSignUp ? (
                <>
                  <Field name="fullName" placeholder="Full name" required />
                  <Field name="companyName" placeholder="Company name" required />
                </>
              ) : null}
              <Field name="email" placeholder="Email address" type="email" required />
              <Field name="password" placeholder="Password" type="password" minLength={8} required />

              {status ? (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-lg border border-[#2A2A30] bg-[#1A1A1E] px-4 py-3 text-sm text-[#8886A8]"
                >
                  {status}
                </motion.div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-1 w-full rounded-lg bg-[#5E6AD2] px-4 py-3 text-sm font-semibold text-white shadow-[0_0_40px_rgba(94,106,210,0.28)] transition-all duration-200 hover:bg-[#6E7ADE] hover:shadow-[0_0_56px_rgba(94,106,210,0.42)] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {isSubmitting ? "Please wait…" : isSignUp ? "Create workspace" : "Sign in"}
              </button>
            </form>

            {!isSignUp ? (
              <p className="mt-7 rounded-lg border border-[#2A2A30] bg-[#141416] px-4 py-3 text-center text-xs text-[#8886A8]">
                Demo account —{" "}
                <span className="font-mono text-[#9B8EF0]">demo@gmail.com</span>{" / "}
                <span className="font-mono text-[#9B8EF0]">password</span>
              </p>
            ) : null}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
