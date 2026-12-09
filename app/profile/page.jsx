import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { findCourse } from "@/lib/catalog";
import { faDate, faNum, ORDER_STATUS, BOOKING_STATUS } from "@/lib/format";
import { logoutAction, updateProfile } from "./actions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "حساب کاربری",
  robots: { index: false, follow: false },
};

const PAYMENT_NOTICE = {
  success: { text: "✅ پرداخت با موفقیت انجام شد. دسترسی شما فعال شد.", cls: "notice-ok" },
  failed: { text: "⚠️ پرداخت ناموفق بود. اگر مبلغی کسر شده باشد به حساب شما برمی‌گردد.", cls: "notice-err" },
  notfound: { text: "⚠️ سفارش پیدا نشد.", cls: "notice-err" },
};

export default async function ProfilePage({ searchParams }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/profile");

  const orders = await query("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 50", [user.id]);
  const items = orders.length
    ? await query(
        `SELECT * FROM order_items WHERE order_id IN (${orders.map(() => "?").join(",")})`,
        orders.map((o) => o.id)
      )
    : [];
  const itemsByOrder = items.reduce((m, it) => {
    (m[it.order_id] = m[it.order_id] || []).push(it);
    return m;
  }, {});

  const enrollments = await query("SELECT * FROM enrollments WHERE user_id = ? ORDER BY id DESC", [user.id]);
  const courseIds = [...new Set(enrollments.map((e) => e.course_id))];
  const sessions = courseIds.length
    ? await query(
        `SELECT * FROM course_sessions WHERE course_id IN (${courseIds.map(() => "?").join(",")}) ORDER BY starts_at IS NULL, starts_at ASC, id ASC`,
        courseIds
      )
    : [];

  const bookings = await query(
    "SELECT * FROM bookings WHERE user_id = ? OR phone = ? ORDER BY id DESC LIMIT 20",
    [user.id, user.phone]
  );

  const payment = PAYMENT_NOTICE[searchParams?.payment];

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div className="eyebrow">حساب من</div>
          <h2>
            حساب کاربری <em>{user.phone}</em>
          </h2>
          <div className="underline" />
        </div>

        {payment && <div className={`account-notice ${payment.cls}`}>{payment.text}</div>}
        {searchParams?.saved && <div className="account-notice notice-ok">✅ اطلاعات حساب ذخیره شد.</div>}
        {searchParams?.error === "email" && (
          <div className="account-notice notice-err">⚠️ ایمیل واردشده معتبر نیست.</div>
        )}

        <div className="account-grid">
          {/* مشخصات */}
          <div className="account-card">
            <h3>مشخصات من</h3>
            <form action={updateProfile} className="form-grid">
              <div className="form-group full">
                <label htmlFor="name">نام و نام خانوادگی</label>
                <input id="name" name="name" defaultValue={user.name || ""} placeholder="مثال: مریم رضایی" />
              </div>
              <div className="form-group full">
                <label htmlFor="email">ایمیل (برای دریافت لینک جلسه‌ها)</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  dir="ltr"
                  defaultValue={user.email || ""}
                  placeholder="you@example.com"
                />
              </div>
              <div className="form-group full" style={{ display: "flex", gap: "10px" }}>
                <button type="submit" className="btn">ذخیره</button>
                <button type="submit" formAction={logoutAction} className="btn btn-ghost">خروج از حساب</button>
              </div>
            </form>
          </div>

          {/* دوره‌های من */}
          <div className="account-card">
            <h3>دوره‌های من</h3>
            {enrollments.length === 0 ? (
              <p className="muted">هنوز دوره‌ای نخریده‌اید.</p>
            ) : (
              enrollments.map((e) => {
                const course = findCourse(e.course_id);
                const mine = sessions.filter((s) => s.course_id === e.course_id);
                return (
                  <div key={e.id} className="course-access">
                    <h4>{course?.title || e.course_id}</h4>
                    {mine.length === 0 ? (
                      <p className="muted">لینک جلسه‌ها به‌زودی اینجا قرار می‌گیرد.</p>
                    ) : (
                      <ul className="session-list">
                        {mine.map((s) => (
                          <li key={s.id}>
                            <div>
                              <strong>{s.title}</strong>
                              {s.starts_at && <span className="muted"> — {faDate(s.starts_at)}</span>}
                              {s.note && <div className="muted">{s.note}</div>}
                            </div>
                            <a href={s.join_url} className="btn btn-sm" target="_blank" rel="noopener noreferrer">
                              ورود به جلسه
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* سفارش‌ها */}
        <div className="account-card" style={{ marginTop: "24px" }}>
          <h3>سفارش‌های من</h3>
          {orders.length === 0 ? (
            <p className="muted">هنوز سفارشی ثبت نکرده‌اید.</p>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>کد سفارش</th>
                    <th>تاریخ</th>
                    <th>اقلام</th>
                    <th>مبلغ</th>
                    <th>وضعیت</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td dir="ltr">{o.code}</td>
                      <td>{faDate(o.created_at)}</td>
                      <td>{(itemsByOrder[o.id] || []).map((i) => `${i.title} × ${i.qty}`).join("، ")}</td>
                      <td>{faNum(o.total)} تومان</td>
                      <td>{ORDER_STATUS[o.status] || o.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* نوبت‌ها */}
        <div className="account-card" style={{ marginTop: "24px" }}>
          <h3>درخواست‌های نوبت من</h3>
          {bookings.length === 0 ? (
            <p className="muted">هنوز درخواست نوبتی ثبت نکرده‌اید.</p>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>تاریخ ثبت</th>
                    <th>خدمت</th>
                    <th>تاریخ پیشنهادی</th>
                    <th>وضعیت</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td>{faDate(b.created_at)}</td>
                      <td>{b.service || "—"}</td>
                      <td>{b.preferred_date || "—"}</td>
                      <td>{BOOKING_STATUS[b.status] || b.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
