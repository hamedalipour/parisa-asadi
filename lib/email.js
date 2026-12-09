// ارسال ایمیل (SMTP کافه‌پنل/میهن وب‌هاست) + صف ایمیل در دیتابیس وقتی SMTP تنظیم نیست
import nodemailer from "nodemailer";
import { query } from "./db";
import { faDate } from "./format";

function getTransport() {
  if (!process.env.SMTP_HOST) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE ?? "1") === "1",
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || "" }
      : undefined,
  });
}

export async function sendMail({ to, subject, text }) {
  if (!to) return { skipped: true };
  const transport = getTransport();
  if (!transport) {
    await query(
      "INSERT INTO email_outbox (to_email, subject, body, status) VALUES (?, ?, ?, 'pending')",
      [to, subject, text]
    );
    return { queued: true };
  }
  try {
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
    });
    await query(
      "INSERT INTO email_outbox (to_email, subject, body, status, sent_at) VALUES (?, ?, ?, 'sent', UTC_TIMESTAMP())",
      [to, subject, text]
    );
    return { sent: true };
  } catch (e) {
    console.error("email error:", e.message);
    await query(
      "INSERT INTO email_outbox (to_email, subject, body, status, error) VALUES (?, ?, ?, 'failed', ?)",
      [to, subject, text, String(e.message).slice(0, 400)]
    );
    return { failed: true };
  }
}

// ایمیل لینک جلسه‌های یک دورهٔ خریداری‌شده
export async function sendCourseAccessEmail(user, course) {
  if (!user?.email) return { skipped: true };
  const sessions = await query(
    "SELECT * FROM course_sessions WHERE course_id = ? ORDER BY starts_at IS NULL, starts_at ASC, id ASC",
    [course.id]
  );
  const lines = sessions.length
    ? sessions
        .map((s) => `• ${s.title}${s.starts_at ? ` — ${faDate(s.starts_at)}` : ""}\n  ${s.join_url}`)
        .join("\n")
    : "لینک جلسه‌ها به‌زودی در پروفایل شما در سایت قرار می‌گیرد.";
  const text = [
    `سلام ${user.name || ""} عزیز،`,
    "",
    `خرید «${course.title}» با موفقیت ثبت شد. ✅`,
    "",
    "لینک جلسه‌ها:",
    lines,
    "",
    "همیشه از پروفایل خود در سایت هم می‌توانید این لینک‌ها را ببینید.",
    "",
    "پریسا اسدی",
  ].join("\n");
  return sendMail({ to: user.email, subject: `دسترسی شما به ${course.title}`, text });
}

// اطلاع‌رسانی یک رزرو جدید به مدیر
export async function notifyAdminBooking(booking) {
  const to = process.env.ADMIN_EMAIL;
  if (!to) return { skipped: true };
  const text = [
    "یک درخواست رزرو نوبت جدید ثبت شد:",
    `نام: ${booking.name}`,
    `تلفن: ${booking.phone}`,
    `خدمت: ${booking.service || "—"}`,
    `تاریخ پیشنهادی: ${booking.preferred_date || "—"}`,
    `توضیحات: ${booking.message || "—"}`,
  ].join("\n");
  return sendMail({ to, subject: "رزرو نوبت جدید در سایت", text });
}

// تلاش مجدد برای ارسال یک ایمیل صف‌شده (از پنل مدیریت)
export async function retryOutboxEmail(id) {
  const row = (await query("SELECT * FROM email_outbox WHERE id = ? LIMIT 1", [id]))[0];
  if (!row) return;
  const transport = getTransport();
  if (!transport) {
    await query("UPDATE email_outbox SET error = ? WHERE id = ?", ["SMTP روی هاست تنظیم نشده است.", id]);
    return;
  }
  try {
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: row.to_email,
      subject: row.subject,
      text: row.body,
    });
    await query("UPDATE email_outbox SET status = 'sent', sent_at = UTC_TIMESTAMP(), error = NULL WHERE id = ?", [id]);
  } catch (e) {
    await query("UPDATE email_outbox SET status = 'failed', error = ? WHERE id = ?", [String(e.message).slice(0, 400), id]);
  }
}
