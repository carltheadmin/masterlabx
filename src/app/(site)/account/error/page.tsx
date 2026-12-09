import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";

export default async function AccountErrorPage() {
  const locale = await getLocale();
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <ShieldAlert size={26} className="text-purple-bright" />
      <h1 className="mt-4 text-[24px] text-white">{t(locale, "admin.noAccess")}</h1>
      <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted">
        {locale === "fil"
          ? "Ang admin area ay para lamang sa awtorisadong admin. Bumalik sa iyong account o makipag-ugnayan sa support."
          : "The admin area is restricted to the authorized administrator. Return to your account or contact support."}
      </p>
      <Link href="/account" className="btn btn-primary btn-sm mt-5">
        {t(locale, "account.title")}
      </Link>
    </div>
  );
}
