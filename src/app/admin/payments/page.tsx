import { AdminPageHeader } from "@/components/admin/admin-shell";
import { getPaymentSettings } from "@/lib/settings";
import { PaymentSettingsForm } from "@/components/admin/payment-settings-form";
import { publicEnv } from "@/lib/env";

export const metadata = { title: "Payment Settings · Admin" };

export default async function AdminPaymentsPage() {
  const settings = await getPaymentSettings();
  const enabled = settings.methods.filter((method) => method.enabled).length;

  return (
    <div>
      <AdminPageHeader
        title="Payment settings"
        description="Only enabled methods appear at checkout. Customer receipts are always reviewed manually — nothing is approved automatically."
      />
      <div className="mb-4 rounded-xl border border-line bg-[#0b0910] px-4 py-3">
        <p className="text-[11.5px] leading-relaxed text-muted">
          <strong className="text-white">{enabled}</strong> of {settings.methods.length} methods enabled. The supplied GCash, Maya, and GoTyme screenshots mask part of the account number, and PayPal had no details supplied. Add the real account information before enabling those methods — the store will not guess or invent it.
        </p>
      </div>
      <PaymentSettingsForm settings={settings} configuredSecret={Boolean(process.env.SUPABASE_SECRET_KEY) && Boolean(publicEnv.supabaseUrl)} />
    </div>
  );
}
