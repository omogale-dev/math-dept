import { getMe, isStaff } from "@/lib/auth";
import { TimetableView } from "@/components/TimetableView";

export default async function TimetablePage() {
  const { supabase, role } = await getMe();
  const { data } = await supabase
    .from("timetable_entries")
    .select("id, day_of_week, start_time, end_time, subject, room, faculty")
    .order("start_time");

  return (
    <div className="rise" style={{ display: "grid", gap: "1.25rem" }}>
      <div>
        <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.6rem" }}>Timetable</h1>
        <p style={{ margin: 0, color: "var(--text-dim)", fontSize: "0.95rem" }}>
          Weekly schedule — the class running right now is highlighted.
        </p>
      </div>
      <TimetableView entries={data ?? []} staff={isStaff(role)} />
    </div>
  );
}
