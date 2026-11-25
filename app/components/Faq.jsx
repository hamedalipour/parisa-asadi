"use client";

import { useState } from "react";

// آکاردئون سوالات پرتکرار — از استایل‌های .faq-* در globals.css استفاده می‌کند
export default function Faq({ items }) {
  const [open, setOpen] = useState(-1);

  if (!items?.length) return null;

  return (
    <div className="faq">
      {items.map((item, i) => (
        <div key={i} className={`faq-item${open === i ? " open" : ""}`}>
          <button
            type="button"
            className="faq-q"
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? -1 : i)}
          >
            {item.q}
            <span className="arrow">▾</span>
          </button>
          <div className="faq-a" style={{ maxHeight: open === i ? "400px" : 0 }}>
            <div className="faq-a-inner">{item.a}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
