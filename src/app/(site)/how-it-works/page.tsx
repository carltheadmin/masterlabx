import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail, Wallet } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getSiteContent } from "@/lib/settings";
import { HowItWorks } from "@/components/site/home-sections";
import { ContactSection } from "@/components/site/contact-section";
import { SecurityNote } from "@/components/site/home-sections";
import { HeroFacts, PageHero } from "@/components/site/page-hero";

export const metadata: Metadata = {
  title: "How It Works",
  description: "Eight clear steps from browsing a Claude Skill to receiving it in your registered Gmail, plus how manual payment review works.",
};

export default async function HowItWorksPage() {
  const locale = await getLocale();
  const content = await getSiteContent();
  const page = content.howItWorksPage;

  return (
    <>
      <PageHero
        eyebrow={content.howItWorks.eyebrow[locale]}
        title={page.title[locale]}
        description={page.description[locale]}
        actions={
          <>
            <Link href="/store" className="btn btn-primary">
              {content.hero.primaryLabel[locale]} <ArrowRight size={15} />
            </Link>
            <Link href="/faq" className="btn btn-secondary">
              {locale === "fil" ? "Tingnan ang FAQ" : "Read the FAQ"}
            </Link>
          </>
        }
        aside={<HeroFacts locale={locale} />}
      />

      <div className="border-b border-white/[0.06]">
        <HowItWorks locale={locale} content={content} showEyebrow={false} />
      </div>

      <section className="section">
        <div className="container-x grid-stack gap-5 lg:grid-cols-2">
          <div className="card card-glow p-6 sm:p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-orange-bright/25 bg-orange/12 text-orange-light">
              <Wallet size={19} />
            </span>
            <h2 className="mt-5 text-[19px] tracking-[-0.03em] text-white">{page.paymentHeading[locale]}</h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">{page.paymentBody[locale]}</p>
            <ul className="mt-4 space-y-2">
              {[
                locale === "fil" ? "JPG, JPEG, PNG, o PDF na resibo" : "JPG, JPEG, PNG, or PDF receipts",
                locale === "fil" ? "Halaga, reference ID, at petsa ng bayad" : "Amount, reference ID, and payment date",
                locale === "fil" ? "Walang awtomatikong pag-apruba" : "No automatic approval",
                locale === "fil" ? "May dahilan kapag tinanggihan, at puwedeng magsumite muli" : "Rejections include a reason and allow resubmission",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-[12.5px] text-muted">
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-orange-bright" /> {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="card card-glow p-6 sm:p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-orange-bright/25 bg-orange/12 text-orange-light">
              <Mail size={19} />
            </span>
            <h2 className="mt-5 text-[19px] tracking-[-0.03em] text-white">{page.deliveryHeading[locale]}</h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">{page.deliveryBody[locale]}</p>
            <div className="mt-4">
              <SecurityNote locale={locale} />
            </div>
            <div className="mt-4 rounded-xl border border-line bg-ink-2 px-4 py-3">
              <p className="text-[11.5px] font-semibold text-white">{locale === "fil" ? "Mga folder na dapat tingnan" : "Folders to check"}</p>
              <p className="mt-1 text-[12px] text-muted">Inbox · Spam · Promotions</p>
            </div>
          </div>
        </div>

        <div className="container-x mt-8">
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-orange-bright/25 bg-orange/[0.07] px-6 py-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-[18px] text-white">{locale === "fil" ? "Handa nang mag-order?" : "Ready to place an order?"}</h2>
              <p className="mt-1 text-[13px] text-muted">
                {locale === "fil"
                  ? "Isang produkto kada order. Walang cart, walang komplikadong checkout."
                  : "One product per order. No cart, no complicated checkout."}
              </p>
            </div>
            <Link href="/store" className="btn btn-primary">
              {content.hero.primaryLabel[locale]} <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <ContactSection locale={locale} content={content} />
    </>
  );
}
