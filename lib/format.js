// قالب‌بندی نمایش تاریخ/عدد فارسی
export const faNum = (n) => Number(n || 0).toLocaleString("fa-IR");

// تاریخ ذخیره‌شده UTC است؛ نمایش به وقت تهران
export function faDate(dt) {
  if (!dt) return "";
  const d = new Date(String(dt).replace(" ", "T") + "Z");
  if (Number.isNaN(d.getTime())) return String(dt);
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(d);
}

export const ORDER_STATUS = {
  pending: "در انتظار پرداخت",
  paid: "پرداخت‌شده",
  failed: "ناموفق",
  cancelled: "لغو‌شده",
};

export const BOOKING_STATUS = {
  new: "جدید",
  contacted: "تماس گرفته شد",
  done: "انجام شد",
  cancelled: "لغو شد",
};
