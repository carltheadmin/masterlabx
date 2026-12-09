import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { publicEnv, supabaseConfigured } from "@/lib/env";

/**
 * Request-scoped Supabase client that honours the visitor's session cookies.
 * Returns null when the project has not been configured yet so that public
 * pages can still render their static content.
 */
export async function createSupabaseServerClient() {
  if (!supabaseConfigured) return null;
  const cookieStore = await cookies();

  return createServerClient(publicEnv.supabaseUrl, publicEnv.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component render: the proxy refreshes cookies.
        }
      },
    },
  });
}

export type SupabaseServerClient = NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>;
