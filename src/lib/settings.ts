import { defaultContent, defaultEmailSettings, defaultGeneralSettings, defaultPaymentSettings } from "@/content/defaults";
import type { EmailSettings, GeneralSettings, PaymentSettings, SiteContent } from "@/lib/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { cleanLegacyCopyValue } from "@/lib/product-copy";
import { supabaseConfigured } from "@/lib/env";

type SettingsKey = "content" | "payments" | "email" | "general";

function currentBrand<T>(value: T): T {
  if (typeof value === "string") return value.replace(/KitHaus|MasterLabX/gi, "FlowSkill") as T;
  if (Array.isArray(value)) return value.map((item) => currentBrand(item)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, currentBrand(item)])) as T;
  }
  return value;
}

function merge<T>(base: T, patch: unknown): T {
  if (!patch || typeof patch !== "object") return base;
  if (Array.isArray(base)) {
    return (Array.isArray(patch) ? patch : base) as T;
  }
  if (typeof base === "object" && base !== null) {
    const result: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [key, value] of Object.entries(patch as Record<string, unknown>)) {
      if (value === undefined || value === null) continue;
      const current = (base as Record<string, unknown>)[key];
      if (current && typeof current === "object" && !Array.isArray(current)) {
        result[key] = merge(current, value);
      } else if (current !== undefined) {
        result[key] = value;
      }
    }
    return result as T;
  }
  return (patch as T) ?? base;
}

/**
 * Reads one settings row.
 *
 * `privileged` uses the service-role client. Only the `content` row is readable
 * by anonymous visitors (see the `content settings read` policy), so anything
 * else — payment instructions in particular — would silently fall back to
 * defaults on a public page and leave checkout with no payment method at all.
 * Nothing sensitive lives in these rows: they are the copy and account details
 * the site is meant to display.
 */
async function readSetting<T>(key: SettingsKey, fallback: T, privileged = false): Promise<T> {
  if (!supabaseConfigured) return fallback;
  try {
    const supabase = privileged ? createSupabaseAdminClient() : await createSupabaseServerClient();
    if (!supabase) return fallback;
    const { data } = await supabase.from("app_settings").select("value").eq("key", key).maybeSingle();
    // Rebrand persisted editable copy at presentation time without mutating
    // existing settings rows or customer/product data in the database.
    return currentBrand(merge(fallback, data?.value));
  } catch {
    return fallback;
  }
}

export async function getSiteContent(): Promise<SiteContent> {
  const content = await readSetting<SiteContent>("content", defaultContent);
  return cleanLegacyCopyValue(content);
}

export async function getPaymentSettings(): Promise<PaymentSettings> {
  // Guests must see the account details they are asked to pay into.
  const settings = await readSetting<PaymentSettings>("payments", defaultPaymentSettings, true);
  const known = defaultPaymentSettings.methods;
  const merged = known.map((method) => {
    const stored = settings.methods?.find((item) => item.id === method.id);
    return {
      ...method,
      ...stored,
      instructions: { ...method.instructions, ...(stored?.instructions ?? {}) },
      note: { ...method.note, ...(stored?.note ?? {}) },
      enabled: Boolean(stored?.enabled),
    };
  });
  return { methods: merged };
}

export async function getEmailSettings(): Promise<EmailSettings> {
  const settings = await readSetting<EmailSettings>("email", defaultEmailSettings);
  return cleanLegacyCopyValue(settings);
}

export async function getGeneralSettings(): Promise<GeneralSettings> {
  return readSetting<GeneralSettings>("general", defaultGeneralSettings);
}

/** Server-side write helper used by admin actions only. */
export async function writeSetting(key: SettingsKey, value: unknown) {
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("app_settings").upsert({ key, value }, { onConflict: "key" });
  if (error) throw new Error(`Could not save ${key} settings: ${error.message}`);
}

export function sanitizePlanText(value: unknown, max = 2000): string {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").trim().slice(0, max);
}
