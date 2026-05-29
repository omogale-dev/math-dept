"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type User = { id: string; full_name: string | null; role: string };

export function UsersAdmin({ users, meId }: { users: User[]; meId: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function setRole(id: string, role: string) {
    setBusyId(id);
    const { error } = await supabase.from("profiles").update({ role }).eq("id", id);
    setBusyId(null);
    if (error) return alert(error.message);
    router.refresh();
  }

  return (
    <div className="glass" style={{ padding: "0.5rem" }}>
      {users.map((u) => (
        <div key={u.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", padding: "0.7rem 0.9rem", borderBottom: "1px solid var(--border)" }}>
          <span style={{ fontSize: "0.9rem" }}>
            {u.full_name ?? u.id.slice(0, 8)}{u.id === meId && <span style={{ color: "var(--text-faint)" }}> (you)</span>}
          </span>
          <select
            className="field"
            style={{ maxWidth: 140 }}
            value={u.role}
            disabled={busyId === u.id || u.id === meId}
            onChange={(e) => setRole(u.id, e.target.value)}
          >
            <option value="student">student</option>
            <option value="faculty">faculty</option>
            <option value="admin">admin</option>
          </select>
        </div>
      ))}
    </div>
  );
}
