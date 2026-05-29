"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signIn, signUp, type AuthState } from "@/app/auth/actions";
import { Logo } from "@/components/Logo";

const empty: AuthState = {};

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const action = mode === "signin" ? signIn : signUp;
  const [state, formAction, pending] = useActionState(action, empty);

  return (
    <main
      style={{
        position: "relative",
        zIndex: 1,
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        padding: "1.5rem",
      }}
    >
      <div className="glass-strong glass glow rise" style={{ width: "100%", maxWidth: 420, padding: "2rem" }}>
        <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none", marginBottom: "1.5rem" }}>
          <Logo size={32} />
          <strong className="font-display" style={{ fontSize: "1rem" }}>MathDept Connect</strong>
        </Link>

        {/* tab switch */}
        <div style={{ display: "flex", background: "rgba(0,0,0,0.25)", border: "1px solid var(--border)", borderRadius: "0.85rem", padding: 4, marginBottom: "1.5rem" }}>
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className="btn"
              style={{
                flex: 1,
                padding: "0.55rem",
                fontSize: "0.9rem",
                background: mode === m ? "linear-gradient(100deg, var(--violet), var(--blue))" : "transparent",
                color: mode === m ? "white" : "var(--text-dim)",
                boxShadow: mode === m ? "0 8px 24px -10px rgba(99,102,241,0.7)" : "none",
              }}
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <h1 style={{ fontSize: "1.5rem", margin: "0 0 0.35rem" }}>
          {mode === "signin" ? "Welcome back" : "Join the department"}
        </h1>
        <p style={{ color: "var(--text-dim)", fontSize: "0.9rem", margin: "0 0 1.5rem" }}>
          {mode === "signin"
            ? "Sign in to your account to continue."
            : "Create an account with your college email."}
        </p>

        <form action={formAction} style={{ display: "grid", gap: "0.9rem" }}>
          {mode === "signup" && (
            <div style={{ display: "grid", gap: "0.4rem" }}>
              <label className="label" htmlFor="full_name">Full name</label>
              <input id="full_name" name="full_name" className="field" placeholder="Ada Lovelace" autoComplete="name" />
            </div>
          )}
          <div style={{ display: "grid", gap: "0.4rem" }}>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" className="field" placeholder="you@college.edu" autoComplete="email" required />
          </div>
          <div style={{ display: "grid", gap: "0.4rem" }}>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" name="password" type="password" className="field" placeholder="••••••••" autoComplete={mode === "signin" ? "current-password" : "new-password"} required minLength={6} />
          </div>

          {state.error && (
            <p style={{ color: "var(--danger)", fontSize: "0.85rem", margin: 0, background: "rgba(251,113,133,0.1)", border: "1px solid rgba(251,113,133,0.25)", padding: "0.6rem 0.75rem", borderRadius: "0.65rem" }}>
              {state.error}
            </p>
          )}
          {state.message && (
            <p style={{ color: "var(--ok)", fontSize: "0.85rem", margin: 0, background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.25)", padding: "0.6rem 0.75rem", borderRadius: "0.65rem" }}>
              {state.message}
            </p>
          )}

          <button type="submit" className="btn btn-primary" disabled={pending} style={{ marginTop: "0.25rem", padding: "0.8rem" }}>
            {pending ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>
      </div>
    </main>
  );
}
