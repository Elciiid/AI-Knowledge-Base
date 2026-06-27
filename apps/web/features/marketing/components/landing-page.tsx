"use client";

import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";

// ─── Data ────────────────────────────────────────────────────────────────────

const navLinks = [
  { href: "#platform", label: "Platform" },
  { href: "#pipeline", label: "How it works" },
  { href: "#tools", label: "Tools" },
  { href: "#security", label: "Security" },
];

const marqueeItems = [
  "Next.js 15", "FastAPI", "Supabase", "pgvector", "Gemini AI",
  "RAG Pipeline", "Multi-tenant", "Semantic Search", "TypeScript", "Python",
  "Next.js 15", "FastAPI", "Supabase", "pgvector", "Gemini AI",
  "RAG Pipeline", "Multi-tenant", "Semantic Search", "TypeScript", "Python",
];

const pipelineSteps = [
  { n: "01", label: "Upload", detail: "PDF · DOCX · TXT" },
  { n: "02", label: "Extract", detail: "Text normalization" },
  { n: "03", label: "Embed", detail: "Gemini vectors" },
  { n: "04", label: "Retrieve", detail: "Cosine similarity" },
  { n: "05", label: "Answer", detail: "Cited + grounded" },
];

const tools = [
  { name: "SOP Generator", desc: "Standardize workflows from your existing docs.", tag: "Operations" },
  { name: "Policy Summarizer", desc: "Distill dense policies into key takeaways.", tag: "HR" },
  { name: "Checklist Generator", desc: "Build checklists from process documentation.", tag: "Process" },
  { name: "Proposal Generator", desc: "Draft proposals grounded in company knowledge.", tag: "Sales" },
];

// ─── Primitives ───────────────────────────────────────────────────────────────

function FadeUp({ children, delay = 0, className = "" }: {
  children: React.ReactNode; delay?: number; className?: string;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-64px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40, filter: "blur(6px)" }}
      animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
      transition={{ duration: 0.8, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function SpotlightCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }
  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      className={`group relative overflow-hidden rounded-2xl border border-[#1E1E28] bg-[#111118] transition-colors duration-300 hover:border-[#5E6AD2]/35 ${className}`}
      style={{ "--mx": "50%", "--my": "50%" } as React.CSSProperties}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: "radial-gradient(480px circle at var(--mx) var(--my), rgba(94,106,210,0.09), transparent 65%)" }}
      />
      {children}
    </div>
  );
}

// ─── Landing Page ─────────────────────────────────────────────────────────────

export function LandingPage() {
  const headline1 = "Your company's".split(" ");
  const headline2 = "AI brain.".split(" ");

  return (
    <div className="overflow-x-hidden bg-[#09090E] text-[#EEEEF2]">

      {/* ─── Nav ──────────────────────────────────────────────── */}
      <header className="fixed left-0 right-0 top-4 z-50 flex justify-center px-5">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex w-full max-w-[720px] items-center justify-between rounded-2xl border border-white/8 bg-[#09090E]/80 px-4 py-2.5 shadow-[0_24px_80px_rgba(0,0,0,0.7)] backdrop-blur-xl"
        >
          <Link href="/" className="text-[14px] font-semibold tracking-tight text-[#EEEEF2]">
            Jarvis
          </Link>
          <nav className="hidden items-center gap-0.5 md:flex">
            {navLinks.map((item) => (
              <a key={item.label} href={item.href}
                className="rounded-xl px-3.5 py-1.5 text-[13px] text-[#8886A8] transition-colors hover:bg-white/6 hover:text-[#EEEEF2]">
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/auth/sign-in"
              className="text-[13px] text-[#8886A8] transition-colors hover:text-[#EEEEF2]">
              Sign in
            </Link>
            <Link href="/auth/sign-up"
              className="rounded-xl bg-[#5E6AD2] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_0_24px_rgba(94,106,210,0.40)] transition-all hover:bg-[#6E7ADE]">
              Get started
            </Link>
          </div>
        </motion.div>
      </header>

      {/* ─── Hero ─────────────────────────────────────────────── */}
      <section className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pt-24 text-center">
        {/* Background orbs */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(94,106,210,0.18)_0%,transparent_65%)] blur-3xl" />
          <div className="absolute left-[20%] top-[30%] h-[400px] w-[400px] rounded-full bg-[radial-gradient(circle,rgba(155,142,240,0.10)_0%,transparent_65%)] blur-3xl" />
          <div className="absolute right-[18%] top-[40%] h-[350px] w-[350px] rounded-full bg-[radial-gradient(circle,rgba(94,106,210,0.08)_0%,transparent_65%)] blur-3xl" />
        </div>
        {/* Grid texture */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.018)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.018)_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_40%,#09090E_90%)]" />

        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#5E6AD2]/25 bg-[#5E6AD2]/8 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9B8EF0]"
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#9B8EF0]" />
          AI Knowledge Platform
        </motion.div>

        {/* Headline */}
        <h1 className="relative max-w-4xl text-[clamp(3.8rem,8vw,8rem)] font-semibold leading-[0.95] tracking-[-0.04em]">
          {headline1.map((word, i) => (
            <motion.span key={`a${i}`}
              initial={{ opacity: 0, y: 32, filter: "blur(12px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.1 + i * 0.07, duration: 0.7, ease: "easeOut" }}
              className="mr-[0.18em] inline-block"
            >{word}</motion.span>
          ))}
          <br />
          {headline2.map((word, i) => (
            <motion.span key={`b${i}`}
              initial={{ opacity: 0, y: 32, filter: "blur(12px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.3 + i * 0.09, duration: 0.7, ease: "easeOut" }}
              className="mr-[0.18em] inline-block bg-gradient-to-br from-[#EEEEF2] via-[#C4BFFF] to-[#9B8EF0] bg-clip-text text-transparent"
            >{word}</motion.span>
          ))}
        </h1>

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.7, ease: "easeOut" }}
          className="mt-8 max-w-lg text-[1.1rem] leading-[1.75] text-[#8886A8]"
        >
          Upload your documents. Ask any question. Get cited, source-grounded answers —
          secured inside your company workspace.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6, ease: "easeOut" }}
          className="mt-10 flex flex-wrap items-center justify-center gap-3"
        >
          <Link href="/auth/sign-up"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#5E6AD2] px-8 py-3.5 text-[14px] font-semibold text-white shadow-[0_0_60px_rgba(94,106,210,0.42)] transition-all hover:bg-[#6E7ADE] hover:shadow-[0_0_80px_rgba(94,106,210,0.55)]">
            Get started
          </Link>
          <Link href="/auth/sign-in"
            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-8 py-3.5 text-[14px] font-semibold text-[#EEEEF2] backdrop-blur-sm transition-all hover:border-[#5E6AD2]/35 hover:bg-white/8">
            Sign in
          </Link>
        </motion.div>

        {/* Trust chips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0, duration: 0.8 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-2"
        >
          {["Multi-tenant isolation", "Gemini RAG", "pgvector search", "Supabase RLS", "Cited answers"].map((t) => (
            <span key={t}
              className="rounded-full border border-white/7 bg-white/3 px-3 py-1.5 text-[11px] text-[#8886A8]">
              {t}
            </span>
          ))}
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          className="absolute bottom-8 flex flex-col items-center gap-2"
        >
          <div className="h-10 w-px bg-gradient-to-b from-transparent via-[#5E6AD2]/40 to-transparent" />
        </motion.div>
      </section>

      {/* ─── Marquee ──────────────────────────────────────────── */}
      <div className="relative overflow-hidden border-y border-[#1E1E28] bg-[#0C0C12] py-4">
        <div className="flex gap-0 whitespace-nowrap" style={{ animation: "marquee 28s linear infinite" }}>
          {marqueeItems.map((item, i) => (
            <span key={i} className="mx-6 inline-flex items-center gap-2 text-[13px] font-medium text-[#8886A8]">
              <span className="h-1 w-1 rounded-full bg-[#5E6AD2]/60" />
              {item}
            </span>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#0C0C12] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#0C0C12] to-transparent" />
      </div>
      <style>{`@keyframes marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }`}</style>

      {/* ─── Platform / Bento ─────────────────────────────────── */}
      <section id="platform" className="px-5 py-28 md:py-40">
        <div className="mx-auto max-w-[1200px]">
          <FadeUp className="mb-14 text-center">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">The Platform</p>
            <h2 className="mx-auto max-w-2xl text-[clamp(2rem,4vw,3.6rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
              Everything your team needs to{" "}
              <span className="bg-gradient-to-r from-[#EEEEF2] to-[#9B8EF0] bg-clip-text text-transparent">
                stop searching.
              </span>
            </h2>
          </FadeUp>

          {/* Bento grid */}
          <div className="grid auto-rows-[200px] grid-cols-12 gap-4">

            {/* Large card — spans 7 cols, 2 rows */}
            <motion.div
              initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.7, ease: "easeOut" }}
              className="col-span-12 row-span-2 md:col-span-7"
            >
              <SpotlightCard className="flex h-full flex-col justify-between p-8">
                <div>
                  <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#5E6AD2]/25 bg-[#5E6AD2]/10 text-[#9B8EF0]">
                    <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth={1.5}>
                      <circle cx="10" cy="10" r="3" /><circle cx="10" cy="10" r="7" />
                      <path d="M10 3v14M3 10h14" strokeLinecap="round" />
                    </svg>
                  </div>
                  <p className="text-xl font-semibold text-[#EEEEF2]">Semantic Vector Search</p>
                  <p className="mt-3 max-w-sm text-[14px] leading-[1.75] text-[#8886A8]">
                    Every document chunk is embedded with Gemini and stored in pgvector.
                    Queries are matched by cosine similarity — scoped to your company.
                    No keyword matching. No hallucinations. Just relevant context.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  {["Gemini embeddings", "pgvector", "cosine similarity", "company-scoped"].map((t) => (
                    <span key={t} className="rounded-full border border-[#2A2A38] bg-[#181820] px-3 py-1 text-[11px] text-[#8886A8]">
                      {t}
                    </span>
                  ))}
                </div>
              </SpotlightCard>
            </motion.div>

            {/* Card 2 — spans 5 cols, 1 row */}
            <motion.div
              initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: 0.1, duration: 0.7, ease: "easeOut" }}
              className="col-span-12 row-span-1 md:col-span-5"
            >
              <SpotlightCard className="flex h-full flex-col justify-between p-6">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#5E6AD2]/25 bg-[#5E6AD2]/10 text-[#9B8EF0]">
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth={1.5}>
                    <path d="M10 3v10m0 0-3.5-3.5M10 13l3.5-3.5M4 17h12" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-[#EEEEF2]">Document Ingestion</p>
                  <p className="mt-1 text-[13px] leading-[1.65] text-[#8886A8]">PDF, DOCX, TXT — extracted, normalized, chunked, and indexed.</p>
                </div>
              </SpotlightCard>
            </motion.div>

            {/* Card 3 — spans 5 cols, 1 row */}
            <motion.div
              initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: 0.18, duration: 0.7, ease: "easeOut" }}
              className="col-span-12 row-span-1 md:col-span-5"
            >
              <SpotlightCard className="flex h-full flex-col justify-between p-6">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#5E6AD2]/25 bg-[#5E6AD2]/10 text-[#9B8EF0]">
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth={1.5}>
                    <path d="M4 6h12M4 10h8M4 14h10" strokeLinecap="round" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-[#EEEEF2]">Grounded Answers</p>
                  <p className="mt-1 text-[13px] leading-[1.65] text-[#8886A8]">Every response is cited with chunk references and confidence scores.</p>
                </div>
              </SpotlightCard>
            </motion.div>

            {/* Card 4 — spans 5 cols, 1 row */}
            <motion.div
              initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: 0.26, duration: 0.7, ease: "easeOut" }}
              className="col-span-12 row-span-1 md:col-span-5"
            >
              <SpotlightCard className="flex h-full flex-col justify-between p-6">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#5E6AD2]/25 bg-[#5E6AD2]/10 text-[#9B8EF0]">
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth={1.5}>
                    <path d="M4 4h8l4 4v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1" strokeLinecap="round" />
                    <path d="M12 4v4h4M7 11h6M7 14h4" strokeLinecap="round" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-[#EEEEF2]">Knowledge Capture</p>
                  <p className="mt-1 text-[13px] leading-[1.65] text-[#8886A8]">Turn tribal knowledge into searchable docs via AI-guided templates.</p>
                </div>
              </SpotlightCard>
            </motion.div>

            {/* Wide card — spans 7 cols, 1 row */}
            <motion.div
              initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: 0.32, duration: 0.7, ease: "easeOut" }}
              className="col-span-12 row-span-1 md:col-span-7"
            >
              <SpotlightCard className="flex h-full items-center gap-8 p-7">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#EEEEF2]">Multi-tenant workspace isolation</p>
                  <p className="mt-1 text-[13px] leading-[1.65] text-[#8886A8]">
                    Every company workspace is fully isolated at the database level with Supabase RLS. Zero cross-tenant data access.
                  </p>
                </div>
                <div className="hidden shrink-0 items-center gap-2 sm:flex">
                  {["owner", "member", "guest"].map((r) => (
                    <div key={r} className="rounded-xl border border-[#2A2A38] bg-[#181820] px-3 py-2 text-center">
                      <div className="h-5 w-5 rounded-full bg-[#5E6AD2]/20 mx-auto mb-1" />
                      <p className="text-[10px] capitalize text-[#8886A8]">{r}</p>
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ─── Pipeline ─────────────────────────────────────────── */}
      <section id="pipeline" className="px-5 py-28 md:py-40">
        <div className="mx-auto max-w-[1200px]">
          <FadeUp className="mb-16 text-center">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">How it works</p>
            <h2 className="mx-auto max-w-xl text-[clamp(2rem,4vw,3.6rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
              From raw document to cited answer.
            </h2>
          </FadeUp>

          <div className="relative grid gap-4 sm:grid-cols-5">
            {/* Connecting line */}
            <div className="absolute left-[10%] right-[10%] top-[40px] hidden h-px bg-gradient-to-r from-transparent via-[#5E6AD2]/30 to-transparent sm:block" />
            {pipelineSteps.map((step, i) => (
              <motion.div key={step.n}
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.12, duration: 0.6, ease: "easeOut" }}
                className="relative"
              >
                <div className="rounded-2xl border border-[#1E1E28] bg-[#111118] p-5 text-center">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#5E6AD2]/25 bg-[#5E6AD2]/10">
                    <span className="text-[11px] font-bold text-[#5E6AD2]">{step.n}</span>
                  </div>
                  <p className="font-semibold text-[#EEEEF2]">{step.label}</p>
                  <p className="mt-1 text-[12px] text-[#8886A8]">{step.detail}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Business Tools ───────────────────────────────────── */}
      <section id="tools" className="px-5 py-28 md:py-40">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid items-start gap-14 lg:grid-cols-[1fr_1.3fr]">
            <FadeUp>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">Business Tools</p>
              <h2 className="text-[clamp(2rem,4vw,3.6rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
                Turn knowledge into{" "}
                <span className="bg-gradient-to-br from-[#EEEEF2] to-[#9B8EF0] bg-clip-text text-transparent">
                  repeatable output.
                </span>
              </h2>
              <p className="mt-5 text-[14px] leading-[1.8] text-[#8886A8]">
                Generate SOPs, summarize policies, create onboarding checklists, and draft
                proposals — all grounded in your own documents, not generic AI templates.
              </p>
              <Link href="/auth/sign-up"
                className="mt-8 inline-flex items-center gap-2 rounded-2xl border border-[#5E6AD2]/28 bg-[#5E6AD2]/8 px-6 py-2.5 text-[13px] font-semibold text-[#9B8EF0] transition-all hover:border-[#5E6AD2]/50 hover:bg-[#5E6AD2]/14">
                Try the tools →
              </Link>
            </FadeUp>

            <div className="grid gap-3 sm:grid-cols-2">
              {tools.map((tool, i) => (
                <motion.div key={tool.name}
                  initial={{ opacity: 0, scale: 0.96, y: 16 }} whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.09, duration: 0.55, ease: "easeOut" }}
                >
                  <SpotlightCard className="flex h-full flex-col p-5">
                    <span className="mb-3 inline-block self-start rounded-full border border-[#5E6AD2]/22 bg-[#5E6AD2]/8 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#9B8EF0]">
                      {tool.tag}
                    </span>
                    <p className="font-semibold text-[#EEEEF2]">{tool.name}</p>
                    <p className="mt-1.5 text-[13px] leading-[1.65] text-[#8886A8]">{tool.desc}</p>
                  </SpotlightCard>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Security ─────────────────────────────────────────── */}
      <section id="security" className="px-5 py-28 md:py-40">
        <div className="mx-auto max-w-[1200px]">
          <FadeUp>
            <div className="overflow-hidden rounded-[2.5rem] border border-[#1E1E28] bg-[radial-gradient(ellipse_at_22%_20%,rgba(94,106,210,0.13),transparent_52%),#111118]">
              <div className="grid gap-12 p-8 md:p-14 lg:grid-cols-2">
                <div>
                  <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">Security</p>
                  <h2 className="text-[clamp(2rem,3.6vw,3.4rem)] font-semibold leading-[1.1] tracking-[-0.03em]">
                    Trust is built into<br />the workspace model.
                  </h2>
                  <p className="mt-5 text-[14px] leading-[1.78] text-[#8886A8]">
                    Every layer of Jarvis enforces company isolation — from the database query
                    to the AI prompt. No data leaks between tenants.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { label: "Company isolation", desc: "Fully isolated workspace. Zero cross-tenant access at every layer." },
                    { label: "Source grounding", desc: "Every answer cites its sources. No hallucinations." },
                    { label: "Audit trail", desc: "Every query is logged with sources and timestamps." },
                    { label: "RLS enforcement", desc: "Supabase RLS ensures data never leaks between tenants." },
                  ].map((item, i) => (
                    <motion.div key={item.label}
                      initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.5 }}
                      className="rounded-2xl border border-[#2A2A38] bg-[#09090E]/60 p-5"
                    >
                      <div className="mb-2.5 h-1.5 w-6 rounded-full bg-[#5E6AD2]/50" />
                      <p className="font-semibold text-[#EEEEF2]">{item.label}</p>
                      <p className="mt-1.5 text-[13px] leading-[1.65] text-[#8886A8]">{item.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ─── Final CTA ────────────────────────────────────────── */}
      <section className="px-5 pb-28 pt-6 md:pb-36">
        <div className="mx-auto max-w-[1200px]">
          <FadeUp>
            <div className="relative overflow-hidden rounded-[2.5rem] border border-[#5E6AD2]/15 bg-[#111118] px-10 py-16 text-center md:py-24">
              {/* Glow */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(94,106,210,0.14),transparent_65%)] blur-3xl" />
              <p className="relative mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">
                Get started today
              </p>
              <h2 className="relative mx-auto max-w-3xl text-[clamp(2.4rem,5vw,5rem)] font-semibold leading-[1.04] tracking-[-0.035em]">
                Build an AI operations layer around your business knowledge.
              </h2>
              <p className="relative mx-auto mt-6 max-w-md text-[14px] leading-[1.8] text-[#8886A8]">
                Sign in with your team. Upload your first documents. Ask Jarvis anything.
              </p>
              <div className="relative mt-10 flex flex-wrap items-center justify-center gap-3">
                <Link href="/auth/sign-up"
                  className="inline-flex items-center rounded-2xl bg-[#5E6AD2] px-9 py-4 text-[14px] font-semibold text-white shadow-[0_0_60px_rgba(94,106,210,0.42)] transition-all hover:bg-[#6E7ADE] hover:shadow-[0_0_80px_rgba(94,106,210,0.55)]">
                  Book a demo
                </Link>
                <Link href="/auth/sign-in"
                  className="inline-flex items-center rounded-2xl border border-white/10 bg-white/4 px-9 py-4 text-[14px] font-semibold text-[#EEEEF2] transition-all hover:border-[#5E6AD2]/30 hover:bg-white/7">
                  Sign in →
                </Link>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ─── Footer ───────────────────────────────────────────── */}
      <footer className="border-t border-[#1E1E28] px-5 py-7">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4">
          <Link href="/" className="text-[14px] font-semibold tracking-tight text-[#EEEEF2]">Jarvis</Link>
          <p className="text-[12px] text-[#8886A8]">
            Next.js · FastAPI · Supabase · pgvector · Gemini AI
          </p>
        </div>
      </footer>
    </div>
  );
}
