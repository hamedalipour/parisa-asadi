import { query } from "@/lib/db";
import { faDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminUsers() {
  const users = await query(
    `SELECT u.*,
      (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS order_count,
      (SELECT COUNT(*) FROM enrollments e WHERE e.user_id = u.id) AS course_count
     FROM users u ORDER BY u.id DESC LIMIT 500`
  );

  return (
    <>
      <h1 className="admin-title">کاربران</h1>
      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>موبایل</th>
              <th>نام</th>
              <th>ایمیل</th>
              <th>نقش</th>
              <th>سفارش‌ها</th>
              <th>دوره‌ها</th>
              <th>تاریخ عضویت</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td dir="ltr">{u.phone}</td>
                <td>{u.name || "—"}</td>
                <td dir="ltr">{u.email || "—"}</td>
                <td>{u.role === "admin" ? "مدیر" : "مشتری"}</td>
                <td>{u.order_count}</td>
                <td>{u.course_count}</td>
                <td>{faDate(u.created_at)}</td>
              </tr>
            ))}
            {users.length === 0 && <tr><td colSpan={8}>هنوز کاربری نیست.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
