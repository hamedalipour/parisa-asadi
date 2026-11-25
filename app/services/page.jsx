import Link from "next/link";
import Image from "next/image";
import Reveal from "@/app/components/Reveal";
import PageHero from "@/app/components/PageHero";
import JsonLd from "@/app/components/JsonLd";
import Faq from "@/app/components/Faq";
import { faqsServices, faqPageSchema } from "../data/faqs";
import { WEBSITE as SITE } from "../config";


export const metadata = {
  title: "خدمات فیشیال پوست | فیشیال کلاسیک، پلاژن تراپی، مزونیدلینگ و کربوکسی تراپی",
  description:
    "انواع خدمات تخصصی فیشیال پوست در کلینیک پریسا اسدی: فیشیال کلاسیک، پلاژن تراپی، گلد تراپی، درماپلینینگ، مزوپیل، مزونیدلینگ، آلگاپیل و کربوکسی تراپی. قیمت و مشاوره رایگان.",
  keywords: ["فیشیال پوست", "پاکسازی صورت", "پلاژن تراپی", "مزونیدلینگ", "درماپلینینگ", "کربوکسی تراپی", "خدمات پوست"],
  alternates: { canonical: `${SITE}/services` },
};

const SERVICES = [
  {
    slug: "classic-facial",
    img: "/img/deep-cleansing-facial-los-angeles-esthetics-la.webp", w: 1076, h: 1076,
    title: "فیشیال کلاسیک",
    desc: "پاک‌سازی عمیق، بخور، اکسترکشن و ماسک اختصاصی؛ روتین پایهٔ سلامت پوست برای همهٔ انواع پوست.",
    price: "۱,۹۰۰,۰۰۰ تومان",
    duration: "۶۰ دقیقه",
  },
  {
    slug: "placenta-therapy",
    img: "/img/custom-signature-facial-los-angeles-esthetics-la.webp", w: 1320, h: 847,
    title: "پلاژن تراپی",
    desc: "تغذیه و بازسازی پوست با عصارهٔ پلاژن؛ کاهش چروک، افزایش شفافیت و شادابی پوست.",
    price: "۲,۹۰۰,۰۰۰ تومان",
    duration: "۶۰ دقیقه",
  },
  {
    slug: "gold-therapy",
    img: "/img/iStock-1077172296.webp", w: 1500, h: 1000,
    title: "گلد تراپی",
    desc: "ماسک و سرم طلای ضد پیری؛ لیفت فوری، درخشندگی و جوان‌سازی پوست.",
    price: "۲,۹۰۰,۰۰۰ تومان",
    duration: "۷۵ دقیقه",
  },
  {
    slug: "dermaplaning",
    img: "/img/microchanneling-facial-los-angeles-esthetics-los-angeles.webp", w: 1125, h: 1500,
    title: "درماپلینینگ",
    desc: "لایه‌برداری سطحی با تیغ مخصوص برای حذف سلول‌های مرده و کرک‌های صورت؛ پوستی صاف و آمادهٔ جذب مواد مؤثر.",
    price: "۳,۲۰۰,۰۰۰ تومان",
    duration: "۴۵ دقیقه",
  },
  {
    slug: "mesopeel",
    img: "/img/chemical-peel-facial-los-angeles-esthetics-la.webp", w: 896, h: 1200,
    title: "مزوپیل",
    desc: "ترکیب مزوتراپی و پیلینگ برای درمان لک، جوش و ناهمواری بافت پوست با پروتکل ایمن.",
    price: "۳,۵۰۰,۰۰۰ تومان",
    duration: "۶۰ دقیقه",
  },
  {
    slug: "mesoneedling",
    img: "/img/pexels-cripsdog-30809943.webp", w: 4160, h: 6240,
    title: "مزونیدلینگ",
    desc: "تحریک کلاژن‌سازی با سوزن‌های ریز و رساندن مواد مؤثر به عمق پوست؛ مؤثر برای رفع جای جوش و چین‌وچروک.",
    price: "۳,۵۰۰,۰۰۰ تومان",
    duration: "۶۰ دقیقه",
  },
  {
    slug: "algapeel",
    img: "/img/unsplash-image-EfhCUc_fjrU.webp", w: 2500, h: 1667,
    title: "آلگاپیل",
    desc: "لایه‌برداری طبیعی با جلبک دریایی؛ مناسب پوست‌های حساس، لک و جوش بدون کوفت شیمیایی.",
    price: "۲,۹۰۰,۰۰۰ تومان",
    duration: "۶۰ دقیقه",
  },
  {
    slug: "carboxy-therapy",
    img: "/img/iStock-1431679698.webp", w: 1500, h: 1000,
    title: "کربوکسی تراپی",
    desc: "بهبود گردش خون و اکسیژن‌رسانی به بافت پوست؛ مؤثر برای رفع تیرگی و سیاهی دور چشم.",
    price: "۲,۵۰۰,۰۰۰ تومان",
    duration: "۴۵ دقیقه",
  },
];

const serviceListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "خدمات فیشیال پوست پریسا اسدی",
  itemListElement: SERVICES.map((s, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Service",
      name: s.title,
      description: s.desc,
      provider: { "@type": "HealthAndBeautyBusiness", name: "پریسا اسدی" },
      areaServed: "تهران",
    },
  })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "خانه", item: SITE },
    { "@type": "ListItem", position: 2, name: "خدمات", item: `${SITE}/services` },
  ],
};

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={faqPageSchema(faqsServices)} />
      <JsonLd data={serviceListSchema} />
      <JsonLd data={breadcrumbSchema} />

      <PageHero
        eyebrow="خدمات ما"
        title="خدمات تخصصی فیشیال پوست"
        subtitle="در کلینیک پریسا اسدی، برای هر مشکل پوستی از جوش و لک تا پژمردگی، یک پروتکل درمانی اختصاصی داریم. ابتدا پوست شما تحلیل و سپس بهترین خدمت انتخاب می‌شود."
        crumbs={[{ label: "خدمات" }]}
      />

      <section className="section">
        <div className="container">
          <div className="grid grid-2">
            {SERVICES.map((s, i) => (
              <Reveal key={s.slug} className="card" delay={(i % 2) * 80}>
                <div className="card-img">
                  <Image src={s.img} alt={s.title} width={s.w} height={s.h} />
                </div>
                <div className="card-body">
                  <span className="tag">{s.duration}</span>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                  <div className="card-meta">
                    <span className="price">{s.price}</span>
                    <Link href="/contact" className="btn">رزرو این خدمت</Link>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "#fff" }}>
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">مشاوره</div>
            <h2>نمی‌دانید کدام خدمت مناسب پوست شماست؟</h2>
            <div className="underline" />
            <p>فرم مشاوره رایگان را پر کنید تا کارشنوان ما نوع پوست شما را تحلیل و بهترین گزینه را پیشنهاد دهد.</p>
            <div style={{ marginTop: "20px" }}>
              <Link href="/contact" className="btn btn-gold">دریافت مشاوره رایگان</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "#fff" }}>
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">سوالات پرتکرار</div>
            <h2>پاسخ سریع به سوالات خدمات</h2>
            <div className="underline" />
          </div>
          <Faq items={faqsServices} />
        </div>
      </section>
    </>
  );
}
