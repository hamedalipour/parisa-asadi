"use client";

// خرید دورهٔ آنلاین: ثبت سفارش و انتقال به درگاه/هماهنگی
import { useState } from "react";

export default function BuyCourseButton({ course }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const buy = async () => {
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: [{ kind: "course", id: course.id, qty: 1 }] }),
      });
      if (res.status === 401) {
        window.location.href = "/login?next=" + encodeURIComponent("/courses");
        return;
      }
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "خطا در ثبت سفارش.");
      window.location.href = data.payUrl || data.baleUrl;
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  return (
    <span style={{ display: "inline-flex", flexDirection: "column", gap: "4px" }}>
      <button className="btn btn-gold" onClick={buy} disabled={loading} aria-label={`خرید ${course.title}`}>
        {loading ? "در حال انتقال…" : "خرید دوره"}
      </button>
      {error && <small style={{ color: "#9E4632" }}>{error}</small>}
    </span>
  );
}
