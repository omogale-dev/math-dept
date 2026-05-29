import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getMe, isStaff } from "@/lib/auth";
import { ThreadView } from "@/components/ThreadView";

export default async function ThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user, role } = await getMe();
  if (!user) redirect("/login");

  const { data: d } = await supabase
    .from("discussions")
    .select("id, title, body, author_id, accepted_answer_id, author:profiles(full_name)")
    .eq("id", id)
    .single();

  if (!d) notFound();

  const { data: replies } = await supabase
    .from("replies")
    .select("id, body, created_at, author_id, author:profiles(full_name)")
    .eq("discussion_id", id)
    .order("created_at", { ascending: true });

  const authorObj = Array.isArray(d.author) ? d.author[0] : d.author;
  const canAccept = d.author_id === user.id || isStaff(role);

  return (
    <div className="rise" style={{ display: "grid", gap: "1rem" }}>
      <Link href="/dashboard/discussions" style={{ color: "var(--text-faint)", fontSize: "0.85rem", textDecoration: "none" }}>← All discussions</Link>
      <div className="glass" style={{ padding: "1.4rem" }}>
        <h1 style={{ margin: "0 0 0.6rem", fontSize: "1.4rem" }}>{d.title}</h1>
        <p style={{ margin: "0 0 0.6rem", color: "var(--text-dim)", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{d.body}</p>
        <span style={{ color: "var(--text-faint)", fontSize: "0.8rem" }}>asked by {authorObj?.full_name ?? "Someone"}</span>
      </div>
      <ThreadView
        discussionId={d.id}
        replies={replies ?? []}
        acceptedId={d.accepted_answer_id}
        canAccept={canAccept}
        userId={user.id}
      />
    </div>
  );
}
