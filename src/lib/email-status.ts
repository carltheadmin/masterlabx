import "server-only";

/**
 * Reports only non-secret Auth configuration. Uses the Management API when a
 * Supabase access token is present; otherwise reports what it can verify.
 */
export async function getAuthConfigSafe() {
  const token = process.env.SUPABASE_ACCESS_TOKEN;
  const ref = process.env.SUPABASE_PROJECT_REF;
  if (!token || !ref) {
    return { emailEnabled: true, confirmationRequired: true, customSmtp: false, verified: false };
  }
  try {
    const response = await fetch(`https://api.supabase.com/v1/projects/${ref}/config/auth`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("config unavailable");
    const data = (await response.json()) as {
      external_email_enabled?: boolean;
      mailer_autoconfirm?: boolean;
      smtp_host?: string | null;
    };
    return {
      emailEnabled: Boolean(data.external_email_enabled),
      confirmationRequired: !data.mailer_autoconfirm,
      customSmtp: Boolean(data.smtp_host),
      verified: true,
    };
  } catch {
    return { emailEnabled: true, confirmationRequired: true, customSmtp: false, verified: false };
  }
}
