"use client";

import { useState } from "react";

import { signOut } from "@/features/auth/lib/auth";

export function SignOutButton() {
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    await signOut();
    window.location.replace("/auth/sign-in");
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isSigningOut}
      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#8886A8] transition-colors hover:bg-[#1C1C2E] hover:text-[#EEEEF2] disabled:opacity-50"
    >
      <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0" stroke="currentColor" strokeWidth={1.6}>
        <path d="M6 14H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h3M10 11l3-3-3-3M13 8H6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {isSigningOut ? "Signing out…" : "Sign out"}
    </button>
  );
}
