"use client";

import { useTransition } from "react";
import { signOut } from "@/app/auth/actions";

export function SignOutButton() {
  const [pending, start] = useTransition();
  return (
    <button
      className="btn btn-ghost"
      style={{ padding: "0.5rem 0.85rem", fontSize: "0.85rem" }}
      disabled={pending}
      onClick={() => start(() => signOut())}
    >
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
