import { getMe, isStaff } from "@/lib/auth";
import { MaterialsView } from "@/components/MaterialsView";

export default async function NotesPage() {
  const { supabase, role } = await getMe();
  const { data } = await supabase
    .from("materials")
    .select("id, subject, category, title, file_path, created_at")
    .order("subject");

  return (
    <div className="rise" style={{ display: "grid", gap: "1.25rem" }}>
      <div>
        <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.6rem" }}>Notes &amp; Materials</h1>
        <p style={{ margin: 0, color: "var(--text-dim)", fontSize: "0.95rem" }}>
          Notes, past papers, references and syllabus — grouped by subject.
        </p>
      </div>
      <MaterialsView materials={data ?? []} staff={isStaff(role)} />
    </div>
  );
}
