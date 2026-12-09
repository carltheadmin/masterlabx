import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAdminEnv } from "@/lib/env";

/**
 * Service-role client. Bypasses RLS, so every call site must first verify the
 * caller with requireUser()/requireAdmin(). Never import this from a client
 * component or expose the resulting key to the browser.
 */
export function createSupabaseAdminClient() {
  const { url, secretKey } = requireSupabaseAdminEnv();
  return createClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { headers: { "X-Client-Info": "masterlabx-server" } },
  });
}
