import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { ProductForm } from "@/components/admin/product-form";
import type { Category, Product } from "@/lib/types";

export const metadata = { title: "Add Product · Admin" };

export default async function NewProductPage() {
  const admin = createSupabaseAdminClient();
  const { data: categories } = await admin
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  return <ProductForm mode="new" categories={(categories ?? []) as Category[]} product={null} />;
}

export type { Product };
