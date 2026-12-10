import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAdminEnv } from "@/lib/env";

/**
 * True when the service-role credentials exist. Pages use this to show a clear
 * "not configured" notice instead of crashing with a 500 when the environment
 * is incomplete (fresh deploy, missing secret, local build).
 */
export function supabaseAdminConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY));
}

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
