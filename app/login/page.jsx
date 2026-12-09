import { redirect } from "next/navigation";
import AuthForm from "../components/AuthForm";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "ورود / ثبت‌نام",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }) {
  const user = await getSessionUser();
  const next =
    typeof searchParams?.next === "string" && searchParams.next.startsWith("/") ? searchParams.next : "/profile";
  if (user) redirect(next);

  return (
    <section className="section">
      <div className="container">
        <AuthForm next={next} />
      </div>
    </section>
  );
}
