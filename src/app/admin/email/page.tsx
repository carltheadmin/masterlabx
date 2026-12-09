import { AdminPageHeader } from "@/components/admin/admin-shell";
import { getEmailSettings } from "@/lib/settings";
import { EmailSettingsForm } from "@/components/admin/email-settings-form";
import { getAuthConfigSafe } from "@/lib/email-status";

export const metadata = { title: "Email Settings · Admin" };

export default async function AdminEmailPage() {
  const settings = await getEmailSettings();
  const status = await getAuthConfigSafe();

  return (
    <div>
      <AdminPageHeader
        title="Email settings"
        description="Transactional email is handled by Supabase Auth; product delivery stays manual through Gmail."
      />

      <div className="mb-4 grid-stack gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-faint">Email auth</p>
          <p className="mt-1 text-[13px] font-semibold text-white">{status.emailEnabled ? "Enabled" : "Unavailable"}</p>
        </div>
        <div className="card p-4">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-faint">Email confirmation</p>
          <p className="mt-1 text-[13px] font-semibold text-white">{status.confirmationRequired ? "Required" : "Not required"}</p>
        </div>
        <div className="card p-4">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-faint">Custom SMTP</p>
          <p className="mt-1 text-[13px] font-semibold text-white">{status.customSmtp ? "Configured" : "Supabase default sender"}</p>
        </div>
      </div>

      {!status.customSmtp && (
        <p className="mb-4 rounded-xl border border-[rgba(251,191,36,0.3)] bg-[rgba(245,158,11,0.06)] px-4 py-3 text-[11.5px] leading-relaxed text-amber-100/85">
          Verification and reset emails currently use Supabase&apos;s shared default sender, which has tight rate limits and may land in Spam. To send from official.masterlabx@gmail.com you must configure custom SMTP in Supabase with a Google App Password. This website will never ask for your normal Gmail password, and I have not changed any SMTP credentials.
        </p>
      )}

      <div className="card p-5">
        <EmailSettingsForm settings={settings} />
      </div>
    </div>
  );
}
