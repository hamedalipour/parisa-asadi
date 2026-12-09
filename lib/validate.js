// اعتبارسنجی و نرمال‌سازی ورودی‌ها

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function toEnglishDigits(str) {
  return String(str)
    .replace(/[۰-۹]/g, (d) => FA_DIGITS.indexOf(d))
    .replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d));
}

// شماره موبایل ایران را به قالب 09xxxxxxxxx تبدیل می‌کند؛ در صورت نامعتبر بودن null
export function normalizePhone(input) {
  if (!input) return null;
  let s = toEnglishDigits(input).replace(/[\s\-()]/g, "");
  if (s.startsWith("+98")) s = "0" + s.slice(3);
  else if (s.startsWith("0098")) s = "0" + s.slice(4);
  else if (s.startsWith("98") && s.length === 12) s = "0" + s.slice(2);
  else if (s.length === 10 && s.startsWith("9")) s = "0" + s;
  return /^09\d{9}$/.test(s) ? s : null;
}

export function normalizeEmail(input) {
  if (!input) return null;
  const s = String(input).trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 190 ? s : null;
}

export function cleanText(input, max = 500) {
  if (input === undefined || input === null) return "";
  return String(input).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
}

export function isOtpCode(input) {
  const s = toEnglishDigits(input || "").trim();
  return /^\d{6}$/.test(s) ? s : null;
}

export function toInt(input, fallback = 0) {
  const n = parseInt(toEnglishDigits(input), 10);
  return Number.isFinite(n) ? n : fallback;
}
