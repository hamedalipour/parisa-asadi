// ثبت درخواست رزرو نوبت از فرم سایت
import { query } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { notifyAdminBooking } from "@/lib/email";
import { cleanText, normalizePhone } from "@/lib/validate";
import { fail, ok, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const body = await readJson(req);
  const name = cleanText(body?.name, 120);
  const phone = normalizePhone(body?.phone);
  const service = cleanText(body?.service, 190);
  const preferredDate = cleanText(body?.date, 120);
  const message = cleanText(body?.msg, 2000);

  if (name.length < 2) return fail("نام و نام خانوادگی را وارد کنید.");
  if (!phone) return fail("شماره تماس معتبر نیست.");
  if (!message && !service) return fail("نوع خدمت یا توضیحات را وارد کنید.");

  const user = await getSessionUser();
  const r = await query(
    "INSERT INTO bookings (user_id, name, phone, service, preferred_date, message) VALUES (?, ?, ?, ?, ?, ?)",
    [user?.id || null, name, phone, service || null, preferredDate || null, message || null]
  );

  // اطلاع به مدیر (اگر SMTP تنظیم شده باشد؛ وگرنه در صف ایمیل می‌ماند)
  await notifyAdminBooking({ name, phone, service, preferred_date: preferredDate, message }).catch((e) =>
    console.error("booking notify:", e.message)
  );

  // اطلاع‌رسانی فوری با ربات بله (اگر تنظیم شده باشد)
  try {
    const { notifyOwner } = await import("@/app/lib/store");
    await notifyOwner(
      `🧾 درخواست نوبت جدید:\nنام: ${name}\nتلفن: ${phone}\nخدمت: ${service || "—"}\nتاریخ: ${preferredDate || "—"}\nتوضیح: ${message || "—"}`
    );
  } catch (e) {
    // ربات بله اختیاری است
  }

  return ok({ id: r.insertId });
}
