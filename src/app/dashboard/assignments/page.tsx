import { redirect } from "next/navigation";
import { getMe, isStaff } from "@/lib/auth";
import { AssignmentsView } from "@/components/AssignmentsView";

export default async function AssignmentsPage() {
  const { supabase, user, role } = await getMe();
  if (!user) redirect("/login");
  const staff = isStaff(role);

  const { data: assignments } = await supabase
    .from("assignments")
    .select("id, subject, title, description, due_date")
    .order("due_date", { ascending: true, nullsFirst: false });

  const submissionQuery = supabase
    .from("submissions")
    .select("id, assignment_id, student_id, file_path, grade, feedback, student:profiles(full_name)");

  const { data: submissions } = staff
    ? await submissionQuery
    : await submissionQuery.eq("student_id", user.id);

  return (
    <div className="rise" style={{ display: "grid", gap: "1.25rem" }}>
      <div>
        <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.6rem" }}>Assignments</h1>
        <p style={{ margin: 0, color: "var(--text-dim)", fontSize: "0.95rem" }}>
          {staff ? "Create assignments and grade submissions." : "Submit your work and track grades."}
        </p>
      </div>
      <AssignmentsView
        assignments={assignments ?? []}
        submissions={submissions ?? []}
        staff={staff}
        userId={user.id}
      />
    </div>
  );
}
