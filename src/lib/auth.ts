import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export type AuthContext = {
  user: { id: string; email: string };
  profile: Profile | null;
  isAdmin: boolean;
  emailVerified: boolean;
};

export async function getAuthContext(): Promise<AuthContext | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, email, country, role, locale, is_blocked, notes, created_at")
    .eq("id", user.id)
    .maybeSingle();

  const typed = (profile as Profile | null) ?? null;
  return {
    user: { id: user.id, email: user.email ?? typed?.email ?? "" },
    profile: typed,
    isAdmin: Boolean(typed && typed.role === "admin" && !typed.is_blocked),
    emailVerified: Boolean(user.email_confirmed_at || user.confirmed_at),
  };
}

export async function requireUser(nextPath = "/account") {
  const context = await getAuthContext();
  if (!context) {
    return { ok: false as const, redirectTo: `/login?next=${encodeURIComponent(nextPath)}` };
  }
  return { ok: true as const, context };
}

export async function requireAdmin() {
  const context = await getAuthContext();
  if (!context) return { ok: false as const, reason: "unauthenticated" as const };
  if (!context.isAdmin) return { ok: false as const, reason: "forbidden" as const };
  return { ok: true as const, context };
}

/** Hashed client identity for rate limiting. Never stores raw IPs. */
export async function clientFingerprint(scope: string): Promise<string> {
  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    "unknown";
  const ua = headerList.get("user-agent")?.slice(0, 120) ?? "";
  return createHash("sha256").update(`${scope}:${ip}:${ua}`).digest("hex").slice(0, 40);
}

export async function consumeRateLimit(bucket: string, max: number, windowSeconds: number, identity: string) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.rpc("consume_rate_limit", {
    p_bucket: `${bucket}:${identity}`,
    p_max: max,
    p_window_seconds: windowSeconds,
  });
  if (error) {
    // Fail closed on unexpected database errors for sensitive operations.
    return false;
  }
  return data === true;
}

export async function logAudit(input: {
  actorId?: string | null;
  actorEmail?: string;
  action: string;
  entity?: string;
  entityId?: string;
  detail?: Record<string, unknown>;
}) {
  try {
    const admin = createSupabaseAdminClient();
    await admin.from("audit_logs").insert({
      actor_id: input.actorId ?? null,
      actor_email: input.actorEmail ?? "",
      action: input.action,
      entity: input.entity ?? "",
      entity_id: input.entityId ?? "",
      detail: input.detail ?? {},
      ip_hash: await clientFingerprint("audit"),
    });
  } catch {
    // Audit logging must never break the customer flow.
  }
}
