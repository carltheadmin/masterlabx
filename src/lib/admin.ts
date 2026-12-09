import "server-only";
import { requireAdmin } from "@/lib/auth";

/** Every admin mutation starts here; RLS alone is not treated as authorization. */
export async function adminGuard() {
  const result = await requireAdmin();
  if (!result.ok) return result;
  return result;
}

export function revalidateAdmin(paths: string[] = []) {
  return ["/admin", "/admin/products", "/admin/orders", "/admin/verification", "/admin/customers", "/account", "/store", ...paths];
}

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function parseLines(raw: string, max = 12): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, max)
    .map((line) => line.slice(0, 200));
}
