import { MailCheck, ShieldCheck } from "lucide-react";
import { getAuthContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import { ProfileSettingsForm, SecuritySettings, ResendVerification } from "@/components/account/settings-forms";
import { signOutAction } from "@/lib/actions/auth";
import { LogOut } from "lucide-react";

export const metadata = { title: "Account Settings" };

export default async function SettingsPage() {
  const auth = await getAuthContext();
  if (!auth) return null;
  const locale = await getLocale();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[20px] text-paper">{t(locale, "account.settings")}</h1>
        <p className="mt-1 text-[12.5px] text-muted">
          {locale === "fil" ? "Pamahalaan ang iyong profile, email, at seguridad." : "Manage your profile, email, and security."}
        </p>
      </div>

      <div className="card p-5">
        <h2 className="text-[15px] text-paper">{locale === "fil" ? "Impormasyon ng Profile" : "Profile information"}</h2>
        <p className="mt-1 text-[12px] text-faint">
          {locale === "fil"
            ? "Gumamit ng aktibong email address — dito ipapadala ang delivery details ng Claude Skill mo."
            : "Use an active email address — your Claude Skill delivery details are sent there."}
        </p>
        <div className="mt-4">
          <ProfileSettingsForm
            locale={locale}
            profile={{
              fullName: auth.profile?.full_name ?? "",
              country: auth.profile?.country ?? "",
              locale: (auth.profile?.locale === "fil" ? "fil" : "en") as "en" | "fil",
            }}
            email={auth.user.email}
            verified={auth.emailVerified}
          />
        </div>
      </div>

      <div className="grid-stack gap-5 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="flex items-center gap-2 text-[15px] text-paper">
            <MailCheck size={16} className="text-orange-bright" /> {locale === "fil" ? "Email verification" : "Email verification"}
          </h2>
          <p className="mt-1 text-[12px] leading-relaxed text-faint">
            {auth.emailVerified
              ? locale === "fil"
                ? "Na-verify na ang email address mo."
                : "Your email address is verified."
              : locale === "fil"
                ? "Hindi pa na-verify. Buksan ang link sa iyong email o magpadala muli."
                : "Not verified yet. Open the link in your email or resend it."}
          </p>
          <p className="mt-3 break-all text-[12.5px] font-semibold text-paper">{auth.user.email}</p>
          {!auth.emailVerified && (
            <div className="mt-4">
              <ResendVerification locale={locale} email={auth.user.email} />
            </div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="flex items-center gap-2 text-[15px] text-paper">
            <ShieldCheck size={16} className="text-orange-bright" /> {locale === "fil" ? "Seguridad" : "Security"}
          </h2>
          <p className="mt-1 text-[12px] leading-relaxed text-faint">
            {locale === "fil"
              ? "Magpadala ng secure na reset link sa iyong email upang magtakda ng bagong password."
              : "Send a secure reset link to your email to set a new password."}
          </p>
          <div className="mt-4">
            <SecuritySettings locale={locale} email={auth.user.email} />
          </div>
          <form action={signOutAction} className="mt-4 border-t border-line pt-4">
            <button type="submit" className="btn btn-secondary btn-sm">
              <LogOut size={13} /> {t(locale, "nav.logout")}
            </button>
          </form>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-ink-2 px-4 py-3">
        <p className="text-[11.5px] leading-relaxed text-faint">
          {locale === "fil"
            ? "Hindi kailanman hihingi ang FlowSkill ng password, OTP, o bayad sa labas ng website. I-report ang kahina-hinalang mensahe sa official.masterlabx@gmail.com."
            : "FlowSkill never asks for your password, one-time code, or payment outside this website. Report suspicious messages to official.masterlabx@gmail.com."}
        </p>
      </div>
    </div>
  );
}
