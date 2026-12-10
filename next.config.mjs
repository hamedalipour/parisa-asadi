/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["*.vercel.run"],
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,

  // هدرهای امنیتی (CSP سبک و سازگار با inline JSON-LD و next/font)
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },

  // اجازه هیدریشن React در پیش‌نمایش عمومی (دامنه *.vercel.run)
  allowedDevOrigins: ["*.vercel.run"],

  // برای استقرار روی هاست Node.js (cPanel) خروجی standalone ساخته می‌شود
  output: process.env.NEXT_STANDALONE === "1" ? "standalone" : undefined,

  // کش سمت کلاینت روتر را برای صفحات داینامیک غیرفعال می‌کند تا بعد از
  // عملیات پنل (مثل افزودن جلسه یا «پرداخت شد») جدول‌ها بلافاصله تازه شوند
  experimental: {
    staleTimes: { dynamic: 0, static: 0 },
  },

  images: {
    // اگر sharp لینوکسی نصب نیست، تصاویر بدون بهینه‌سازی سرو می‌شوند
    unoptimized: process.env.NEXT_IMAGE_UNOPTIMIZED === "1",
    // تبدیل خودکار عکس‌های سنگین به WebP برای سرعت و سئوی بهتر
    formats: ["image/avif", "image/webp"],
    deviceSizes: [420, 640, 828, 1080, 1200, 1920],
    imageSizes: [32, 64, 96, 128, 256, 384],
    // تصاویر محصول ۱۰۰۰px هستند؛ برای کارت‌های کوچک لازم نیست بزرگ‌تر شوند
    minimumCacheTTL: 60 * 60 * 24 * 30, // ۳۰ روز کش
  },
};

export default nextConfig;
