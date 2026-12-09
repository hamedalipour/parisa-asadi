// ثبت سفارش و نهایی‌سازی پرداخت
import crypto from "node:crypto";
import { query, tx } from "./db";
import { findCourse, findProduct } from "./catalog";
import { sendCourseAccessEmail } from "./email";

export function orderCode() {
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `PA-${d}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function createOrder({ userId, items }) {
  if (!Array.isArray(items) || items.length === 0) throw new Error("سبد خرید خالی است.");
  if (items.length > 50) throw new Error("تعداد اقلام سبد زیاد است.");

  const lines = [];
  for (const raw of items) {
    const kind = raw?.kind === "course" ? "course" : "product";
    if (kind === "course") {
      const c = findCourse(String(raw.id || ""));
      if (!c) throw new Error("دورهٔ انتخاب‌شده پیدا نشد.");
      if (!lines.some((l) => l.kind === "course" && l.item_id === c.id)) {
        lines.push({ kind, item_id: c.id, title: c.title, price: c.priceValue, qty: 1 });
      }
    } else {
      const p = findProduct(String(raw.id || ""));
      if (!p) throw new Error("محصول انتخاب‌شده پیدا نشد.");
      const qty = Math.min(20, Math.max(1, parseInt(raw.qty, 10) || 1));
      const found = lines.find((l) => l.kind === "product" && l.item_id === p.id);
      if (found) found.qty = Math.min(20, found.qty + qty);
      else lines.push({ kind, item_id: p.id, title: p.name, price: p.price, qty });
    }
  }

  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const code = orderCode();

  const orderId = await tx(async (conn) => {
    const [r] = await conn.execute(
      "INSERT INTO orders (user_id, code, status, total) VALUES (?, ?, 'pending', ?)",
      [userId, code, total]
    );
    for (const l of lines) {
      await conn.execute(
        "INSERT INTO order_items (order_id, kind, item_id, title, price, qty) VALUES (?, ?, ?, ?, ?, ?)",
        [r.insertId, l.kind, l.item_id, l.title, l.price, l.qty]
      );
    }
    return r.insertId;
  });

  return { orderId, code, total, lines };
}

// پرداخت را نهایی می‌کند: وضعیت سفارش + ثبت دسترسی دوره‌ها + ایمیل
export async function markOrderPaid(orderId, { gateway = "manual", refId = null, authority = null } = {}) {
  const result = await tx(async (conn) => {
    const [rows] = await conn.execute("SELECT * FROM orders WHERE id = ? FOR UPDATE", [orderId]);
    const order = rows[0];
    if (!order) throw new Error("سفارش پیدا نشد.");
    if (order.status === "paid") return { alreadyPaid: true, order };

    await conn.execute(
      "UPDATE orders SET status = 'paid', gateway = ?, ref_id = ?, authority = COALESCE(?, authority), paid_at = UTC_TIMESTAMP() WHERE id = ?",
      [gateway, refId, authority, orderId]
    );

    const [items] = await conn.execute("SELECT * FROM order_items WHERE order_id = ?", [orderId]);
    for (const it of items) {
      if (it.kind === "course") {
        await conn.execute(
          "INSERT INTO enrollments (user_id, course_id, order_id) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE order_id = order_id",
          [order.user_id, it.item_id, orderId]
        );
      }
    }
    return { alreadyPaid: false, order: { ...order, status: "paid" } };
  });

  if (!result.alreadyPaid) {
    const items = await query("SELECT * FROM order_items WHERE order_id = ? AND kind = 'course'", [orderId]);
    if (items.length) {
      const user = (await query("SELECT * FROM users WHERE id = ?", [result.order.user_id]))[0];
      for (const it of items) {
        const course = findCourse(it.item_id);
        if (course) {
          await sendCourseAccessEmail(user, course).catch((e) => console.error("course email:", e.message));
        }
      }
    }
  }
  return result;
}
