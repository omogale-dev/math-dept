import { createClient } from "@/lib/supabase/server";

export default async function DashboardHome() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user!.id)
    .single();

  const first = (profile?.full_name ?? "there").split(" ")[0];

  return (
    <div className="rise" style={{ display: "grid", gap: "1.25rem" }}>
      <div className="glass" style={{ padding: "1.75rem" }}>
        <h1 style={{ margin: "0 0 0.4rem", fontSize: "1.7rem" }}>
          Hey {first} 👋
        </h1>
        <p style={{ margin: 0, color: "var(--text-dim)", lineHeight: 1.6 }}>
          You&apos;re signed in to MathDept Connect. This is your home base — the
          features in the sidebar will switch on one by one as we build them.
        </p>
      </div>

      <div className="glass" style={{ padding: "1.5rem" }}>
        <h2 style={{ margin: "0 0 0.75rem", fontSize: "1.1rem" }}>Everything in one place</h2>
        <ul style={{ margin: 0, paddingLeft: "1.1rem", color: "var(--text-dim)", lineHeight: 1.8, fontSize: "0.95rem" }}>
          <li>Notices, timetable, notes, assignments, discussions, attendance and events</li>
          <li>Faculty post and grade; students submit, ask doubts and track attendance</li>
          <li>Admins manage roles under Users</li>
        </ul>
        <p style={{ marginTop: "1rem", marginBottom: 0, color: "var(--text-faint)", fontSize: "0.85rem" }}>
          Pick anything from the sidebar to get started.
        </p>
      </div>
    </div>
  );
}
