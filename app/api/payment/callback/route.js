// بازگشت از درگاه پرداخت زرین‌پال
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { markOrderPaid } from "@/lib/orders";
import { verifyZarinpalPayment } from "@/lib/payment";
import { WEBSITE } from "@/app/config";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status");

  if (!authority) return NextResponse.redirect(`${WEBSITE}/profile?payment=notfound`);

  const order = (await query("SELECT * FROM orders WHERE authority = ? LIMIT 1", [authority]))[0];
  if (!order) return NextResponse.redirect(`${WEBSITE}/profile?payment=notfound`);

  if (status !== "OK") {
    await query("UPDATE orders SET status = 'failed' WHERE id = ? AND status = 'pending'", [order.id]);
    return NextResponse.redirect(`${WEBSITE}/profile?payment=failed&order=${encodeURIComponent(order.code)}`);
  }

  const verified = await verifyZarinpalPayment({ amountToman: order.total, authority });
  if (!verified.ok) {
    await query("UPDATE orders SET status = 'failed' WHERE id = ? AND status = 'pending'", [order.id]);
    return NextResponse.redirect(`${WEBSITE}/profile?payment=failed&order=${encodeURIComponent(order.code)}`);
  }

  await markOrderPaid(order.id, { gateway: "zarinpal", refId: verified.refId, authority });
  return NextResponse.redirect(`${WEBSITE}/profile?payment=success&order=${encodeURIComponent(order.code)}`);
}
