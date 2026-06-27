import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

type CompanyRecord = {
  id: string;
  name: string;
  slug: string;
};

type MembershipWithCompany = {
  role: "owner" | "admin" | "member";
  status: "active" | "invited" | "disabled";
  company: CompanyRecord | CompanyRecord[] | null;
};

type ProfileRecord = {
  email: string;
  full_name: string | null;
};

export type WorkspaceContext = {
  user: {
    id: string;
    email: string;
    fullName: string | null;
  };
  company: CompanyRecord | null;
  membershipRole: "owner" | "admin" | "member" | null;
};

function normalizeCompany(company: CompanyRecord | CompanyRecord[] | null | undefined) {
  if (Array.isArray(company)) {
    return company[0] ?? null;
  }

  return company ?? null;
}

export async function getWorkspaceContext(): Promise<WorkspaceContext> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/auth/sign-in");
  }

  const [{ data: profileResult }, { data: membershipResult }] = await Promise.all([
    supabase
      .from("profiles")
      .select("email, full_name")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("memberships")
      .select("role, status, company:companies(id, name, slug)")
      .eq("user_id", user.id)
      .eq("status", "active")
      .limit(1)
      .maybeSingle(),
  ]);

  const profile = profileResult as ProfileRecord | null;
  const activeMembership = membershipResult as MembershipWithCompany | null;

  return {
    user: {
      id: user.id,
      email: profile?.email ?? user.email ?? "",
      fullName: profile?.full_name ?? null,
    },
    company: normalizeCompany(activeMembership?.company),
    membershipRole: activeMembership?.role ?? null,
  };
}
