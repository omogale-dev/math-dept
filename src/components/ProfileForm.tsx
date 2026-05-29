"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function ProfileForm({ userId, fullName }: { userId: string; fullName: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function save(formData: FormData) {
    setBusy(true);
    setDone(false);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: String(formData.get("full_name")) })
      .eq("id", userId);
    setBusy(false);
    if (error) return alert(error.message);
    setDone(true);
    router.refresh();
  }

  return (
    <form action={save} className="glass" style={{ padding: "1.25rem", display: "grid", gap: "0.7rem" }}>
      <label className="label" htmlFor="full_name">Display name</label>
      <input id="full_name" name="full_name" className="field" defaultValue={fullName} required />
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        {done && <span style={{ color: "var(--ok)", fontSize: "0.85rem" }}>Saved.</span>}
      </div>
    </form>
  );
}
