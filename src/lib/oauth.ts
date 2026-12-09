import { publicEnv } from "@/lib/env";

/**
 * Google OAuth is only advertised after the project owner enables the Google
 * provider in Supabase. Unconfigured buttons would be fake, so they are omitted.
 */
export const googleEnabled = publicEnv.googleAuthEnabled;
