import { redirect } from "next/navigation";
import { getMe } from "@/lib/auth";
import { ProfileForm } from "@/components/ProfileForm";

export default async function ProfilePage() {
  const { user, name, role } = await getMe();
  if (!user) redirect("/login");

  return (
    <div className="rise" style={{ display: "grid", gap: "1.25rem", maxWidth: 520 }}>
      <div>
        <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.6rem" }}>Profile &amp; Settings</h1>
        <p style={{ margin: 0, color: "var(--text-dim)", fontSize: "0.95rem" }}>Manage how you appear in the department.</p>
      </div>

      <ProfileForm userId={user.id} fullName={name} />

      <div className="glass" style={{ padding: "1.25rem", display: "grid", gap: "0.5rem", fontSize: "0.9rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--text-faint)" }}>Email</span><span>{user.email}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--text-faint)" }}>Role</span>
          <span className={`badge badge-${role}`}>{role}</span>
        </div>
        <p style={{ margin: "0.5rem 0 0", color: "var(--text-faint)", fontSize: "0.8rem" }}>
          Roles are assigned by an admin.
        </p>
      </div>
    </div>
  );
}
