"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Assignment = {
  id: string;
  subject: string;
  title: string;
  description: string | null;
  due_date: string | null;
};
type Submission = {
  id: string;
  assignment_id: string;
  student_id: string;
  file_path: string;
  grade: string | null;
  feedback: string | null;
  student?: { full_name: string | null } | { full_name: string | null }[] | null;
};

function studentName(s: Submission) {
  const a = Array.isArray(s.student) ? s.student[0] : s.student;
  return a?.full_name ?? "Student";
}

export function AssignmentsView({
  assignments,
  submissions,
  staff,
  userId,
}: {
  assignments: Assignment[];
  submissions: Submission[];
  staff: boolean;
  userId: string;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [busy, setBusy] = useState(false);

  async function createAssignment(formData: FormData) {
    setBusy(true);
    const due = String(formData.get("due_date") || "");
    const { error } = await supabase.from("assignments").insert({
      subject: String(formData.get("subject")),
      title: String(formData.get("title")),
      description: String(formData.get("description") || ""),
      due_date: due ? new Date(due).toISOString() : null,
    });
    setBusy(false);
    if (error) return alert(error.message);
    router.refresh();
  }

  async function submit(assignmentId: string, file: File) {
    if (!file || file.size === 0) return alert("Pick a file.");
    setBusy(true);
    const path = `${userId}/${assignmentId}-${file.name.replace(/[^\w.\-]/g, "_")}`;
    const up = await supabase.storage.from("submissions").upload(path, file, { upsert: true });
    if (up.error) { setBusy(false); return alert(up.error.message); }
    const { error } = await supabase
      .from("submissions")
      .upsert({ assignment_id: assignmentId, student_id: userId, file_path: path }, { onConflict: "assignment_id,student_id" });
    setBusy(false);
    if (error) return alert(error.message);
    router.refresh();
  }

  async function download(path: string) {
    const { data, error } = await supabase.storage.from("submissions").createSignedUrl(path, 60);
    if (error) return alert(error.message);
    window.open(data.signedUrl, "_blank");
  }

  async function grade(submissionId: string, formData: FormData) {
    setBusy(true);
    const { error } = await supabase
      .from("submissions")
      .update({
        grade: String(formData.get("grade") || ""),
        feedback: String(formData.get("feedback") || ""),
        graded_by: userId,
        graded_at: new Date().toISOString(),
      })
      .eq("id", submissionId);
    setBusy(false);
    if (error) return alert(error.message);
    router.refresh();
  }

  const mine = (id: string) => submissions.find((s) => s.assignment_id === id && s.student_id === userId);
  const forAssignment = (id: string) => submissions.filter((s) => s.assignment_id === id);

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {staff && (
        <form action={createAssignment} className="glass" style={{ padding: "1.1rem", display: "grid", gap: "0.6rem" }}>
          <strong style={{ fontSize: "1rem" }}>Create assignment</strong>
          <div style={{ display: "grid", gap: "0.6rem", gridTemplateColumns: "repeat(auto-fit, minmax(140px,1fr))" }}>
            <input name="title" className="field" placeholder="Title" required />
            <input name="subject" className="field" placeholder="Subject" required />
            <input name="due_date" type="datetime-local" className="field" />
          </div>
          <textarea name="description" className="field" placeholder="Description (optional)" rows={2} style={{ fontFamily: "var(--font-body)" }} />
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Create"}</button>
          </div>
        </form>
      )}

      {assignments.length === 0 ? (
        <div className="glass" style={{ padding: "2rem", textAlign: "center", color: "var(--text-dim)" }}>No assignments yet.</div>
      ) : (
        assignments.map((a) => {
          const my = mine(a.id);
          const subs = forAssignment(a.id);
          const overdue = a.due_date ? new Date(a.due_date) < new Date() : false;
          return (
            <article key={a.id} className="glass" style={{ padding: "1.25rem", display: "grid", gap: "0.6rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "baseline" }}>
                <h2 style={{ margin: 0, fontSize: "1.1rem" }}>{a.title}</h2>
                <span className="badge badge-student">{a.subject}</span>
              </div>
              {a.description && <p style={{ margin: 0, color: "var(--text-dim)", fontSize: "0.9rem", lineHeight: 1.5 }}>{a.description}</p>}
              {a.due_date && (
                <span style={{ fontSize: "0.8rem", color: overdue ? "var(--danger)" : "var(--text-faint)" }}>
                  Due {new Date(a.due_date).toLocaleString()}{overdue ? " · past due" : ""}
                </span>
              )}

              {!staff && (
                <div style={{ marginTop: "0.4rem", borderTop: "1px solid var(--border)", paddingTop: "0.7rem" }}>
                  {my ? (
                    <div style={{ fontSize: "0.85rem" }}>
                      <span className="badge badge-faculty">submitted</span>
                      {my.grade ? <span style={{ marginLeft: 10 }}>Grade: <strong>{my.grade}</strong>{my.feedback ? ` — ${my.feedback}` : ""}</span>
                                : <span style={{ marginLeft: 10, color: "var(--text-faint)" }}>awaiting grade</span>}
                      <label style={{ display: "block", marginTop: 8, color: "var(--text-faint)" }}>
                        Replace submission:
                        <input type="file" className="field" style={{ marginTop: 4 }}
                          onChange={(e) => e.target.files?.[0] && submit(a.id, e.target.files[0])} />
                      </label>
                    </div>
                  ) : (
                    <label style={{ fontSize: "0.85rem", color: "var(--text-dim)" }}>
                      Submit your work:
                      <input type="file" className="field" style={{ marginTop: 4 }} disabled={busy}
                        onChange={(e) => e.target.files?.[0] && submit(a.id, e.target.files[0])} />
                    </label>
                  )}
                </div>
              )}

              {staff && (
                <div style={{ marginTop: "0.4rem", borderTop: "1px solid var(--border)", paddingTop: "0.7rem" }}>
                  <strong style={{ fontSize: "0.85rem" }}>Submissions ({subs.length})</strong>
                  <div style={{ display: "grid", gap: "0.5rem", marginTop: "0.5rem" }}>
                    {subs.map((s) => (
                      <div key={s.id} style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--border)", borderRadius: "0.6rem", padding: "0.6rem 0.75rem" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                          <span style={{ fontSize: "0.88rem" }}>{studentName(s)}{s.grade ? ` · ${s.grade}` : ""}</span>
                          <button onClick={() => download(s.file_path)} className="btn btn-ghost" style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem" }}>Download</button>
                        </div>
                        <form action={(fd) => grade(s.id, fd)} style={{ display: "flex", gap: "0.4rem", marginTop: "0.5rem" }}>
                          <input name="grade" className="field" placeholder="Grade" defaultValue={s.grade ?? ""} style={{ maxWidth: 90 }} />
                          <input name="feedback" className="field" placeholder="Feedback" defaultValue={s.feedback ?? ""} />
                          <button className="btn btn-primary" disabled={busy} style={{ padding: "0.5rem 0.8rem", fontSize: "0.8rem" }}>Save</button>
                        </form>
                      </div>
                    ))}
                    {subs.length === 0 && <span style={{ color: "var(--text-faint)", fontSize: "0.82rem" }}>No submissions yet.</span>}
                  </div>
                </div>
              )}
            </article>
          );
        })
      )}
    </div>
  );
}
