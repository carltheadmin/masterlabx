import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail, Wallet } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getSiteContent } from "@/lib/settings";
import { HowItWorks } from "@/components/site/home-sections";
import { ContactSection } from "@/components/site/contact-section";
import { SecurityNote } from "@/components/site/home-sections";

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
      <section className="relative overflow-hidden border-b border-line/60">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 left-1/3 h-[380px] w-[620px] rounded-full opacity-40 blur-[110px]"
          style={{ background: "radial-gradient(circle, rgba(112,40,232,0.25), transparent 70%)" }}
        />
        <div className="container-x relative py-14 md:py-20">
          <p className="eyebrow mb-4">{content.howItWorks.eyebrow[locale]}</p>
          <h1 className="h1 max-w-3xl text-white">{page.title[locale]}</h1>
          <p className="lede mt-5 max-w-2xl">{page.description[locale]}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/store" className="btn btn-primary">
              {content.hero.primaryLabel[locale]} <ArrowRight size={15} />
            </Link>
            <Link href="/faq" className="btn btn-secondary">
              {locale === "fil" ? "Tingnan ang FAQ" : "Read the FAQ"}
            </Link>
          </div>
        </div>
      </section>

      <div className="border-b border-line/60">
        <HowItWorks locale={locale} content={content} />
      </div>

      <section className="section">
        <div className="container-x grid gap-5 lg:grid-cols-2">
          <div className="card p-6 sm:p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[rgba(139,92,246,0.3)] bg-[rgba(112,40,232,0.1)] text-lilac">
              <Wallet size={19} />
            </span>
            <h2 className="mt-5 text-[20px] text-white">{page.paymentHeading[locale]}</h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">{page.paymentBody[locale]}</p>
            <ul className="mt-4 space-y-2">
              {[
                locale === "fil" ? "JPG, JPEG, PNG, o PDF na resibo" : "JPG, JPEG, PNG, or PDF receipts",
                locale === "fil" ? "Halaga, reference ID, at petsa ng bayad" : "Amount, reference ID, and payment date",
                locale === "fil" ? "Walang awtomatikong pag-apruba" : "No automatic approval",
                locale === "fil" ? "May dahilan kapag tinanggihan, at puwedeng magsumite muli" : "Rejections include a reason and allow resubmission",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-[12.5px] text-muted">
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-purple-bright" /> {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-6 sm:p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[rgba(139,92,246,0.3)] bg-[rgba(112,40,232,0.1)] text-lilac">
              <Mail size={19} />
            </span>
            <h2 className="mt-5 text-[20px] text-white">{page.deliveryHeading[locale]}</h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">{page.deliveryBody[locale]}</p>
            <div className="mt-4">
              <SecurityNote locale={locale} />
            </div>
            <div className="mt-4 rounded-xl border border-line bg-[#0b0910] px-4 py-3">
              <p className="text-[11.5px] font-semibold text-white">{locale === "fil" ? "Mga folder na dapat tingnan" : "Folders to check"}</p>
              <p className="mt-1 text-[12px] text-muted">Inbox · Spam · Promotions</p>
            </div>
          </div>
        </div>

        <div className="container-x mt-8">
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[rgba(139,92,246,0.3)] bg-[rgba(112,40,232,0.07)] px-6 py-6 sm:flex-row sm:items-center">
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
