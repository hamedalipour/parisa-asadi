// اتصال به فراز اس ام اس (API زیرساخت iranpayamak)
// مستندات: https://docs.farazsms.com (نیازمند ورود به پنل)
const DEFAULT_API = "https://api.iranpayamak.com/ws/v1/sms/pattern";

export function smsConfigured() {
  return Boolean(
    process.env.FARAZSMS_API_KEY &&
      process.env.FARAZSMS_PATTERN_CODE &&
      process.env.FARAZSMS_LINE
  );
}

function devMode() {
  return process.env.SMS_DEV_MODE === "1" || process.env.NODE_ENV !== "production";
}

// ارسال کد OTP با پترن؛ اگر تنظیمات کامل نبود، در حالت توسعه کد را برمی‌گرداند
export async function sendOtpSms(phone, code) {
  if (!smsConfigured()) {
    if (devMode()) {
      console.log(`[sms:dev] کد ورود برای ${phone}: ${code}`);
      return { sent: false, devCode: code };
    }
    throw new Error("سامانهٔ پیامک هنوز تنظیم نشده است.");
  }

  const varName = process.env.FARAZSMS_PATTERN_VAR || "var1";
  const res = await fetch(process.env.FARAZSMS_API_URL || DEFAULT_API, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Api-Key": process.env.FARAZSMS_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      code: process.env.FARAZSMS_PATTERN_CODE,
      attributes: { [varName]: String(code) },
      recipient: phone,
      line_number: process.env.FARAZSMS_LINE,
      number_format: "english",
    }),
    cache: "no-store",
  });

  const data = await res.json().catch(() => null);
  if (!res.ok || data?.status === "error") {
    console.error("FarazSMS error:", res.status, data);
    throw new Error("ارسال پیامک انجام نشد؛ دوباره تلاش کنید.");
  }
  return { sent: true };
}
