"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Student = { id: string; full_name: string | null };
type Record = {
  id: string;
  student_id: string;
  subject: string;
  attended: number;
  total: number;
  student?: { full_name: string | null } | { full_name: string | null }[] | null;
};

function sName(r: Record) {
  const a = Array.isArray(r.student) ? r.student[0] : r.student;
  return a?.full_name ?? "Student";
}

export function AttendanceAdmin({ students, records, userId }: { students: Student[]; records: Record[]; userId: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [busy, setBusy] = useState(false);

  async function save(formData: FormData) {
    setBusy(true);
    const { error } = await supabase.from("attendance").upsert(
      {
        student_id: String(formData.get("student_id")),
        subject: String(formData.get("subject")),
        attended: Number(formData.get("attended")),
        total: Number(formData.get("total")),
        updated_by: userId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "student_id,subject" }
    );
    setBusy(false);
    if (error) return alert(error.message);
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <form action={save} className="glass" style={{ padding: "1.1rem", display: "grid", gap: "0.6rem" }}>
        <strong style={{ fontSize: "1rem" }}>Set attendance</strong>
        <div style={{ display: "grid", gap: "0.6rem", gridTemplateColumns: "repeat(auto-fit, minmax(120px,1fr))" }}>
          <select name="student_id" className="field" required defaultValue="">
            <option value="" disabled>Student…</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.full_name ?? s.id.slice(0, 8)}</option>)}
          </select>
          <input name="subject" className="field" placeholder="Subject" required />
          <input name="attended" type="number" min="0" className="field" placeholder="Attended" required />
          <input name="total" type="number" min="0" className="field" placeholder="Total classes" required />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        </div>
      </form>

      <div className="glass" style={{ padding: "1.1rem 1.25rem", display: "grid", gap: "0.5rem" }}>
        <strong style={{ fontSize: "0.95rem" }}>All records</strong>
        {records.length === 0 && <span style={{ color: "var(--text-faint)", fontSize: "0.85rem" }}>None yet.</span>}
        {records.map((r) => {
          const pct = r.total > 0 ? Math.round((r.attended / r.total) * 100) : 0;
          return (
            <div key={r.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", padding: "0.35rem 0" }}>
              <span>{sName(r)} · {r.subject}</span>
              <span style={{ color: pct < 75 ? "var(--danger)" : "var(--ok)" }}>{r.attended}/{r.total} · {pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
