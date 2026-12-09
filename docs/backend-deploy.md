# راه‌اندازی بک‌اند روی هاست Node.js میهن وب هاست

این پروژه یک Next.js با API Routes و دیتابیس MySQL است. روی هاست Node.js (cPanel) به این شکل بالا می‌آید.

## ۱) آماده‌سازی در cPanel

1. **دیتابیس MySQL**: در cPanel → *MySQL Databases* یک دیتابیس و یک کاربر بسازید، کاربر را به دیتابیس با دسترسی کامل (*All Privileges*) وصل کنید. این چهار مقدار را بردارید:
   - نام دیتابیس، نام کاربر، رمز، هاست (معمولاً `localhost`) و پورت (معمولاً `3306`)
2. **اپ Node.js**: cPanel → *Setup Node.js App* → *Create Application*
   - Node.js version: نسخهٔ ۲۰ یا بالاتر
   - Application root: پوشه‌ای که پروژه در آن آپلود شده
   - Application URL: دامنه (`parisa-asadi.ir`)
   - Application startup file: `server.js`
3. **متغیرهای محیطی**: در همان صفحهٔ اپ Node، بخش *Environment variables*، مقادیر `.env.example` را وارد کنید. مهم‌ترین‌ها:
   - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
   - `SESSION_SECRET` و `OTP_PEPPER` (رشتهٔ تصادفی طولانی)
   - `FARAZSMS_API_KEY`, `FARAZSMS_LINE`, `FARAZSMS_PATTERN_CODE`, `FARAZSMS_PATTERN_VAR`
   - `ZARINPAL_MERCHANT_ID`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
   - `ADMIN_PHONES` (شمارهٔ مدیر), `ADMIN_EMAIL`
   - `NEXT_PUBLIC_SITE_URL` (مثلاً `https://parisa-asadi.ir`) — **قبل از build** ست شود

## ۲) آپلود و ساخت

1. فایل‌های پروژه را در Application root قرار دهید (بدون `node_modules` و `.next` و `.env`).
2. از دکمهٔ *Run NPM Install* یا ترمینال cPanel در همان مسیر:
   ```
   npm install
   npm run build
   ```
3. ساخت جداول دیتابیس (یک‌بار):
   ```
   npm run db:init
   ```
4. اپ را از cPanel Restart کنید.

## ۳) دامنه و SSL

- DNS دامنه را به IP هاست وصل کنید (A record).
- SSL رایگان (AutoSSL) را فعال کنید تا `https` درست کار کند.
- `NEXT_PUBLIC_SITE_URL` باید دقیقاً با دامنهٔ نهایی یکی باشد (برای callback درگاه).

## ۴) ورود مدیر

اولین بار با موبایل ثبت‌شده در `ADMIN_PHONES` وارد `/login` شوید. سپس `/admin` باز می‌شود.

## ۵) نکات مهم

- هر بار کد جدید آپلود کردید: `npm install` (در صورت تغییر پکیج‌ها)، `npm run build`، سپس Restart.
- هیچ‌وقت `.env` را در گیت نگذارید؛ متغیرها در cPanel تنظیم شوند.
- ایمیل‌ها اگر SMTP تنظیم نباشد در جدول `email_outbox` می‌مانند و از پنل مدیریت قابل پیگیری‌اند.
- تا وقتی `ZARINPAL_MERCHANT_ID` تنظیم نشده، سفارش با لینک «بله» ثبت می‌شود و از پنل مدیریت «پرداخت شد» می‌زنید.
- تا وقتی پترن فراز اس‌ام‌اس تأیید نشده، در محیط تست با `SMS_DEV_MODE=1` کد ورود در پاسخ API برمی‌گردد؛ **در محیط واقعی این مقدار را صفر بگذارید**.
