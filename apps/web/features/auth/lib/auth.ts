"use client";

import { createClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Database } from "@/lib/supabase/types";

type SignInInput = {
  email: string;
  password: string;
};

type SignUpInput = SignInInput & {
  fullName: string;
  companyName: string;
};

export type AuthResult =
  | { ok: true; needsEmailConfirmation?: false }
  | { ok: true; needsEmailConfirmation: true }
  | { ok: false; message: string };

type WorkspaceRpcClient = {
  rpc(
    functionName: "create_initial_workspace",
    args: Database["public"]["Functions"]["create_initial_workspace"]["Args"],
  ): Promise<{ error: { message: string } | null }>;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function createWorkspaceSlug(companyName: string) {
  const baseSlug =
    companyName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 48) || "workspace";
  const suffix = crypto.randomUUID().slice(0, 8);

  return `${baseSlug}-${suffix}`;
}

function publicAuthError() {
  return "Authentication could not be completed. Check your details and try again.";
}

export async function signInWithPassword(input: SignInInput): Promise<AuthResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, message: "Supabase is not configured. Add real values to apps/web/.env.local first." };
  }

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: normalizeEmail(input.email),
    password: input.password,
  });

  if (error) {
    return { ok: false, message: publicAuthError() };
  }

  return { ok: true };
}

export async function signUpWithWorkspace(input: SignUpInput): Promise<AuthResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, message: "Supabase is not configured. Add real values to apps/web/.env.local first." };
  }

  const email = normalizeEmail(input.email);
  const fullName = input.fullName.trim();
  const companyName = input.companyName.trim();

  if (!fullName || !companyName) {
    return { ok: false, message: "Full name and company name are required." };
  }

  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: input.password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error || !data.user) {
    return { ok: false, message: publicAuthError() };
  }

  if (!data.session) {
    return { ok: true, needsEmailConfirmation: true };
  }

  const { error: workspaceError } = await (supabase as unknown as WorkspaceRpcClient).rpc("create_initial_workspace", {
    p_full_name: fullName,
    p_company_name: companyName,
    p_company_slug: createWorkspaceSlug(companyName),
  });

  if (workspaceError) {
    await supabase.auth.signOut();
    return {
      ok: false,
      message:
        "Your account was created, but workspace setup could not finish. Confirm the Supabase migration is applied, then sign in and contact support.",
    };
  }

  return { ok: true };
}

export async function signOut() {
  const supabase = createClient();
  await supabase.auth.signOut();
}
