// ساخت جداول دیتابیس: npm run db:init
// متغیرهای محیطی از .env خوانده می‌شوند (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME)
import { readFile } from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";

async function main() {
  const schemaPath = path.join(process.cwd(), "db", "schema.sql");
  const sql = await readFile(schemaPath, "utf8");

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "parisa",
    multipleStatements: true,
    charset: "utf8mb4",
  });

  await conn.query(sql);
  await conn.end();
  console.log("✅ جداول دیتابیس ساخته/به‌روز شد.");
}

main().catch((err) => {
  console.error("❌ خطا:", err.message);
  process.exit(1);
});
