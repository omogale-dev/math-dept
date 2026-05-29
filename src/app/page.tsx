import Link from "next/link";
import { Logo } from "@/components/Logo";

const features = [
  { t: "Notices", d: "Pinned, important-flagged announcements — never lost in a chat group again." },
  { t: "Timetable", d: "Your weekly schedule with the running class highlighted." },
  { t: "Notes & Papers", d: "Subject-wise notes, past papers, syllabus and references." },
  { t: "Assignments", d: "Submit, track deadlines, and get graded in one place." },
  { t: "Discussions", d: "Ask doubts, get threaded answers, mark the accepted one." },
  { t: "Attendance", d: "Per-subject percentage with a warning under 75%." },
];

export default function Home() {
  return (
    <main style={{ position: "relative", zIndex: 1, maxWidth: 1040, margin: "0 auto", padding: "clamp(1.25rem, 4vw, 3rem)" }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "clamp(3rem, 10vw, 6rem)" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
          <Logo />
          <strong className="font-display" style={{ fontSize: "1.1rem", letterSpacing: "-0.01em" }}>MathDept Connect</strong>
        </span>
        <Link href="/login" className="btn btn-ghost" style={{ fontSize: "0.9rem" }}>Sign in</Link>
      </header>

      <section className="rise" style={{ textAlign: "center", marginBottom: "4rem" }}>
        <span className="badge badge-faculty" style={{ marginBottom: "1.25rem" }}>Mathematics Department</span>
        <h1 className="font-display" style={{ fontSize: "clamp(2.4rem, 8vw, 4.2rem)", lineHeight: 1.02, margin: "0 0 1.25rem" }}>
          One home for the<br /><span className="accent-text">whole department.</span>
        </h1>
        <p style={{ color: "var(--text-dim)", maxWidth: 560, margin: "0 auto 2rem", fontSize: "1.05rem", lineHeight: 1.6 }}>
          Notices, timetables, notes, assignments and doubts — together in one fast,
          modern place. No more scattered WhatsApp groups, lost PDFs, or missed deadlines.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/login" className="btn btn-primary" style={{ padding: "0.85rem 1.6rem" }}>Get started</Link>
          <a href="#features" className="btn btn-ghost" style={{ padding: "0.85rem 1.6rem" }}>See features</a>
        </div>
      </section>

      <section id="features" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem" }}>
        {features.map((f, i) => (
          <div key={f.t} className="glass rise" style={{ padding: "1.4rem", animationDelay: `${0.05 * i}s` }}>
            <h3 style={{ margin: "0 0 0.4rem", fontSize: "1.05rem" }}>{f.t}</h3>
            <p style={{ margin: 0, color: "var(--text-dim)", fontSize: "0.9rem", lineHeight: 1.5 }}>{f.d}</p>
          </div>
        ))}
      </section>

      <footer style={{ textAlign: "center", color: "var(--text-faint)", fontSize: "0.85rem", marginTop: "4rem" }}>
        Built for the department — sign in with your college email to begin.
      </footer>
    </main>
  );
}
