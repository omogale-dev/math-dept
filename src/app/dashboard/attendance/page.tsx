import { redirect } from "next/navigation";
import { getMe, isStaff } from "@/lib/auth";
import { AttendanceAdmin } from "@/components/AttendanceAdmin";

export default async function AttendancePage() {
  const { supabase, user, role } = await getMe();
  if (!user) redirect("/login");
  const staff = isStaff(role);

  if (staff) {
    const [{ data: students }, { data: records }] = await Promise.all([
      supabase.from("profiles").select("id, full_name").eq("role", "student").order("full_name"),
      supabase.from("attendance").select("id, student_id, subject, attended, total, student:profiles(full_name)").order("subject"),
    ]);
    return (
      <div className="rise" style={{ display: "grid", gap: "1.25rem" }}>
        <div>
          <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.6rem" }}>Attendance</h1>
          <p style={{ margin: 0, color: "var(--text-dim)", fontSize: "0.95rem" }}>Record and review per-subject attendance.</p>
        </div>
        <AttendanceAdmin students={students ?? []} records={records ?? []} userId={user.id} />
      </div>
    );
  }

  const { data } = await supabase
    .from("attendance")
    .select("id, subject, attended, total")
    .eq("student_id", user.id)
    .order("subject");

  const rows = data ?? [];

  return (
    <div className="rise" style={{ display: "grid", gap: "1.25rem" }}>
      <div>
        <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.6rem" }}>Attendance</h1>
        <p style={{ margin: 0, color: "var(--text-dim)", fontSize: "0.95rem" }}>Your attendance by subject. Below 75% is flagged.</p>
      </div>
      {rows.length === 0 ? (
        <div className="glass" style={{ padding: "2rem", textAlign: "center", color: "var(--text-dim)" }}>No attendance recorded yet.</div>
      ) : (
        <div style={{ display: "grid", gap: "0.85rem" }}>
          {rows.map((r) => {
            const pct = r.total > 0 ? Math.round((r.attended / r.total) * 100) : 0;
            const low = pct < 75;
            return (
              <div key={r.id} className="glass" style={{ padding: "1.1rem 1.25rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <strong>{r.subject}</strong>
                  <span style={{ color: low ? "var(--danger)" : "var(--ok)", fontWeight: 700 }}>{pct}%</span>
                </div>
                <div style={{ height: 8, borderRadius: 999, background: "rgba(0,0,0,0.3)", overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: low ? "var(--danger)" : "linear-gradient(90deg, var(--violet), var(--blue))" }} />
                </div>
                <span style={{ fontSize: "0.8rem", color: "var(--text-faint)" }}>
                  {r.attended} of {r.total} classes{low ? " · below 75% — attendance shortage" : ""}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
