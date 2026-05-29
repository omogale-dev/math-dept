"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Reply = {
  id: string;
  body: string;
  created_at: string;
  author_id: string;
  author: { full_name: string | null } | { full_name: string | null }[] | null;
};

function name(r: Reply) {
  const a = Array.isArray(r.author) ? r.author[0] : r.author;
  return a?.full_name ?? "Someone";
}

export function ThreadView({
  discussionId,
  replies,
  acceptedId,
  canAccept,
  userId,
}: {
  discussionId: string;
  replies: Reply[];
  acceptedId: string | null;
  canAccept: boolean;
  userId: string;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [busy, setBusy] = useState(false);

  async function reply(formData: FormData) {
    setBusy(true);
    const { error } = await supabase.from("replies").insert({
      discussion_id: discussionId,
      body: String(formData.get("body")),
      author_id: userId,
    });
    setBusy(false);
    if (error) return alert(error.message);
    (document.getElementById("reply-form") as HTMLFormElement)?.reset();
    router.refresh();
  }

  async function accept(replyId: string) {
    const { error } = await supabase.from("discussions").update({ accepted_answer_id: replyId }).eq("id", discussionId);
    if (error) return alert(error.message);
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: "0.85rem" }}>
      <h2 style={{ margin: "0.5rem 0 0", fontSize: "1.05rem" }}>{replies.length} {replies.length === 1 ? "reply" : "replies"}</h2>
      {replies.map((r) => {
        const accepted = r.id === acceptedId;
        return (
          <div key={r.id} className={accepted ? "glass glow" : "glass"} style={{ padding: "1rem 1.25rem", border: accepted ? "1px solid rgba(52,211,153,0.4)" : undefined }}>
            <p style={{ margin: "0 0 0.5rem", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{r.body}</p>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontSize: "0.8rem", color: "var(--text-faint)" }}>
              <span>{name(r)}</span>
              {accepted && <span className="badge" style={{ color: "var(--ok)", background: "rgba(52,211,153,0.12)" }}>accepted</span>}
              {canAccept && !accepted && (
                <button onClick={() => accept(r.id)} className="btn btn-ghost" style={{ padding: "0.2rem 0.55rem", fontSize: "0.72rem" }}>Mark accepted</button>
              )}
            </div>
          </div>
        );
      })}

      <form id="reply-form" action={reply} className="glass" style={{ padding: "1rem", display: "grid", gap: "0.6rem" }}>
        <textarea name="body" className="field" placeholder="Write a reply…" rows={3} required style={{ fontFamily: "var(--font-body)" }} />
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button className="btn btn-primary" disabled={busy}>{busy ? "Posting…" : "Reply"}</button>
        </div>
      </form>
    </div>
  );
}
