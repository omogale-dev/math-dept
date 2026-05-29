"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function DiscussionForm({ userId }: { userId: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [busy, setBusy] = useState(false);

  async function ask(formData: FormData) {
    setBusy(true);
    const { error } = await supabase.from("discussions").insert({
      title: String(formData.get("title")),
      body: String(formData.get("body")),
      author_id: userId,
    });
    setBusy(false);
    if (error) return alert(error.message);
    (document.getElementById("ask-form") as HTMLFormElement)?.reset();
    router.refresh();
  }

  return (
    <form id="ask-form" action={ask} className="glass" style={{ padding: "1.1rem", display: "grid", gap: "0.6rem" }}>
      <strong style={{ fontSize: "1rem" }}>Ask a question</strong>
      <input name="title" className="field" placeholder="Question title" required />
      <textarea name="body" className="field" placeholder="Add detail…" rows={3} required style={{ fontFamily: "var(--font-body)" }} />
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button className="btn btn-primary" disabled={busy}>{busy ? "Posting…" : "Post question"}</button>
      </div>
    </form>
  );
}
