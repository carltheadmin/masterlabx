"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { loginSchema, registerSchema, resetRequestSchema, updatePasswordSchema, fieldErrors } from "@/lib/validation";
import { clientFingerprint, consumeRateLimit, logAudit, getAuthContext } from "@/lib/auth";
import { publicEnv, supabaseConfigured } from "@/lib/env";
import { safeNextPath } from "@/lib/redirects";
import { getRegistrationErrorMessage } from "@/lib/auth-errors";

export type FormState = {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
  redirectTo?: string;
};

const genericLoginError = "Email or password is incorrect, or the email is not verified yet.";

export async function signInAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  if (!supabaseConfigured) {
    return { ok: false, message: "Authentication is not configured yet." };
  }
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", errors: fieldErrors(parsed.error) };
  }

  const identity = await clientFingerprint("login");
  if (!(await consumeRateLimit("login", 8, 600, identity))) {
    return { ok: false, message: "Too many login attempts. Please wait a few minutes and try again." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Authentication is not configured yet." };

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { ok: false, message: genericLoginError };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  await logAudit({
    actorId: user?.id,
    actorEmail: parsed.data.email,
    action: "auth.login",
    entity: "auth",
  });

  await claimGuestOrders(supabase, parsed.data.email);

  const requestedTarget = safeNextPath(parsed.data.next, "/");
  if (requestedTarget === "/admin") {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user?.id ?? "").maybeSingle();
    if (profile?.role !== "admin") redirect("/");
    redirect("/admin");
  }
  redirect("/");
}

/**
 * Guest orders carry no user_id, so a customer who ordered before making an
 * account would otherwise see an empty My Orders. The database matches their
 * verified email to guest orders by email and links them; only orders with no
 * owner are touched, nothing is deleted, and the RPC checks auth.uid() itself.
 */
async function claimGuestOrders(supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>, email: string | undefined) {
  if (!supabase || !email) return;
  try {
    const { error } = await supabase.rpc("claim_guest_orders", { p_email: email });
    if (error) console.error("[auth] claim_guest_orders failed:", error.message);
  } catch (error) {
    console.error("[auth] claim_guest_orders threw:", error instanceof Error ? error.message : error);
  }
}

export async function registerAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  if (!supabaseConfigured) {
    return { ok: false, message: "Authentication is not configured yet." };
  }
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    country: formData.get("country"),
    agree: formData.get("agree") === "on" ? true : false,
  });
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", errors: fieldErrors(parsed.error) };
  }

  const identity = await clientFingerprint("register");
  if (!(await consumeRateLimit("register", 5, 3600, identity))) {
    return { ok: false, message: "Too many sign-up attempts. Please try again later." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Authentication is not configured yet." };

  const headerList = await headers();
  const origin = headerList.get("origin") ?? publicEnv.siteUrl;
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/account`,
      data: {
        full_name: parsed.data.fullName,
        country: parsed.data.country,
        locale: formData.get("locale") === "fil" ? "fil" : "en",
      },
    },
  });

  if (error) {
    // Keep the useful classification in server logs without logging the submitted email,
    // password, verification link, or raw provider response.
    console.error("[auth] signUp failed", {
      status: "status" in error ? error.status : undefined,
      code: "code" in error ? error.code : undefined,
      name: error.name,
    });
    return { ok: false, message: getRegistrationErrorMessage(error) };
  }

  // Never create a second admin: the starter project already has exactly one.
  await logAudit({
    actorId: data.user?.id,
    actorEmail: parsed.data.email,
    action: "auth.register",
    entity: "auth",
  });

  if (data.session) {
    await claimGuestOrders(supabase, parsed.data.email);
    redirect(safeNextPath(formData.get("next")?.toString()) === "/" ? "/account?welcome=1" : safeNextPath(formData.get("next")?.toString()));
  }

  redirect(`/verify-email?email=${encodeURIComponent(parsed.data.email)}`);
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const context = await getAuthContext();
    await supabase.auth.signOut();
    if (context) await logAudit({ actorId: context.user.id, actorEmail: context.user.email, action: "auth.logout" });
  }
  redirect("/");
}

export async function requestPasswordResetAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  if (!supabaseConfigured) return { ok: false, message: "Authentication is not configured yet." };
  const parsed = resetRequestSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { ok: false, message: "Enter a valid email address.", errors: fieldErrors(parsed.error) };
  }

  const identity = await clientFingerprint("reset");
  if (!(await consumeRateLimit("reset", 4, 3600, identity))) {
    return { ok: false, message: "Too many reset requests. Please wait before trying again." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Authentication is not configured yet." };
  const headerList = await headers();
  const origin = headerList.get("origin") ?? publicEnv.siteUrl;

  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  return {
    ok: true,
    message: "If that email is registered, a secure reset link is on its way. Check Inbox, Spam, and Promotions.",
  };
}

export async function updatePasswordAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const parsed = updatePasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", errors: fieldErrors(parsed.error) };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Authentication is not configured yet." };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Open the reset link from your email first, then set a new password." };

  const identity = await clientFingerprint("password");
  if (!(await consumeRateLimit("password", 5, 3600, identity))) {
    return { ok: false, message: "Too many attempts. Please wait and try again." };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, message: "The password could not be updated. Request a new reset link." };

  await logAudit({ actorId: user.id, actorEmail: user.email, action: "auth.password_reset" });
  return { ok: true, message: "Password updated. You can now use it to log in.", redirectTo: "/account" };
}

export async function resendVerificationAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  if (!supabaseConfigured) return { ok: false, message: "Authentication is not configured yet." };
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) return { ok: false, message: "Enter the email you registered with." };

  const identity = await clientFingerprint("verify");
  if (!(await consumeRateLimit("verify", 3, 3600, identity))) {
    return { ok: false, message: "Too many verification requests. Please wait before trying again." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Authentication is not configured yet." };
  const headerList = await headers();
  const origin = headerList.get("origin") ?? publicEnv.siteUrl;
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${origin}/auth/callback?next=/account` },
  });
  if (error) {
    console.error("[auth] resend verification failed", {
      status: "status" in error ? error.status : undefined,
      code: "code" in error ? error.code : undefined,
      name: error.name,
    });
    return { ok: false, message: getRegistrationErrorMessage(error) };
  }

  return { ok: true, message: "If the account is unverified, a new verification email has been sent." };
}

/** Server-only helper used by the admin panel to keep one admin. */
export async function assertSingleAdmin() {
  const admin = createSupabaseAdminClient();
  const { count } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin");
  return (count ?? 0) <= 1;
}
