import { createClient } from "@/lib/supabase/server";

export type Role = "student" | "faculty" | "admin";

// Fetches the signed-in user plus their profile (name + role) for use in pages.
export async function getMe() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, user: null, role: "student" as Role, name: "" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  return {
    supabase,
    user,
    role: (profile?.role ?? "student") as Role,
    name: profile?.full_name ?? user.email ?? "Member",
  };
}

export function isStaff(role: Role) {
  return role === "faculty" || role === "admin";
}
