function normalizeSupabaseUrl(value: string) {
  const trimmed = value.trim().replace(/\/$/, "");

  for (const suffix of ["/rest/v1", "/auth/v1", "/storage/v1"]) {
    if (trimmed.endsWith(suffix)) {
      return trimmed.slice(0, -suffix.length);
    }
  }

  return trimmed;
}

export function getSupabaseBrowserConfig() {
  return {
    url: normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""),
    publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
  };
}

export function isSupabaseConfigured() {
  const { url, publishableKey } = getSupabaseBrowserConfig();

  return Boolean(
    url &&
      publishableKey &&
      !url.includes("your-project-ref") &&
      !publishableKey.includes("replace_me"),
  );
}
