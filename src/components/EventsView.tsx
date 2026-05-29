"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type EventRow = {
  id: string;
  title: string;
  description: string | null;
  event_date: string | null;
  location: string | null;
  banner_path: string | null;
  registration_url: string | null;
};

export function EventsView({ events, staff }: { events: EventRow[]; staff: boolean }) {
  const router = useRouter();
  const supabase = createClient();
  const [busy, setBusy] = useState(false);

  function banner(path: string | null) {
    return path ? supabase.storage.from("banners").getPublicUrl(path).data.publicUrl : null;
  }

  async function create(formData: FormData) {
    setBusy(true);
    let bannerPath: string | null = null;
    const file = formData.get("banner") as File;
    if (file && file.size > 0) {
      const path = `${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`;
      const up = await supabase.storage.from("banners").upload(path, file);
      if (up.error) { setBusy(false); return alert(up.error.message); }
      bannerPath = path;
    }
    const date = String(formData.get("event_date") || "");
    const { error } = await supabase.from("events").insert({
      title: String(formData.get("title")),
      description: String(formData.get("description") || ""),
      event_date: date ? new Date(date).toISOString() : null,
      location: String(formData.get("location") || ""),
      registration_url: String(formData.get("registration_url") || ""),
      banner_path: bannerPath,
    });
    setBusy(false);
    if (error) return alert(error.message);
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Delete this event?")) return;
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) return alert(error.message);
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {staff && (
        <form action={create} className="glass" style={{ padding: "1.1rem", display: "grid", gap: "0.6rem" }}>
          <strong style={{ fontSize: "1rem" }}>Create event</strong>
          <div style={{ display: "grid", gap: "0.6rem", gridTemplateColumns: "repeat(auto-fit, minmax(140px,1fr))" }}>
            <input name="title" className="field" placeholder="Title" required />
            <input name="event_date" type="datetime-local" className="field" />
            <input name="location" className="field" placeholder="Location" />
            <input name="registration_url" className="field" placeholder="Registration link (optional)" />
          </div>
          <textarea name="description" className="field" placeholder="Description" rows={2} style={{ fontFamily: "var(--font-body)" }} />
          <label className="label">Banner (optional)</label>
          <input name="banner" type="file" accept="image/*" className="field" />
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Create"}</button>
          </div>
        </form>
      )}

      {events.length === 0 ? (
        <div className="glass" style={{ padding: "2rem", textAlign: "center", color: "var(--text-dim)" }}>No events yet.</div>
      ) : (
        <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(260px,1fr))" }}>
          {events.map((e) => {
            const img = banner(e.banner_path);
            return (
              <article key={e.id} className="glass" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
                {img && <img src={img} alt="" style={{ width: "100%", height: 130, objectFit: "cover" }} />}
                <div style={{ padding: "1.1rem", display: "grid", gap: "0.45rem" }}>
                  <strong style={{ fontSize: "1.05rem" }}>{e.title}</strong>
                  {e.event_date && <span style={{ fontSize: "0.82rem", color: "var(--violet)" }}>{new Date(e.event_date).toLocaleString()}</span>}
                  {e.location && <span style={{ fontSize: "0.82rem", color: "var(--text-faint)" }}>{e.location}</span>}
                  {e.description && <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--text-dim)", lineHeight: 1.5 }}>{e.description}</p>}
                  <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.3rem" }}>
                    {e.registration_url && <a href={e.registration_url} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ padding: "0.4rem 0.8rem", fontSize: "0.8rem" }}>Register</a>}
                    {staff && <button onClick={() => remove(e.id)} className="btn btn-ghost" style={{ padding: "0.4rem 0.8rem", fontSize: "0.8rem" }}>Delete</button>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
