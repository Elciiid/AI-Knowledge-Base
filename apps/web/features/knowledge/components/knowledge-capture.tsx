"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

import { getApiBaseUrl } from "@/lib/api";
import { createClient } from "@/lib/supabase/browser";

type CaptureQuestion = { id: string; label: string; help_text: string; required: boolean };
type CaptureTemplate = { id: string; name: string; category: string; description: string; questions: CaptureQuestion[] };
type KnowledgeEntry = { id: string; title: string; category: string; department: string | null; content: string; status: "draft" | "generated" | "published"; template_id: string; answers: Record<string, string>; published_document_id: string | null };
type GenerateResponse = { entry: KnowledgeEntry; draft: string };
type PublishResponse = { entry: KnowledgeEntry; document_id: string; processing_status: string; message: string };

function getAnsweredCount(template: CaptureTemplate | null, answers: Record<string, string>) {
  if (!template) return { answered: 0, required: 0 };
  const req = template.questions.filter((q) => q.required);
  return { answered: req.filter((q) => answers[q.id]?.trim()).length, required: req.length };
}

const glassCard = "rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]";
const glassInner = "rounded-xl border border-white/[0.06] bg-white/[0.03] backdrop-blur";
const inputCls = "w-full rounded-xl border border-white/[0.10] bg-white/[0.05] px-3.5 py-2.5 text-sm text-[#EEEEF2] placeholder:text-[#8886A8]/50 backdrop-blur outline-none transition-all focus:border-[#5E6AD2]/60 focus:ring-2 focus:ring-[#5E6AD2]/15";
const textareaCls = "w-full rounded-xl border border-white/[0.10] bg-white/[0.05] px-3.5 py-3 text-sm text-[#EEEEF2] placeholder:text-[#8886A8]/50 backdrop-blur outline-none resize-none transition-all focus:border-[#5E6AD2]/60 focus:ring-2 focus:ring-[#5E6AD2]/15";
const selectCls = "w-full h-11 rounded-xl border border-white/[0.10] bg-black/[0.4] px-3 text-sm text-[#EEEEF2] outline-none backdrop-blur transition-all focus:border-[#5E6AD2]/60 focus:ring-2 focus:ring-[#5E6AD2]/15";
const btnPrimary = "inline-flex items-center gap-2 rounded-xl border border-[#5E6AD2]/60 bg-[#5E6AD2] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_32px_rgba(94,106,210,0.35),inset_0_1px_0_rgba(255,255,255,0.15)] transition-all hover:bg-[#6D7FE8] hover:shadow-[0_8px_40px_rgba(94,106,210,0.5)] disabled:cursor-not-allowed disabled:opacity-50";
const btnSecondary = "inline-flex items-center gap-2 rounded-xl border border-white/[0.10] bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-[#8886A8] backdrop-blur transition-all hover:bg-white/[0.08] hover:border-white/[0.15] hover:text-[#EEEEF2] disabled:opacity-50";

export function KnowledgeCapture() {
  const supabase = useMemo(() => createClient(), []);
  const [templates, setTemplates] = useState<CaptureTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [entry, setEntry] = useState<KnowledgeEntry | null>(null);
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId) ?? null;
  const progress = getAnsweredCount(selectedTemplate, answers);
  const progressPercent = progress.required > 0 ? Math.round((progress.answered / progress.required) * 100) : 0;

  async function getAccessToken() {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token ?? null;
  }

  useEffect(() => {
    async function loadTemplates() {
      const accessToken = await getAccessToken();
      if (!accessToken) { setMessage("Sign in again before capturing knowledge."); setIsLoadingTemplates(false); return; }
      try {
        const response = await fetch(`${getApiBaseUrl()}/capture/templates`, { headers: { Authorization: `Bearer ${accessToken}` } });
        const body = (await response.json().catch(() => [])) as CaptureTemplate[];
        if (!response.ok) { setMessage("Capture templates could not be loaded."); setIsLoadingTemplates(false); return; }
        setTemplates(body);
        setSelectedTemplateId(body[0]?.id ?? "");
      } catch { setMessage("Capture templates are unavailable right now."); }
      finally { setIsLoadingTemplates(false); }
    }
    void loadTemplates();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function resetForTemplate(templateId: string) {
    setSelectedTemplateId(templateId);
    setAnswers({}); setEntry(null); setDraft("");
    const t = templates.find((item) => item.id === templateId);
    if (t) setTitle(t.name);
  }

  function buildPayload(contentOverride?: string) {
    if (!selectedTemplate) return null;
    return { entry_id: entry?.id ?? null, template_id: selectedTemplate.id, title: title.trim(), category: selectedTemplate.category, department: department.trim() || null, answers, content: contentOverride ?? null };
  }

  async function saveDraft(contentOverride?: string) {
    const payload = buildPayload(contentOverride);
    const accessToken = await getAccessToken();
    if (!payload || !accessToken) { setMessage("Sign in again before saving."); return null; }
    setIsSaving(true); setMessage(null);
    try {
      const response = await fetch(`${getApiBaseUrl()}/capture/draft`, { method: "POST", headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const body = (await response.json().catch(() => null)) as KnowledgeEntry | null;
      if (!response.ok || !body) { setMessage("Draft could not be saved."); return null; }
      setEntry(body); setDraft(body.content); setMessage("Draft saved."); return body;
    } catch { setMessage("Draft save failed."); return null; }
    finally { setIsSaving(false); }
  }

  async function generateDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedTemplate || !title.trim()) { setMessage("Choose a template and enter a title."); return; }
    const accessToken = await getAccessToken();
    const payload = buildPayload();
    if (!payload || !accessToken) { setMessage("Sign in again before generating."); return; }
    setIsGenerating(true); setMessage(null);
    try {
      const response = await fetch(`${getApiBaseUrl()}/capture/generate`, { method: "POST", headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const body = (await response.json().catch(() => null)) as GenerateResponse | null;
      if (!response.ok || !body) { setMessage("AI draft could not be generated from the provided answers."); return; }
      setEntry(body.entry); setDraft(body.draft); setMessage("AI draft generated. Review it before publishing.");
    } catch { setMessage("AI draft generation failed."); }
    finally { setIsGenerating(false); }
  }

  async function publishDraft() {
    if (!entry?.id) { setMessage("Save or generate a draft before publishing."); return; }
    const accessToken = await getAccessToken();
    if (!accessToken) { setMessage("Sign in again before publishing."); return; }
    setIsPublishing(true); setMessage(null);
    try {
      const response = await fetch(`${getApiBaseUrl()}/capture/publish`, { method: "POST", headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" }, body: JSON.stringify({ entry_id: entry.id }) });
      const body = (await response.json().catch(() => null)) as PublishResponse | null;
      if (!response.ok || !body) { setMessage("Draft could not be published into searchable knowledge."); return; }
      setEntry(body.entry); setMessage(`${body.message} Processing status: ${body.processing_status}.`);
    } catch { setMessage("Publish failed."); }
    finally { setIsPublishing(false); }
  }

  if (isLoadingTemplates) {
    return (
      <div className={`${glassCard} p-7`}>
        <p className="text-sm text-[#8886A8]">Loading capture templates…</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">

      {/* ── Page header ── */}
      <div className={`relative overflow-hidden ${glassCard} p-7`}>
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#5E6AD2] opacity-[0.07] blur-[60px]" />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E6AD2]">Knowledge Capture</p>
          <h1 className="mt-2 text-[1.9rem] font-semibold leading-tight tracking-[-0.025em] text-[#EEEEF2]">Turn tribal knowledge into searchable memory.</h1>
          <p className="mt-2 text-sm leading-[1.75] text-[#8886A8]">Capture SOPs, policies, FAQs, and department processes — even when no existing document exists.</p>
        </div>
      </div>

      {/* ── Main layout ── */}
      <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">

        {/* Left: Interview form */}
        <form className="space-y-4" onSubmit={generateDraft}>

          {/* Template + department */}
          <div className={`${glassCard} p-6`}>
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8886A8]/60">Guided Interview</p>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="block">
                <span className="text-[11px] uppercase tracking-wider text-[#8886A8]/70">Template</span>
                <select className={`${selectCls} mt-2`} value={selectedTemplateId} onChange={(e) => resetForTemplate(e.target.value)}>
                  {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-wider text-[#8886A8]/70">Department</span>
                <input className={`${inputCls} mt-2`} value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Operations" />
              </label>
            </div>
            {selectedTemplate && <p className="mt-4 text-sm leading-[1.75] text-[#8886A8]">{selectedTemplate.description}</p>}
          </div>

          {/* Title + progress */}
          <div className={`${glassCard} p-6`}>
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <label className="min-w-0 flex-1 block">
                <span className="text-[11px] uppercase tracking-wider text-[#8886A8]/70">Knowledge title</span>
                <input className={`${inputCls} mt-2`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Customer onboarding SOP" />
              </label>
              <div className={`${glassInner} min-w-44 p-4`}>
                <p className="text-[10px] uppercase tracking-wider text-[#8886A8]/60">Progress</p>
                <p className="mt-1.5 text-2xl font-semibold text-[#EEEEF2]">{progressPercent}%</p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="h-full rounded-full bg-[#5E6AD2] transition-all" style={{ width: `${progressPercent}%` }} />
                </div>
                <p className="mt-2 text-[11px] text-[#8886A8]">{progress.answered} of {progress.required} required</p>
              </div>
            </div>
          </div>

          {/* Interview questions */}
          {selectedTemplate && (
            <div className={`${glassCard} p-6`}>
              <p className="mb-5 text-base font-semibold text-[#EEEEF2]">Interview questions</p>
              <div className="space-y-5">
                {selectedTemplate.questions.map((q) => (
                  <label key={q.id} className="block">
                    <span className="text-sm font-medium text-[#EEEEF2]">
                      {q.label}
                      {q.required && <span className="ml-1 text-[#9B8EF0]">*</span>}
                    </span>
                    <span className="mt-1 block text-[12px] leading-[1.6] text-[#8886A8]">{q.help_text}</span>
                    <textarea
                      className={`${textareaCls} mt-2 min-h-[100px]`}
                      rows={4}
                      value={answers[q.id] ?? ""}
                      onChange={(e) => setAnswers((cur) => ({ ...cur, [q.id]: e.target.value }))}
                      placeholder="Capture only what is known. Leave unknowns blank or write Requires review."
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={isSaving} onClick={() => void saveDraft()} className={btnSecondary}>
              {isSaving ? "Saving…" : "Save Draft"}
            </button>
            <button type="submit" disabled={isGenerating} className={btnPrimary}>
              {isGenerating ? "Generating…" : "Generate Draft"}
            </button>
          </div>
        </form>

        {/* Right: Review panel */}
        <div className="space-y-4">
          <div className={`${glassCard} p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8886A8]/60">Review</p>
                <h2 className="mt-1 text-lg font-semibold text-[#EEEEF2]">Generated knowledge draft</h2>
              </div>
              {entry && (
                <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium capitalize text-[#8886A8]">
                  {entry.status}
                </span>
              )}
            </div>
            {message && <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-sm text-[#8886A8]">{message}</div>}
            <textarea
              className={`${textareaCls} mt-4 min-h-[460px]`}
              rows={20}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Save a draft or generate structured knowledge to review it here."
            />
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" disabled={!entry || isSaving} onClick={() => void saveDraft(draft)} className={btnSecondary}>
                Save Review Edits
              </button>
              <button type="button" disabled={!entry || isPublishing || entry?.status === "published"} onClick={() => void publishDraft()} className={btnPrimary}>
                {isPublishing ? "Publishing…" : "Publish to Knowledge"}
              </button>
            </div>
          </div>

          <div className={`${glassCard} p-6`}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8886A8]/60">Pipeline destination</p>
            <p className="mt-3 text-sm leading-[1.75] text-[#8886A8]">
              Published capture drafts become TXT knowledge documents, then run through the extraction, chunking, embedding, search, context, and assistant pipeline.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
