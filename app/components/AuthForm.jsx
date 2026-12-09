"use client";

// فرم ورود/ثبت‌نام با شماره موبایل و کد پیامکی
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthForm({ next = "/profile" }) {
  const router = useRouter();
  const [step, setStep] = useState("phone"); // phone | code
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const requestCode = async (e) => {
    e?.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "خطا در ارسال کد.");
      setDevCode(data.devCode || "");
      setStep("code");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "کد درست نیست.");
      router.push(next.startsWith("/") ? next : "/profile");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="auth-box">
      <h1 className="auth-title">ورود / ثبت‌نام</h1>
      <p className="auth-sub">
        با شماره موبایل وارد شوید؛ اگر حساب نداشته باشید خودکار ساخته می‌شود.
      </p>

      {error && (
        <div className="auth-error" role="alert">
          ⚠️ {error}
        </div>
      )}

      {step === "phone" ? (
        <form onSubmit={requestCode} className="form-grid">
          <div className="form-group full">
            <label htmlFor="phone">شماره موبایل</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              dir="ltr"
              placeholder="09126356218"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="form-group full">
            <button type="submit" className="btn" style={{ width: "100%" }} disabled={loading}>
              {loading ? "در حال ارسال…" : "دریافت کد ورود"}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={verify} className="form-grid">
          <div className="form-group full">
            <label htmlFor="code">کد ۶ رقمی پیامک‌شده به {phone}</label>
            <input
              id="code"
              name="code"
              type="text"
              inputMode="numeric"
              dir="ltr"
              maxLength={6}
              placeholder="------"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              autoFocus
            />
          </div>
          {devCode && (
            <div className="form-group full" style={{ color: "var(--text-soft)", fontSize: "0.85rem" }}>
              حالت تست (بدون پیامک): کد شما <b dir="ltr">{devCode}</b>
            </div>
          )}
          <div className="form-group full">
            <button type="submit" className="btn" style={{ width: "100%" }} disabled={loading}>
              {loading ? "در حال بررسی…" : "ورود به حساب"}
            </button>
          </div>
          <div className="form-group full" style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
            <button type="button" className="link-btn" onClick={() => setStep("phone")}>
              تغییر شماره
            </button>
            <button type="button" className="link-btn" onClick={requestCode} disabled={loading}>
              ارسال مجدد کد
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
