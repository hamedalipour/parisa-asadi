// ساخت و بررسی کد یک‌بارمصرف ورود (OTP)
import crypto from "node:crypto";
import { query } from "./db";
import { sendOtpSms } from "./sms";

const TTL_SECONDS = 120; // اعتبار کد
const MAX_ATTEMPTS = 5; // حداکثر تلاش اشتباه
const MAX_REQUESTS = 3; // حداکثر درخواست در ۱۰ دقیقه

function hashCode(phone, code) {
  return crypto
    .createHash("sha256")
    .update(`${phone}:${code}:${process.env.OTP_PEPPER || "parisa-otp"}`)
    .digest("hex");
}

export async function requestOtp(phone, ip = null) {
  const [{ c }] = await query(
    "SELECT COUNT(*) AS c FROM otp_codes WHERE phone = ? AND created_at > (UTC_TIMESTAMP() - INTERVAL 10 MINUTE)",
    [phone]
  );
  if (Number(c) >= MAX_REQUESTS) {
    throw new Error("تعداد درخواست کد زیاد بود؛ چند دقیقه بعد دوباره امتحان کنید.");
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const expiresAt = new Date(Date.now() + TTL_SECONDS * 1000)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
  await query(
    "INSERT INTO otp_codes (phone, code_hash, purpose, expires_at, ip) VALUES (?, ?, 'login', ?, ?)",
    [phone, hashCode(phone, code), expiresAt, ip]
  );

  const result = await sendOtpSms(phone, code);
  return { devCode: result.devCode || null };
}

export async function verifyOtp(phone, code) {
  const rows = await query(
    "SELECT * FROM otp_codes WHERE phone = ? AND consumed_at IS NULL ORDER BY id DESC LIMIT 1",
    [phone]
  );
  const otp = rows[0];
  if (!otp) return { ok: false, error: "کدی برای این شماره ثبت نشده؛ دوباره کد بگیرید." };
  if (otp.attempts >= MAX_ATTEMPTS) return { ok: false, error: "تعداد تلاش‌ها زیاد شد؛ کد جدید بگیرید." };

  const expired = new Date(otp.expires_at.replace(" ", "T") + "Z").getTime() < Date.now();
  if (expired) return { ok: false, error: "کد منقضی شده؛ کد جدید بگیرید." };

  if (hashCode(phone, code) !== otp.code_hash) {
    await query("UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?", [otp.id]);
    return { ok: false, error: "کد واردشده درست نیست." };
  }

  await query("UPDATE otp_codes SET consumed_at = UTC_TIMESTAMP() WHERE id = ?", [otp.id]);
  return { ok: true };
}
