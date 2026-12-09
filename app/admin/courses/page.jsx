import { ONLINE_COURSES } from "@/app/data/online-courses";
import { query } from "@/lib/db";
import { faDate } from "@/lib/format";
import { addSession, deleteSession } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminCourses() {
  const sessions = await query(
    "SELECT * FROM course_sessions ORDER BY course_id, starts_at IS NULL, starts_at ASC, id ASC"
  );
  const byCourse = sessions.reduce((m, s) => {
    (m[s.course_id] = m[s.course_id] || []).push(s);
    return m;
  }, {});

  return (
    <>
      <h1 className="admin-title">دوره‌ها و جلسه‌ها</h1>
      <p className="muted">
        لینک جلسه‌ها در پروفایل خریداران دوره و ایمیل آن‌ها نمایش داده می‌شود. زمان را به وقت تهران وارد کنید.
      </p>

      {ONLINE_COURSES.map((c) => (
        <div className="account-card" key={c.id} style={{ marginBottom: "20px" }}>
          <h3>
            {c.title} <small className="muted">({c.price})</small>
          </h3>

          {(byCourse[c.id] || []).length === 0 ? (
            <p className="muted">هنوز جلسه‌ای برای این دوره اضافه نشده است.</p>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>عنوان</th><th>زمان</th><th>لینک</th><th>توضیح</th><th></th></tr>
                </thead>
                <tbody>
                  {(byCourse[c.id] || []).map((s) => (
                    <tr key={s.id}>
                      <td>{s.title}</td>
                      <td>{s.starts_at ? faDate(s.starts_at) : "نامشخص"}</td>
                      <td className="cell-clip" dir="ltr">{s.join_url}</td>
                      <td>{s.note || "—"}</td>
                      <td>
                        <form action={deleteSession}>
                          <input type="hidden" name="id" value={s.id} />
                          <button className="btn btn-sm btn-ghost" type="submit">حذف</button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <form action={addSession} className="inline-form session-form">
            <input type="hidden" name="course_id" value={c.id} />
            <input name="title" placeholder="عنوان جلسه" required />
            <input name="starts_at" type="datetime-local" />
            <input name="join_url" dir="ltr" placeholder="https://meet.google.com/..." required />
            <input name="note" placeholder="توضیح (اختیاری)" />
            <button className="btn btn-sm" type="submit">افزودن جلسه</button>
          </form>
        </div>
      ))}
    </>
  );
}
