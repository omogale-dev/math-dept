import Link from "next/link";
import { redirect } from "next/navigation";
import { getMe } from "@/lib/auth";
import { DiscussionForm } from "@/components/DiscussionForm";

type Row = {
  id: string;
  title: string;
  created_at: string;
  accepted_answer_id: string | null;
  author: { full_name: string | null } | { full_name: string | null }[] | null;
};

function name(r: Row) {
  const a = Array.isArray(r.author) ? r.author[0] : r.author;
  return a?.full_name ?? "Someone";
}

export default async function DiscussionsPage() {
  const { supabase, user } = await getMe();
  if (!user) redirect("/login");

  const { data } = await supabase
    .from("discussions")
    .select("id, title, created_at, accepted_answer_id, author:profiles(full_name)")
    .order("created_at", { ascending: false });

  const rows = (data ?? []) as Row[];

  return (
    <div className="rise" style={{ display: "grid", gap: "1.25rem" }}>
      <div>
        <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.6rem" }}>Discussions</h1>
        <p style={{ margin: 0, color: "var(--text-dim)", fontSize: "0.95rem" }}>Ask doubts, answer others, mark the best reply.</p>
      </div>

      <DiscussionForm userId={user.id} />

      <div style={{ display: "grid", gap: "0.6rem" }}>
        {rows.length === 0 && (
          <div className="glass" style={{ padding: "2rem", textAlign: "center", color: "var(--text-dim)" }}>No questions yet.</div>
        )}
        {rows.map((r) => (
          <Link key={r.id} href={`/dashboard/discussions/${r.id}`} className="glass"
            style={{ padding: "1rem 1.25rem", textDecoration: "none", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
            <span>
              <strong style={{ fontSize: "1rem" }}>{r.title}</strong>
              <span style={{ display: "block", color: "var(--text-faint)", fontSize: "0.78rem" }}>by {name(r)}</span>
            </span>
            {r.accepted_answer_id && <span className="badge badge-faculty">answered</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}
