import { AdminPageHeader } from "@/components/admin/admin-shell";
import { getGeneralSettings } from "@/lib/settings";
import { GeneralSettingsForm } from "@/components/admin/general-settings-form";

export const metadata = { title: "General Settings · Admin" };

export default async function AdminSettingsPage() {
  const settings = await getGeneralSettings();

  return (
    <div>
      <AdminPageHeader
        title="General settings"
        description="Store identity, support channels, and operational notes. Technical secrets stay in Vercel environment variables."
      />
      <div className="card p-5">
        <GeneralSettingsForm settings={settings} />
      </div>

      <div className="mt-4 card p-5">
        <h2 className="text-[13.5px] text-white">Security configuration</h2>
        <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-muted">
          <li>• Exactly one admin account is authorized; there is no public admin registration.</li>
          <li>• Server-side authorization is required for every admin action, in addition to database row-level security.</li>
          <li>• Passwords are hashed by Supabase Auth; the site never stores or logs passwords, OAuth tokens, or secrets.</li>
          <li>• Receipts and product files live in private storage buckets and are served only through short-lived signed links.</li>
          <li>• Login, registration, password reset, ordering, and receipt uploads are rate-limited in the database.</li>
        </ul>
      </div>
    </div>
  );
}
