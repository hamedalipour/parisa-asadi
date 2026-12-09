import { query } from "@/lib/db";
import { faNum, faDate, ORDER_STATUS } from "@/lib/format";
import { markPaid } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminOrders() {
  const orders = await query(
    "SELECT o.*, u.phone, u.name AS user_name FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.id DESC LIMIT 200"
  );
  const items = orders.length
    ? await query(
        `SELECT * FROM order_items WHERE order_id IN (${orders.map(() => "?").join(",")})`,
        orders.map((o) => o.id)
      )
    : [];
  const byOrder = items.reduce((m, it) => {
    (m[it.order_id] = m[it.order_id] || []).push(it);
    return m;
  }, {});

  return (
    <>
      <h1 className="admin-title">سفارش‌ها</h1>
      <p className="muted">
        سفارش‌های در انتظار پرداخت (مثلاً سفارش‌های بله) را بعد از هماهنگی، با دکمهٔ «پرداخت شد» نهایی کنید؛
        دسترسی دوره‌ها و ایمیل لینک جلسه‌ها خودکار انجام می‌شود.
      </p>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>کد</th>
              <th>کاربر</th>
              <th>اقلام</th>
              <th>مبلغ</th>
              <th>وضعیت</th>
              <th>درگاه / کد پیگیری</th>
              <th>تاریخ</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td dir="ltr">{o.code}</td>
                <td>
                  {o.user_name || "—"}<br />
                  <span dir="ltr" className="muted">{o.phone}</span>
                </td>
                <td className="cell-clip">
                  {(byOrder[o.id] || []).map((i) => `${i.title} × ${i.qty}`).join("، ")}
                </td>
                <td>{faNum(o.total)}</td>
                <td>{ORDER_STATUS[o.status] || o.status}</td>
                <td>
                  {o.gateway || "—"}
                  {o.ref_id && <div className="muted" dir="ltr">{o.ref_id}</div>}
                </td>
                <td>{faDate(o.created_at)}</td>
                <td>
                  {o.status === "pending" && (
                    <form action={markPaid}>
                      <input type="hidden" name="id" value={o.id} />
                      <button className="btn btn-sm" type="submit">پرداخت شد</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={8}>هنوز سفارشی نیست.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
