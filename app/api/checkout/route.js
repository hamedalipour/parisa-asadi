// ثبت سفارش فروشگاه/دوره و برگرداندن لینک پرداخت
import { getSessionUser } from "@/lib/auth";
import { createOrder } from "@/lib/orders";
import { baleOrderUrl, createZarinpalPayment, zarinpalEnabled } from "@/lib/payment";
import { query } from "@/lib/db";
import { WEBSITE } from "@/app/config";
import { fail, ok, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const user = await getSessionUser();
  if (!user) return fail("برای ثبت سفارش ابتدا وارد حساب شوید.", 401, { code: "AUTH_REQUIRED" });

  const body = await readJson(req);
  const items = Array.isArray(body?.items) ? body.items : [];
  if (!items.length) return fail("سبد خرید خالی است.");

  let order;
  try {
    order = await createOrder({ userId: user.id, items });
  } catch (e) {
    return fail(e.message, 400);
  }

  const summary = order.lines.map((l) => `${l.title} × ${l.qty}`).join("\n");

  if (zarinpalEnabled()) {
    try {
      const pay = await createZarinpalPayment({
        amountToman: order.total,
        callbackUrl: `${WEBSITE}/api/payment/callback`,
        description: `سفارش ${order.code} — پریسا اسدی`,
        email: user.email,
        mobile: user.phone,
      });
      await query("UPDATE orders SET gateway = 'zarinpal', authority = ? WHERE id = ?", [pay.authority, order.orderId]);
      return ok({ orderId: order.orderId, code: order.code, total: order.total, payUrl: pay.payUrl });
    } catch (e) {
      // سفارش ثبت شده؛ لینک بله به‌عنوان جایگزین برمی‌گردد
      console.error("zarinpal create:", e.message);
    }
  }

  const baleUrl = baleOrderUrl({ code: order.code, total: order.total, summary });
  return ok({ orderId: order.orderId, code: order.code, total: order.total, baleUrl });
}
