// کاتالوگ سمت سرور — قیمت‌ها همیشه از اینجا دوباره محاسبه می‌شوند (نه از سمت مرورگر)
import { productById } from "@/app/data/products";
import { ONLINE_COURSES } from "@/app/data/online-courses";

export function findProduct(id) {
  return productById[id] || null;
}

export function findCourse(id) {
  return ONLINE_COURSES.find((c) => c.id === id) || null;
}
