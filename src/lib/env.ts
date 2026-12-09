const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const secretKey = process.env.SUPABASE_SECRET_KEY ?? "";

export const publicEnv = {
  supabaseUrl: rawUrl.replace(/\/$/, ""),
  publishableKey,
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  googleAuthEnabled: process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true",
};

export const supabaseConfigured = Boolean(rawUrl && publishableKey);

export function requireSupabaseAdminEnv() {
  if (!rawUrl || !secretKey) {
    throw new Error("Supabase server credentials are not configured.");
  }
  return { url: rawUrl.replace(/\/$/, ""), secretKey };
}

export const supportEmail = "official.masterlabx@gmail.com";
export const discordUrl = "https://discord.gg/JDd8y8dxzn";
