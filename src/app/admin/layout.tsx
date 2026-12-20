import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AdminSidebar } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    if (auth.reason === "unauthenticated") redirect("/login?next=/admin");
    redirect("/account?error=admin_only");
  }

  // Pending receipt count for the sidebar badge.
  const admin = createSupabaseAdminClient();
  const { count } = await admin
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("status", "receipt_submitted");

  const items = [
    { href: "/admin", label: "Overview", icon: "overview" as const },
    { href: "/admin/products", label: "Products", icon: "products" as const },
    { href: "/admin/categories", label: "Categories", icon: "categories" as const },
    { href: "/admin/orders", label: "Orders", icon: "orders" as const },
    { href: "/admin/verification", label: "Payment Verification", icon: "verification" as const, badge: count ?? 0 },
    { href: "/admin/customers", label: "Customers", icon: "customers" as const },
    { href: "/admin/content", label: "Website Content", icon: "content" as const },
    { href: "/admin/faqs", label: "FAQ Manager", icon: "faqs" as const },
    { href: "/admin/notifications", label: "Notifications", icon: "notifications" as const },
    { href: "/admin/payments", label: "Payment Settings", icon: "payments" as const },
    { href: "/admin/email", label: "Email Settings", icon: "email" as const },
    { href: "/admin/product-updates", label: "Product Updates", icon: "updates" as const },
    { href: "/admin/settings", label: "General Settings", icon: "settings" as const },
    { href: "/admin/audit", label: "Activity Log", icon: "audit" as const },
  ];

  return (
    <div className="min-h-screen bg-shell">
      <AdminSidebar items={items} adminEmail={auth.context.user.email} storeUrl="/store" />
      <div className="lg:pl-[236px]">
        <main className="mx-auto max-w-[1240px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
