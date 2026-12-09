import { query } from "@/lib/db";
import { faNum, faDate, ORDER_STATUS, BOOKING_STATUS } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const stats = (
    await query(`SELECT
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM orders WHERE status = 'paid') AS paid_orders,
      (SELECT COALESCE(SUM(total), 0) FROM orders WHERE status = 'paid') AS revenue,
      (SELECT COUNT(*) FROM bookings WHERE status = 'new') AS new_bookings,
      (SELECT COUNT(*) FROM email_outbox WHERE status <> 'sent') AS pending_emails`)
  )[0];

  const latestOrders = await query(
    "SELECT o.*, u.phone FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.id DESC LIMIT 6"
  );
  const latestBookings = await query("SELECT * FROM bookings ORDER BY id DESC LIMIT 6");

  return (
    <>
      <h1 className="admin-title">داشبورد</h1>

      <div className="stat-grid">
        <div className="stat-card">
          <span>کاربران</span>
          <strong>{faNum(stats.users)}</strong>
        </div>
        <div className="stat-card">
          <span>سفارش‌های پرداخت‌شده</span>
          <strong>{faNum(stats.paid_orders)}</strong>
        </div>
        <div className="stat-card">
          <span>مجموع فروش</span>
          <strong>{faNum(stats.revenue)} <small>تومان</small></strong>
        </div>
        <div className="stat-card">
          <span>نوبت‌های جدید</span>
          <strong>{faNum(stats.new_bookings)}</strong>
        </div>
        <div className="stat-card">
          <span>ایمیل‌های در صف</span>
          <strong>{faNum(stats.pending_emails)}</strong>
        </div>
      </div>

      <h2 className="admin-sub">آخرین سفارش‌ها</h2>
      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>کد</th><th>کاربر</th><th>مبلغ</th><th>وضعیت</th><th>تاریخ</th></tr>
          </thead>
          <tbody>
            {latestOrders.map((o) => (
              <tr key={o.id}>
                <td dir="ltr">{o.code}</td>
                <td dir="ltr">{o.phone}</td>
                <td>{faNum(o.total)}</td>
                <td>{ORDER_STATUS[o.status] || o.status}</td>
                <td>{faDate(o.created_at)}</td>
              </tr>
            ))}
            {latestOrders.length === 0 && <tr><td colSpan={5}>هنوز سفارشی نیست.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2 className="admin-sub">آخرین نوبت‌ها</h2>
      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>نام</th><th>تلفن</th><th>خدمت</th><th>وضعیت</th><th>تاریخ</th></tr>
          </thead>
          <tbody>
            {latestBookings.map((b) => (
              <tr key={b.id}>
                <td>{b.name}</td>
                <td dir="ltr">{b.phone}</td>
                <td>{b.service || "—"}</td>
                <td>{BOOKING_STATUS[b.status] || b.status}</td>
                <td>{faDate(b.created_at)}</td>
              </tr>
            ))}
            {latestBookings.length === 0 && <tr><td colSpan={5}>هنوز نوبتی نیست.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
