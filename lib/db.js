// اتصال به دیتابیس MySQL (روی هاست cPanel یا لوکال)
// فقط در سمت سرور فراخوانی می‌شود.
import mysql from "mysql2/promise";

let pool = null;

export function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "parisa",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: "utf8mb4",
      // تاریخ‌ها را به‌صورت رشته می‌خوانیم تا منطقهٔ زمانی سرور مخل نشود (همه UTC ذخیره می‌شوند)
      dateStrings: true,
    });
  }
  return pool;
}

// اجرای یک کوئری ساده
export async function query(sql, params = []) {
  const [rows] = await getPool().execute(sql, params);
  return rows;
}

// اجرای چند کوئری در یک تراکنش
export async function tx(fn) {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    try {
      await conn.rollback();
    } catch (e) {
      /* ignore rollback error */
    }
    throw err;
  } finally {
    conn.release();
  }
}
