// درخواست کد ورود پیامکی
import { requestOtp } from "@/lib/otp";
import { normalizePhone } from "@/lib/validate";
import { fail, ok, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const body = await readJson(req);
  const phone = normalizePhone(body?.phone);
  if (!phone) return fail("شماره موبایل معتبر نیست.");

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || null;
  try {
    const result = await requestOtp(phone, ip);
    return ok({ phone, devCode: result.devCode });
  } catch (e) {
    const status = e.message.includes("زیاد") ? 429 : 500;
    return fail(e.message, status);
  }
}
