import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/Logo";
import { SignOutButton } from "@/components/SignOutButton";

const NAV = [
  { label: "Home", href: "/dashboard", ready: true },
  { label: "Notices", href: "/dashboard/notices", ready: true },
  { label: "Timetable", href: "/dashboard/timetable", ready: true },
  { label: "Notes", href: "/dashboard/notes", ready: true },
  { label: "Assignments", href: "/dashboard/assignments", ready: true },
  { label: "Discussions", href: "/dashboard/discussions", ready: true },
  { label: "Attendance", href: "/dashboard/attendance", ready: true },
  { label: "Events", href: "/dashboard/events", ready: true },
  { label: "Profile", href: "/dashboard/profile", ready: true },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  const name = profile?.full_name ?? user.email ?? "Member";
  const role = (profile?.role ?? "student") as "student" | "faculty" | "admin";

  return (
    <div style={{ position: "relative", zIndex: 1, display: "grid", gridTemplateColumns: "minmax(0, 1fr)", minHeight: "100dvh" }}>
      <header
        className="glass"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          borderRadius: 0,
          borderLeft: "none",
          borderRight: "none",
          borderTop: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0.75rem clamp(1rem, 4vw, 2rem)",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <Logo size={30} />
          <strong className="font-display" style={{ fontSize: "0.98rem" }}>MathDept Connect</strong>
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
          <span style={{ textAlign: "right", lineHeight: 1.15 }}>
            <span style={{ display: "block", fontSize: "0.85rem", fontWeight: 600 }}>{name}</span>
            <span className={`badge badge-${role}`} style={{ marginTop: 2 }}>{role}</span>
          </span>
          <SignOutButton />
        </span>
      </header>

      <div className="dash-grid">
        <nav className="glass dash-nav">
          {NAV.map((item) =>
            item.ready ? (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0.6rem 0.8rem",
                  borderRadius: "0.7rem",
                  fontSize: "0.9rem",
                  color: "var(--text)",
                  fontWeight: 600,
                  textDecoration: "none",
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                }}
              >
                {item.label}
              </Link>
            ) : (
              <span
                key={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0.6rem 0.8rem",
                  borderRadius: "0.7rem",
                  fontSize: "0.9rem",
                  color: "var(--text-faint)",
                  fontWeight: 500,
                }}
              >
                {item.label}
                <span style={{ fontSize: "0.62rem", color: "var(--text-faint)", border: "1px solid var(--border)", padding: "0.1rem 0.35rem", borderRadius: 6 }}>soon</span>
              </span>
            )
          )}
          {role === "admin" && (
            <Link
              href="/dashboard/admin/users"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0.6rem 0.8rem",
                borderRadius: "0.7rem",
                fontSize: "0.9rem",
                color: "#fda4af",
                fontWeight: 600,
                textDecoration: "none",
                background: "rgba(251,113,133,0.08)",
                border: "1px solid var(--border)",
                marginTop: 4,
              }}
            >
              Users
            </Link>
          )}
        </nav>

        <main style={{ minWidth: 0 }}>{children}</main>
      </div>
    </div>
  );
}
