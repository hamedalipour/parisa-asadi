import { query } from "@/lib/db";
import { faDate, BOOKING_STATUS } from "@/lib/format";
import { updateBookingStatus } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminBookings() {
  const rows = await query("SELECT * FROM bookings ORDER BY id DESC LIMIT 200");

  return (
    <>
      <h1 className="admin-title">نوبت‌ها</h1>
      <p className="muted">آخرین ۲۰۰ درخواست رزرو. وضعیت هر ردیف را می‌توانید همین‌جا تغییر دهید.</p>

      <div className="table-wrap">
        <table className="admin-table admin-table-forms">
          <thead>
            <tr>
              <th>#</th>
              <th>نام</th>
              <th>تلفن</th>
              <th>خدمت</th>
              <th>تاریخ پیشنهادی</th>
              <th>توضیحات</th>
              <th>تاریخ ثبت</th>
              <th>وضعیت / یادداشت</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id}>
                <td>{b.id}</td>
                <td>{b.name}</td>
                <td dir="ltr">{b.phone}</td>
                <td>{b.service || "—"}</td>
                <td>{b.preferred_date || "—"}</td>
                <td className="cell-clip" title={b.message || ""}>{b.message || "—"}</td>
                <td>{faDate(b.created_at)}</td>
                <td>
                  <form action={updateBookingStatus} className="inline-form">
                    <input type="hidden" name="id" value={b.id} />
                    <select name="status" defaultValue={b.status}>
                      {Object.entries(BOOKING_STATUS).map(([v, label]) => (
                        <option key={v} value={v}>{label}</option>
                      ))}
                    </select>
                    <input name="admin_note" placeholder="یادداشت" defaultValue={b.admin_note || ""} />
                    <button className="btn btn-sm" type="submit">ذخیره</button>
                  </form>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={8}>هنوز درخواستی ثبت نشده است.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
