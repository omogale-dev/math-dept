"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Entry = {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  subject: string;
  room: string | null;
  faculty: string | null;
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function nowParts() {
  const d = new Date();
  const js = d.getDay(); // 0=Sun
  const day = js === 0 ? 7 : js;
  const t = d.toTimeString().slice(0, 8); // HH:MM:SS
  return { day, t };
}

export function TimetableView({ entries, staff }: { entries: Entry[]; staff: boolean }) {
  const router = useRouter();
  const supabase = createClient();
  const [busy, setBusy] = useState(false);
  const { day: today, t: now } = nowParts();

  async function add(formData: FormData) {
    setBusy(true);
    const { error } = await supabase.from("timetable_entries").insert({
      day_of_week: Number(formData.get("day_of_week")),
      start_time: String(formData.get("start_time")),
      end_time: String(formData.get("end_time")),
      subject: String(formData.get("subject")),
      room: String(formData.get("room") || ""),
      faculty: String(formData.get("faculty") || ""),
    });
    setBusy(false);
    if (error) return alert(error.message);
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Delete this class?")) return;
    const { error } = await supabase.from("timetable_entries").delete().eq("id", id);
    if (error) return alert(error.message);
    router.refresh();
  }

  const byDay = (d: number) =>
    entries.filter((e) => e.day_of_week === d).sort((a, b) => a.start_time.localeCompare(b.start_time));

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {staff && (
        <form action={add} className="glass" style={{ padding: "1.1rem", display: "grid", gap: "0.6rem", gridTemplateColumns: "repeat(auto-fit, minmax(120px,1fr))", alignItems: "end" }}>
          <input name="subject" className="field" placeholder="Subject" required />
          <select name="day_of_week" className="field" defaultValue="1">
            {DAYS.map((d, i) => <option key={d} value={i + 1}>{d}</option>)}
          </select>
          <input name="start_time" type="time" className="field" required />
          <input name="end_time" type="time" className="field" required />
          <input name="room" className="field" placeholder="Room" />
          <input name="faculty" className="field" placeholder="Faculty" />
          <button className="btn btn-primary" disabled={busy}>{busy ? "Adding…" : "Add class"}</button>
        </form>
      )}

      <div style={{ display: "grid", gap: "0.85rem" }}>
        {DAYS.map((dname, i) => {
          const d = i + 1;
          const classes = byDay(d);
          if (classes.length === 0) return null;
          return (
            <div key={dname} className="glass" style={{ padding: "1rem 1.25rem" }}>
              <h3 style={{ margin: "0 0 0.6rem", fontSize: "0.95rem", color: d === today ? "var(--violet)" : "var(--text)" }}>
                {dname}{d === today && " · today"}
              </h3>
              <div style={{ display: "grid", gap: "0.4rem" }}>
                {classes.map((c) => {
                  const running = d === today && now >= c.start_time && now <= c.end_time;
                  return (
                    <div key={c.id} className={running ? "glow" : ""} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", padding: "0.6rem 0.8rem", borderRadius: "0.7rem", background: running ? "rgba(139,92,246,0.14)" : "rgba(0,0,0,0.2)", border: "1px solid var(--border)" }}>
                      <span>
                        <strong style={{ fontSize: "0.92rem" }}>{c.subject}</strong>
                        {running && <span className="badge badge-faculty" style={{ marginLeft: 8 }}>now</span>}
                        <span style={{ display: "block", color: "var(--text-faint)", fontSize: "0.78rem" }}>
                          {c.start_time.slice(0, 5)}–{c.end_time.slice(0, 5)}{c.room ? ` · ${c.room}` : ""}{c.faculty ? ` · ${c.faculty}` : ""}
                        </span>
                      </span>
                      {staff && <button onClick={() => remove(c.id)} className="btn btn-ghost" style={{ padding: "0.3rem 0.6rem", fontSize: "0.75rem" }}>Delete</button>}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        {entries.length === 0 && (
          <div className="glass" style={{ padding: "2rem", textAlign: "center", color: "var(--text-dim)" }}>
            No classes added yet.{staff ? " Add the first one above." : ""}
          </div>
        )}
      </div>
    </div>
  );
}
