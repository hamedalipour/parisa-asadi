// تأیید کد ورود و ساخت/ورود به حساب کاربری
import { verifyOtp } from "@/lib/otp";
import { isAdminPhone, getSessionUser, getUserById, publicUser, setSessionCookie } from "@/lib/auth";
import { query } from "@/lib/db";
import { normalizePhone, isOtpCode } from "@/lib/validate";
import { fail, ok, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const body = await readJson(req);
  const phone = normalizePhone(body?.phone);
  const code = isOtpCode(body?.code);
  if (!phone) return fail("شماره موبایل معتبر نیست.");
  if (!code) return fail("کد ۶ رقمی را درست وارد کنید.");

  const check = await verifyOtp(phone, code);
  if (!check.ok) return fail(check.error, 400);

  let user = (await query("SELECT * FROM users WHERE phone = ? LIMIT 1", [phone]))[0];
  const admin = isAdminPhone(phone);
  if (!user) {
    const r = await query(
      "INSERT INTO users (phone, role, phone_verified_at) VALUES (?, ?, UTC_TIMESTAMP())",
      [phone, admin ? "admin" : "customer"]
    );
    user = await getUserById(r.insertId);
  } else {
    await query(
      "UPDATE users SET phone_verified_at = UTC_TIMESTAMP(), role = ? WHERE id = ?",
      [admin ? "admin" : user.role, user.id]
    );
    user = await getUserById(user.id);
  }

  setSessionCookie(user.id);
  return ok({ user: publicUser(user) });
}

export async function GET() {
  const user = await getSessionUser();
  return ok({ user: publicUser(user) });
}
