"use client";

import { createBrowserClient } from "@supabase/ssr";

import { getSupabaseBrowserConfig } from "./env";
import type { Database } from "./types";

export function createClient() {
  const { url, publishableKey } = getSupabaseBrowserConfig();

  return createBrowserClient<Database>(url, publishableKey);
}
