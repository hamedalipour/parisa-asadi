// کمک‌کننده‌های پاسخ JSON برای Route Handler ها
import { NextResponse } from "next/server";

export function ok(data = {}) {
  return NextResponse.json({ ok: true, ...data });
}

export function fail(message, status = 400, extra = {}) {
  return NextResponse.json({ ok: false, error: message, ...extra }, { status });
}

export async function readJson(req) {
  try {
    return await req.json();
  } catch (e) {
    return null;
  }
}
