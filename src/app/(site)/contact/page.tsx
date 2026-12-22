import type { Metadata } from "next";
import { Mail, MessageCircle, Clock, ShieldAlert } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getSiteContent } from "@/lib/settings";
import { supportEmail, discordUrl } from "@/lib/env";
import { PageHero } from "@/components/site/page-hero";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact FlowSkill support through the official Discord server or official.masterlabx@gmail.com.",
};

export default async function ContactPage() {
  const locale = await getLocale();
  const content = await getSiteContent();
  const page = content.contactPage;

  return (
    <>
      <PageHero eyebrow={content.contact.eyebrow[locale]} title={page.title[locale]} description={page.description[locale]} />

      <section className="section">
        <div className="container-x grid-stack gap-5 lg:grid-cols-2">
          <div className="card card-glow relative overflow-hidden p-7 sm:p-8">
            <div
              aria-hidden
              className="absolute -right-20 -top-20 h-56 w-56 rounded-full opacity-70 blur-[70px]"
              style={{ background: "radial-gradient(circle, rgba(184,148,62,0.3), transparent 70%)" }}
            />
            <div className="relative">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-orange-bright/25 bg-orange/12 text-orange-light">
                <MessageCircle size={21} />
              </span>
              <h2 className="mt-5 text-[20px] tracking-[-0.03em] text-paper">{locale === "fil" ? "Suporta sa Discord" : "Discord Support"}</h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{page.discordBody[locale]}</p>
              <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-5">
                {locale === "fil" ? "Sumali sa Aming Discord" : "Join Our Discord"}
              </a>
              <p className="mt-3 break-all text-[11.5px] text-faint">{discordUrl}</p>
            </div>
          </div>

          <div className="card card-glow p-7 sm:p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-orange-bright/25 bg-orange/12 text-orange-light">
              <Mail size={21} />
            </span>
            <h2 className="mt-5 text-[20px] tracking-[-0.03em] text-paper">{locale === "fil" ? "Suporta sa Email" : "Email Support"}</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{page.emailBody[locale]}</p>
            <a href={`mailto:${supportEmail}?subject=FlowSkill%20support%20request`} className="btn btn-secondary mt-5">
              {locale === "fil" ? "Magpadala ng Email" : "Send an Email"}
            </a>
            <p className="mt-3 break-all text-[11.5px] text-faint">{supportEmail}</p>
          </div>

          <div className="card p-7 sm:p-8 lg:col-span-2">
            <div className="grid-stack gap-7 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-orange-bright/25 bg-orange/12 text-orange-light">
                  <Clock size={16} />
                </span>
                <div>
                  <h3 className="text-[14px] text-paper">{locale === "fil" ? "Manu-manong suporta" : "Human support"}</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
                    {locale === "fil"
                      ? "Walang chatbot dito. Sinasagot mismo ng support team ang mga mensahe, karaniwang may 1–2 araw na tagal."
                      : "No chatbot here. The support team answers messages directly, usually within 1–2 days."}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-orange-bright/25 bg-orange/12 text-orange-light">
                  <ShieldAlert size={16} />
                </span>
                <div>
                  <h3 className="text-[14px] text-paper">{locale === "fil" ? "Isama ang Order ID" : "Include your Order ID"}</h3>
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
    </>
  );
}
