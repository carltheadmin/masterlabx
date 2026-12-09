import type { Metadata } from "next";
import { Mail, MessageCircle, Clock, ShieldAlert } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getSiteContent } from "@/lib/settings";
import { supportEmail, discordUrl } from "@/lib/env";
import { ContactSection } from "@/components/site/contact-section";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact MasterLabX support through the official Discord server or official.masterlabx@gmail.com.",
};

export default async function ContactPage() {
  const locale = await getLocale();
  const content = await getSiteContent();
  const page = content.contactPage;

  return (
    <>
      <section className="relative overflow-hidden border-b border-line/60">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 right-1/4 h-[360px] w-[600px] rounded-full opacity-40 blur-[110px]"
          style={{ background: "radial-gradient(circle, rgba(112,40,232,0.24), transparent 70%)" }}
        />
        <div className="container-x relative py-14 md:py-20">
          <p className="eyebrow mb-4">{content.contact.eyebrow[locale]}</p>
          <h1 className="h1 max-w-3xl text-white">{page.title[locale]}</h1>
          <p className="lede mt-5 max-w-2xl">{page.description[locale]}</p>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-5 lg:grid-cols-2">
          <div className="card relative overflow-hidden p-7 sm:p-9">
            <div
              aria-hidden
              className="absolute -right-16 -top-16 h-52 w-52 rounded-full opacity-60 blur-3xl"
              style={{ background: "radial-gradient(circle, rgba(139,92,246,0.25), transparent 70%)" }}
            />
            <div className="relative">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgba(139,92,246,0.32)] bg-[rgba(112,40,232,0.12)] text-lilac">
                <MessageCircle size={21} />
              </span>
              <h2 className="mt-5 text-[21px] text-white">{locale === "fil" ? "Suporta sa Discord" : "Discord Support"}</h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{page.discordBody[locale]}</p>
              <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-5">
                {locale === "fil" ? "Sumali sa Aming Discord" : "Join Our Discord"}
              </a>
              <p className="mt-3 break-all text-[11.5px] text-faint">{discordUrl}</p>
            </div>
          </div>

          <div className="card p-7 sm:p-9">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgba(139,92,246,0.32)] bg-[rgba(112,40,232,0.12)] text-lilac">
              <Mail size={21} />
            </span>
            <h2 className="mt-5 text-[21px] text-white">{locale === "fil" ? "Suporta sa Email" : "Email Support"}</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{page.emailBody[locale]}</p>
            <a href={`mailto:${supportEmail}?subject=MasterLabX%20support%20request`} className="btn btn-secondary mt-5">
              {locale === "fil" ? "Magpadala ng Email" : "Send an Email"}
            </a>
            <p className="mt-3 break-all text-[11.5px] text-faint">{supportEmail}</p>
          </div>

          <div className="card p-7 sm:p-9 lg:col-span-2">
            <div className="grid gap-7 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-[#0b0910] text-purple-bright">
                  <Clock size={16} />
                </span>
                <div>
                  <h3 className="text-[14px] text-white">{locale === "fil" ? "Manu-manong suporta" : "Human support"}</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
                    {locale === "fil"
                      ? "Walang chatbot dito. Sinasagot mismo ng support team ang mga mensahe, karaniwang may 1–2 araw na tagal."
                      : "No chatbot here. The support team answers messages directly, usually within 1–2 days."}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-[#0b0910] text-purple-bright">
                  <ShieldAlert size={16} />
                </span>
                <div>
                  <h3 className="text-[14px] text-white">{locale === "fil" ? "Isama ang Order ID" : "Include your Order ID"}</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
                    {locale === "fil"
                      ? "Makikita ang Order ID sa iyong account at hindi namin ito hihilingin sa pamamagitan ng password. Hindi kami kailanman hihingi ng password o OTP."
                      : "Find your Order ID in your account. We will never ask for your password or a one-time code."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ContactSection locale={locale} content={content} showHeading={false} />
    </>
  );
}
