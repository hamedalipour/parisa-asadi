// اطلاعات کاربر فعلی
import { getSessionUser, publicUser } from "@/lib/auth";
import { ok } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  return ok({ user: publicUser(user) });
}
