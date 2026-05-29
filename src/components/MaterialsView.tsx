"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Material = {
  id: string;
  subject: string;
  category: string;
  title: string;
  file_path: string;
  created_at: string;
};

const CATS: Record<string, string> = {
  notes: "Notes",
  pyq: "Past papers",
  reference: "Reference",
  syllabus: "Syllabus",
};

export function MaterialsView({ materials, staff }: { materials: Material[]; staff: boolean }) {
  const router = useRouter();
  const supabase = createClient();
  const [busy, setBusy] = useState(false);

  function urlFor(path: string) {
    return supabase.storage.from("materials").getPublicUrl(path).data.publicUrl;
  }

  async function upload(formData: FormData) {
    const file = formData.get("file") as File;
    if (!file || file.size === 0) return alert("Pick a file.");
    setBusy(true);
    const path = `${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`;
    const up = await supabase.storage.from("materials").upload(path, file);
    if (up.error) { setBusy(false); return alert(up.error.message); }
    const { error } = await supabase.from("materials").insert({
      subject: String(formData.get("subject")),
      category: String(formData.get("category")),
      title: String(formData.get("title")),
      file_path: path,
    });
    setBusy(false);
    if (error) return alert(error.message);
    router.refresh();
  }

  const subjects = [...new Set(materials.map((m) => m.subject))].sort();

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {staff && (
        <form action={upload} className="glass" style={{ padding: "1.1rem", display: "grid", gap: "0.6rem" }}>
          <strong style={{ fontSize: "1rem" }}>Upload material</strong>
          <div style={{ display: "grid", gap: "0.6rem", gridTemplateColumns: "repeat(auto-fit, minmax(140px,1fr))" }}>
            <input name="title" className="field" placeholder="Title" required />
            <input name="subject" className="field" placeholder="Subject" required />
            <select name="category" className="field" defaultValue="notes">
              {Object.entries(CATS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <input name="file" type="file" className="field" required />
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button className="btn btn-primary" disabled={busy}>{busy ? "Uploading…" : "Upload"}</button>
          </div>
        </form>
      )}

      {materials.length === 0 ? (
        <div className="glass" style={{ padding: "2rem", textAlign: "center", color: "var(--text-dim)" }}>
          No materials yet.
        </div>
      ) : (
        subjects.map((subject) => (
          <div key={subject} className="glass" style={{ padding: "1.1rem 1.25rem" }}>
            <h3 style={{ margin: "0 0 0.6rem", fontSize: "1rem" }}>{subject}</h3>
            <div style={{ display: "grid", gap: "0.4rem" }}>
              {materials.filter((m) => m.subject === subject).map((m) => (
                <a key={m.id} href={urlFor(m.file_path)} target="_blank" rel="noreferrer"
                   style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.55rem 0.8rem", borderRadius: "0.6rem", background: "rgba(0,0,0,0.2)", border: "1px solid var(--border)", textDecoration: "none", fontSize: "0.9rem" }}>
                  <span>{m.title}</span>
                  <span className="badge badge-student">{CATS[m.category] ?? m.category}</span>
                </a>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
