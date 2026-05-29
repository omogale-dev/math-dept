import { getMe, isStaff } from "@/lib/auth";
import { EventsView } from "@/components/EventsView";

export default async function EventsPage() {
  const { supabase, role } = await getMe();
  const { data } = await supabase
    .from("events")
    .select("id, title, description, event_date, location, banner_path, registration_url")
    .order("event_date", { ascending: true, nullsFirst: false });

  return (
    <div className="rise" style={{ display: "grid", gap: "1.25rem" }}>
      <div>
        <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.6rem" }}>Events</h1>
        <p style={{ margin: 0, color: "var(--text-dim)", fontSize: "0.95rem" }}>Seminars, workshops and department happenings.</p>
      </div>
      <EventsView events={data ?? []} staff={isStaff(role)} />
    </div>
  );
}
