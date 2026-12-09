// نشست کاربر — کوکی امضاشده با HMAC (بدون وابستگی خارجی)
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { query } from "./db";

const COOKIE_NAME = "ps_session";
const MAX_AGE = 60 * 60 * 24 * 30; // ۳۰ روز

function secret() {
  const s = process.env.SESSION_SECRET;
  if (s) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET تنظیم نشده است.");
  }
  return "dev-only-insecure-secret";
}

function sign(payload) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createSessionToken(userId) {
  const payload = Buffer.from(
    JSON.stringify({ uid: Number(userId), exp: Math.floor(Date.now() / 1000) + MAX_AGE })
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  const expected = sign(payload);
  const a = Buffer.from(sig || "");
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.uid || !data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch (e) {
    return null;
  }
}

export function setSessionCookie(userId) {
  cookies().set(COOKIE_NAME, createSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export function clearSessionCookie() {
  cookies().set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    phone: u.phone,
    name: u.name || "",
    email: u.email || "",
    role: u.role,
    createdAt: u.created_at,
  };
}

export async function getUserById(id) {
  const rows = await query("SELECT * FROM users WHERE id = ? LIMIT 1", [id]);
  return rows[0] || null;
}

// کاربر فعلی از روی کوکی؛ اگر لاگین نبود null
export async function getSessionUser() {
  let token;
  try {
    token = cookies().get(COOKIE_NAME)?.value;
  } catch (e) {
    return null;
  }
  const data = verifySessionToken(token);
  if (!data) return null;
  return getUserById(data.uid);
}

export function isAdminPhone(phone) {
  const list = (process.env.ADMIN_PHONES || "")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  return list.includes(phone);
}
