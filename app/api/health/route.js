// بررسی سلامت سرویس و اتصال دیتابیس
// GET /api/health
import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  try {
    const rows = await query(
      "SELECT (SELECT COUNT(*) FROM orders) AS orders, (SELECT COUNT(*) FROM bookings) AS bookings"
    );
    const row = rows[0] || {};
    return NextResponse.json(
      {
        ok: true,
        storage: "mysql",
        db: true,
        orders: Number(row.orders || 0),
        bookings: Number(row.bookings || 0),
        latencyMs: Date.now() - started,
        uptime: Math.round(process.uptime()),
      },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        storage: "mysql",
        db: false,
        error: "database-unavailable",
        latencyMs: Date.now() - started,
      },
      { status: 503, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  }
}
