import { query } from "@/lib/db";
import { faDate } from "@/lib/format";
import { retryEmail } from "../actions";

export const dynamic = "force-dynamic";

const STATUS_FA = { pending: "در صف", sent: "ارسال شد", failed: "ناموفق" };

export default async function AdminEmails() {
  const rows = await query("SELECT * FROM email_outbox ORDER BY id DESC LIMIT 200");
  const smtpReady = Boolean(process.env.SMTP_HOST);

  return (
    <>
      <h1 className="admin-title">ایمیل‌ها</h1>
      <p className="muted">
        {smtpReady
          ? "SMTP تنظیم شده است؛ ایمیل‌های در صف یا ناموفق را دوباره ارسال کنید."
          : "SMTP هنوز تنظیم نشده؛ ایمیل‌ها در صف می‌مانند. مشخصات ایمیل هاست را بدهید تا در .env تنظیم شود."}
      </p>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>گیرنده</th>
              <th>موضوع</th>
              <th>وضعیت</th>
              <th>خطا</th>
              <th>تاریخ</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id}>
                <td>{m.id}</td>
                <td dir="ltr">{m.to_email}</td>
                <td>{m.subject}</td>
                <td>{STATUS_FA[m.status] || m.status}</td>
                <td className="cell-clip">{m.error || "—"}</td>
                <td>{faDate(m.created_at)}</td>
                <td>
                  {m.status !== "sent" && (
                    <form action={retryEmail}>
                      <input type="hidden" name="id" value={m.id} />
                      <button className="btn btn-sm" type="submit" disabled={!smtpReady}>
                        ارسال مجدد
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={7}>هنوز ایمیلی ثبت نشده است.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
