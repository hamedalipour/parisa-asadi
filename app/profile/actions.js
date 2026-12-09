"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearSessionCookie, getSessionUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { cleanText, normalizeEmail } from "@/lib/validate";

export async function updateProfile(formData) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/profile");

  const name = cleanText(formData.get("name"), 120);
  const emailRaw = cleanText(formData.get("email"), 190);
  const email = emailRaw ? normalizeEmail(emailRaw) : null;
  if (emailRaw && !email) redirect("/profile?error=email");

  await query("UPDATE users SET name = ?, email = ? WHERE id = ?", [name || null, email, user.id]);
  revalidatePath("/profile");
  redirect("/profile?saved=1");
}

export async function logoutAction() {
  clearSessionCookie();
  redirect("/");
}
