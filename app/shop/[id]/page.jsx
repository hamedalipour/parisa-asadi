import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import PageHero from "@/app/components/PageHero";
import JsonLd from "@/app/components/JsonLd";
import Reveal from "@/app/components/Reveal";
import AddToCartButton from "@/app/components/AddToCartButton";
import { PRODUCTS, productById } from "@/app/data/products";
import { WEBSITE as SITE, PHONE_FA, PHONE_TEL } from "@/app/config";

// صفحهٔ اختصاصی هر محصول در زمان build ساخته می‌شود (سئو)
export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

export function generateMetadata({ params }) {
  const p = productById[params.id];
  if (!p) return {};
  const brand = p.brand && p.brand !== "پریسا اسدی" ? ` | ${p.brand}` : "";
  return {
    title: `${p.name}${brand} | خرید آنلاین از فروشگاه پریسا اسدی`,
    description: p.desc,
    keywords: [p.name, p.brand || "پریسا اسدی", "خرید محصولات پوستی", "مراقبت از پوست"],
    alternates: { canonical: `${SITE}/shop/${p.id}` },
    openGraph: {
      type: "website",
      title: p.name,
      description: p.desc,
      url: `${SITE}/shop/${p.id}`,
      images: [{ url: p.img }],
    },
  };
}

const fa = (n) => n.toLocaleString("fa-IR");

export default function ProductPage({ params }) {
  const p = productById[params.id];
  if (!p) notFound();

  const brand = p.brand || "پریسا اسدی";
  const related = PRODUCTS.filter(
    (x) => x.id !== p.id && (x.brand === p.brand || x.brand === brand)
  ).slice(0, 3);
  const others = PRODUCTS.filter((x) => x.id !== p.id && !related.some((r) => r.id === x.id)).slice(0, 3);
  const suggestions = related.length >= 3 ? related : [...related, ...others].slice(0, 3);
  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: `${SITE}${p.img}`,
    description: p.desc,
    brand: { "@type": "Brand", name: brand },
    url: `${SITE}/shop/${p.id}`,
    offers: {
      "@type": "Offer",
      priceCurrency: "IRR",
      price: p.price * 10,
      availability: "https://schema.org/InStock",
      url: `${SITE}/shop/${p.id}`,
      seller: { "@type": "Organization", name: "کلینیک پوست پریسا اسدی", url: SITE },
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: SITE },
      { "@type": "ListItem", position: 2, name: "فروشگاه", item: `${SITE}/shop` },
      { "@type": "ListItem", position: 3, name: p.name, item: `${SITE}/shop/${p.id}` },
    ],
  };

  return (
    <>
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />

      <PageHero
        eyebrow="محصول"
        title={p.name}
        crumbs={[{ label: "فروشگاه", href: "/shop" }, { label: p.name }]}
      />

      <section className="section">
        <div className="container">
          <div className="product-detail">
            <div className="product-detail-img">
              <Image
                src={p.img}
                alt={p.name}
                width={p.w}
                height={p.h}
                sizes="(max-width: 900px) 100vw, 50vw"
                priority
              />
            </div>

            <div className="product-detail-info">
              <div className="product-detail-top">
                <span className="rating">★★★★★</span>
                {p.brand && p.brand !== "پریسا اسدی" && <span className="tag">{p.brand}</span>}
              </div>
              <h2>{p.name}</h2>
              <p className="product-detail-desc">{p.desc}</p>

              <div className="product-detail-price">
                <span className="price">
                  {fa(p.price)} <small>تومان</small>
                </span>
                {p.oldPrice > p.price && (
                  <>
                    <del>{fa(p.oldPrice)}</del>
                    <span className="tag gold">{fa(discount)}٪ تخفیف</span>
                  </>
                )}
              </div>

              <div className="product-detail-actions">
                <AddToCartButton
                  product={{ id: p.id, name: p.name, price: p.price, img: p.img }}
                />
                <a href={PHONE_TEL} className="btn btn-outline">مشاوره تلفنی</a>
              </div>

              <ul className="product-detail-features">
                <li>✅ اصالت کالا با ضمانت بازگشت وجه</li>
                <li>🚚 ارسال سریع به سراسر ایران با پست پیشتاز</li>
                <li>🎁 ارسال رایگان برای خریدهای بالای ۵۰۰ هزار تومان</li>
                <li>🔄 امکان مرجوعی تا ۷ روز پس از دریافت</li>
              </ul>

              <div className="product-detail-help">
                <p>
                  برای انتخاب محصول مناسب پوست خود با شمارهٔ{" "}
                  <a href={PHONE_TEL}>{PHONE_FA}</a> تماس بگیرید.
                </p>
                <p>
                  یا از <Link href="/contact">فرم رزرو مشاوره</Link> استفاده کنید.
                </p>
              </div>
            </div>
          </div>

          <div className="section-head" style={{ marginTop: "70px" }}>
            <div className="eyebrow">پیشنهاد ما</div>
            <h2>محصولات <em>مشابه</em></h2>
            <div className="underline" />
          </div>
          <div className="grid grid-3">
            {suggestions.map((s, i) => (
              <Reveal key={s.id} className="card product-card" delay={i * 80}>
                <Link href={`/shop/${s.id}`} className="card-img">
                  <Image
                    src={s.img}
                    alt={s.name}
                    width={s.w}
                    height={s.h}
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </Link>
                <div className="card-body">
                  <span className="rating">★★★★★</span>
                  {s.brand && s.brand !== "پریسا اسدی" && <span className="tag">{s.brand}</span>}
                  <h3>
                    <Link href={`/shop/${s.id}`}>{s.name}</Link>
                  </h3>
                  <div className="card-meta" style={{ justifyContent: "center" }}>
                    <span className="price">
                      {fa(s.price)} <small>تومان</small>
                    </span>
                  </div>
                  <div style={{ marginTop: "14px" }}>
                    <AddToCartButton
                      product={{ id: s.id, name: s.name, price: s.price, img: s.img }}
                    />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: "40px" }}>
            <Link href="/shop" className="btn btn-outline">بازگشت به فروشگاه</Link>
          </div>
        </div>
      </section>
    </>
  );
}
