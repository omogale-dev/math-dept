import { redirect } from "next/navigation";
import { getMe } from "@/lib/auth";
import { UsersAdmin } from "@/components/UsersAdmin";

export default async function AdminUsersPage() {
  const { supabase, user, role } = await getMe();
  if (!user) redirect("/login");
  if (role !== "admin") redirect("/dashboard");

  const { data: users } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .order("full_name");

  return (
    <div className="rise" style={{ display: "grid", gap: "1.25rem" }}>
      <div>
        <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.6rem" }}>Users</h1>
        <p style={{ margin: 0, color: "var(--text-dim)", fontSize: "0.95rem" }}>
          Promote members to faculty or admin. (You can&apos;t change your own role here.)
        </p>
      </div>
      <UsersAdmin users={users ?? []} meId={user.id} />
    </div>
  );
}
