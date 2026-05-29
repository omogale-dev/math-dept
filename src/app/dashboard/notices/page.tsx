import { NoticeForm } from "@/components/NoticeForm";
import { getMe, isStaff } from "@/lib/auth";

type Author = { full_name: string | null; role: string | null };
type Notice = {
  id: string;
  title: string;
  body: string;
  created_at: string;
  author: Author | Author[] | null;
};

function authorOf(n: Notice): Author {
  const a = Array.isArray(n.author) ? n.author[0] : n.author;
  return a ?? { full_name: "Someone", role: "student" };
}

function timeAgo(iso: string) {
  const seconds = (Date.now() - new Date(iso).getTime()) / 1000;
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}

export default async function NoticesPage() {
  const { supabase, role } = await getMe();
  const { data, error } = await supabase
    .from("notices")
    .select("id, title, body, created_at, author:profiles(full_name, role)")
    .order("created_at", { ascending: false });

  const notices = (data ?? []) as Notice[];

  return (
    <div className="rise" style={{ display: "grid", gap: "1.25rem" }}>
      <div>
        <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.6rem" }}>Notices</h1>
        <p style={{ margin: 0, color: "var(--text-dim)", fontSize: "0.95rem" }}>
          Department announcements, newest first.
        </p>
      </div>

      {isStaff(role) ? (
        <NoticeForm />
      ) : (
        <div className="glass" style={{ padding: "0.9rem 1.1rem", color: "var(--text-faint)", fontSize: "0.85rem" }}>
          Only faculty and admins can post notices.
        </div>
      )}

      {error && (
        <p style={{ color: "var(--danger)" }}>Couldn&apos;t load notices: {error.message}</p>
      )}

      {notices.length === 0 && !error ? (
        <div className="glass" style={{ padding: "2rem", textAlign: "center", color: "var(--text-dim)" }}>
          No notices yet — be the first to post one above.
        </div>
      ) : (
        <div style={{ display: "grid", gap: "0.85rem" }}>
          {notices.map((n) => {
            const a = authorOf(n);
            const role = (a.role ?? "student") as "student" | "faculty" | "admin";
            return (
              <article key={n.id} className="glass" style={{ padding: "1.25rem" }}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "1rem", marginBottom: "0.5rem" }}>
                  <h2 style={{ margin: 0, fontSize: "1.1rem" }}>{n.title}</h2>
                  <span style={{ color: "var(--text-faint)", fontSize: "0.78rem", whiteSpace: "nowrap" }}>{timeAgo(n.created_at)}</span>
                </div>
                <p style={{ margin: "0 0 0.85rem", color: "var(--text-dim)", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{n.body}</p>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.82rem", color: "var(--text-faint)" }}>
                  <span>{a.full_name ?? "Someone"}</span>
                  <span className={`badge badge-${role}`}>{role}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
