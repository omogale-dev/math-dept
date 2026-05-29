"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type NoticeState = { error?: string; ok?: boolean };

export async function createNotice(
  _prev: NoticeState,
  formData: FormData
): Promise<NoticeState> {
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();

  if (!title) return { error: "Please add a title." };
  if (!body) return { error: "Please write the notice." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You need to be signed in to post." };

  const { error } = await supabase
    .from("notices")
    .insert({ author_id: user.id, title, body });

  if (error) return { error: error.message };

  revalidatePath("/dashboard/notices");
  return { ok: true };
}
