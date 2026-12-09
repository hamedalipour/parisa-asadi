// درگاه پرداخت — زرین‌پال (API v4). تا وقتی مرچنت کد تنظیم نشده، سفارش با لینک بله ثبت می‌شود.
import { PHONE_LOCAL } from "@/app/config";

const ZP_REQUEST = "https://payment.zarinpal.com/pg/v4/payment/request.json";
const ZP_VERIFY = "https://payment.zarinpal.com/pg/v4/payment/verify.json";
const ZP_STARTPAY = "https://payment.zarinpal.com/pg/StartPay/";

export function zarinpalEnabled() {
  return Boolean(process.env.ZARINPAL_MERCHANT_ID);
}

// مبلغ سایت به تومان است؛ زرین‌پال ریال می‌خواهد
const toRial = (toman) => Math.round(Number(toman) * 10);

export async function createZarinpalPayment({ amountToman, callbackUrl, description, email, mobile }) {
  const res = await fetch(ZP_REQUEST, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      merchant_id: process.env.ZARINPAL_MERCHANT_ID,
      amount: toRial(amountToman),
      callback_url: callbackUrl,
      description,
      metadata: { email: email || undefined, mobile: mobile || undefined },
    }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  const code = data?.data?.code;
  if (!res.ok || (code !== 100 && code !== 101) || !data?.data?.authority) {
    console.error("Zarinpal request error:", res.status, data);
    throw new Error("اتصال به درگاه پرداخت انجام نشد؛ بعداً دوباره تلاش کنید.");
  }
  return { authority: data.data.authority, payUrl: ZP_STARTPAY + data.data.authority };
}

export async function verifyZarinpalPayment({ amountToman, authority }) {
  const res = await fetch(ZP_VERIFY, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      merchant_id: process.env.ZARINPAL_MERCHANT_ID,
      amount: toRial(amountToman),
      authority,
    }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  const code = data?.data?.code;
  // ۱۰۰ = تأیید شد، ۱۰۱ = قبلاً تأیید شده
  if (!res.ok || (code !== 100 && code !== 101)) {
    console.error("Zarinpal verify error:", res.status, data);
    return { ok: false };
  }
  return { ok: true, refId: String(data.data.ref_id || "") };
}

// لینک بله برای هماهنگی دستی سفارش (تا وقتی درگاه متصل نشده)
export function baleOrderUrl({ code, total, summary }) {
  const text = `سلام، سفارش ${code} با مبلغ ${total.toLocaleString("fa-IR")} تومان را ثبت کردم.\n${summary}`;
  return `https://ble.ir/${PHONE_LOCAL}?text=${encodeURIComponent(text)}`;
}
