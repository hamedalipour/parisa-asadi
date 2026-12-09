import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { logoutAction } from "@/app/profile/actions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "پنل مدیریت",
  robots: { index: false, follow: false },
};

const NAV = [
  { href: "/admin", label: "داشبورد" },
  { href: "/admin/bookings", label: "نوبت‌ها" },
  { href: "/admin/orders", label: "سفارش‌ها" },
  { href: "/admin/users", label: "کاربران" },
  { href: "/admin/courses", label: "دوره‌ها و جلسه‌ها" },
  { href: "/admin/emails", label: "ایمیل‌ها" },
];

export default async function AdminLayout({ children }) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") redirect("/login?next=/admin");

  return (
    <section className="section">
      <div className="container">
        <div className="admin-shell">
          <aside className="admin-side">
            <div className="admin-brand">پنل مدیریت</div>
            <nav className="admin-nav">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href}>
                  {n.label}
                </Link>
              ))}
            </nav>
            <div className="admin-side-foot">
              <Link href="/">بازگشت به سایت</Link>
              <form action={logoutAction}>
                <button className="link-btn" type="submit">خروج از حساب</button>
              </form>
            </div>
          </aside>
          <div className="admin-main">{children}</div>
        </div>
      </div>
    </section>
  );
}
