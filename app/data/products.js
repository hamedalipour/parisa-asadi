// لیست محصولات — منبع واحد برای فروشگاه، صفحهٔ اصلی و محاسبهٔ قیمت سمت سرور (درگاه پرداخت)
// برند هر محصول از روی نوشتهٔ روی بسته‌بندی خود تصویر استخراج شده است.
import { NEW_PRODUCTS } from "./products-new";

export const PRODUCTS = [
  {
    id: "p7",
    img: "/img/ordinary-hyaluronic-acid-serum.webp", w: 1254, h: 1254,
    name: "سرم هیالورونیک اسید ۲٪ + B5 اوردینری",
    desc: "آبرسانی عمیق و حفظ رطوبت پوست با هیالورونیک اسید خالص و ویتامین B5؛ مناسب انواع پوست حتی پوست حساس.",
    brand: "The Ordinary",
    price: 690000, oldPrice: 820000,
  },
  {
    id: "p8",
    img: "/img/ordinary-buffet-serum.webp", w: 1254, h: 1254,
    name: "سرم پپتیدهای پیشرفته Buffet اوردینری",
    desc: "ترکیب چند نوع پپتید و اسید آمینه برای تحریک کلاژن، کاهش خطوط ریز و بازگشت شادابی و جوانی پوست.",
    brand: "The Ordinary",
    price: 1150000, oldPrice: 1350000,
  },
  {
    id: "p9",
    img: "/img/clinique-moisture-surge.webp", w: 1254, h: 1254,
    name: "کرم آبرسان Clinique Moisture Surge 100H",
    desc: "آبرسانی مداوم تا ۱۰۰ ساعت با تکنولوژی آلوئه‌ورا؛ پوستی شاداب، درخشان و انعطاف‌پذیر.",
    brand: "CLINIQUE",
    price: 1480000, oldPrice: 1700000,
  },
  {
    id: "p10",
    img: "/img/cidari-aha-serum.webp", w: 1224, h: 1285,
    name: "سرم لایه‌بردار AHA سیداری",
    desc: "لایه‌برداری ملایم با اسید گلیکولیک، لاکتیک و تارتاریک برای شفافیت پوست، یکنواختی رنگ و کاهش لک‌های سطحی.",
    brand: "CIDARI",
    price: 870000, oldPrice: 1050000,
  },
  ...NEW_PRODUCTS,
];

export const productById = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
