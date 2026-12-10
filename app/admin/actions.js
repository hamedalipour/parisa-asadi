"use server";

// عملیات پنل مدیریت
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { markOrderPaid } from "@/lib/orders";
import { retryOutboxEmail } from "@/lib/email";
import { cleanText, toInt } from "@/lib/validate";

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") redirect("/login?next=/admin");
  return user;
}

// زمان واردشده در فرم (وقت تهران) را به UTC تبدیل می‌کند
function tehranToUtc(local) {
  if (!local) return null;
  const withSec = local.length === 16 ? `${local}:00` : local;
  const d = new Date(`${withSec}+03:30`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 19).replace("T", " ");
}

export async function updateBookingStatus(formData) {
  await requireAdmin();
  const id = toInt(formData.get("id"));
  const status = String(formData.get("status") || "");
  const note = cleanText(formData.get("admin_note"), 500);
  if (!id || !["new", "contacted", "done", "cancelled"].includes(status)) return;
  await query("UPDATE bookings SET status = ?, admin_note = ? WHERE id = ?", [status, note || null, id]);
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  // بازگشت به همان صفحه تا جدول با دادهٔ تازه دوباره رندر شود
  redirect("/admin/bookings");
}

export async function markPaid(formData) {
  await requireAdmin();
  const id = toInt(formData.get("id"));
  if (!id) return;
  await markOrderPaid(id, { gateway: "manual" });
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  redirect("/admin/orders");
}

export async function addSession(formData) {
  await requireAdmin();
  const courseId = cleanText(formData.get("course_id"), 60);
  const title = cleanText(formData.get("title"), 190);
  const joinUrl = cleanText(formData.get("join_url"), 500);
  const startsAt = tehranToUtc(cleanText(formData.get("starts_at"), 30));
  const note = cleanText(formData.get("note"), 500);
  if (!courseId || !title || !joinUrl) return;
  await query(
    "INSERT INTO course_sessions (course_id, title, starts_at, join_url, note) VALUES (?, ?, ?, ?, ?)",
    [courseId, title, startsAt, joinUrl, note || null]
  );
  revalidatePath("/admin/courses");
  redirect("/admin/courses");
}

export async function deleteSession(formData) {
  await requireAdmin();
  const id = toInt(formData.get("id"));
  if (!id) return;
  await query("DELETE FROM course_sessions WHERE id = ?", [id]);
  revalidatePath("/admin/courses");
  redirect("/admin/courses");
}

export async function retryEmail(formData) {
  await requireAdmin();
  const id = toInt(formData.get("id"));
  if (!id) return;
  await retryOutboxEmail(id);
  revalidatePath("/admin/emails");
  redirect("/admin/emails");
}
