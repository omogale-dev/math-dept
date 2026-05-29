"use client";

import { useActionState, useEffect, useRef } from "react";
import { createNotice, type NoticeState } from "@/app/dashboard/notices/actions";

const empty: NoticeState = {};

export function NoticeForm() {
  const [state, action, pending] = useActionState(createNotice, empty);
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the form after a successful post.
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  return (
    <form ref={formRef} action={action} className="glass" style={{ padding: "1.25rem", display: "grid", gap: "0.75rem" }}>
      <strong style={{ fontSize: "1rem" }}>Post a notice</strong>
      <input
        name="title"
        className="field"
        placeholder="Title — e.g. Mid-sem timetable released"
        maxLength={140}
      />
      <textarea
        name="body"
        className="field"
        placeholder="Write the announcement…"
        rows={3}
        style={{ resize: "vertical", fontFamily: "var(--font-body)" }}
      />
      {state.error && (
        <p style={{ color: "var(--danger)", fontSize: "0.85rem", margin: 0 }}>{state.error}</p>
      )}
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Posting…" : "Post notice"}
        </button>
      </div>
    </form>
  );
}
