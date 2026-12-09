import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getFaqs } from "@/lib/data";
import { getSiteContent } from "@/lib/settings";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { ContactSection } from "@/components/site/contact-section";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about MasterLabX products, bonuses, payments, manual verification, Gmail delivery, accounts, refunds, and licensing.",
};

export default async function FaqPage() {
  const locale = await getLocale();
  const [content, faqs] = await Promise.all([getSiteContent(), getFaqs()]);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line/60">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 left-1/4 h-[360px] w-[600px] rounded-full opacity-40 blur-[110px]"
          style={{ background: "radial-gradient(circle, rgba(112,40,232,0.24), transparent 70%)" }}
        />
        <div className="container-x relative py-14 md:py-20">
          <p className="eyebrow mb-4">FAQ</p>
          <h1 className="h1 max-w-3xl text-white">{content.faqPage.title[locale]}</h1>
          <p className="lede mt-5 max-w-2xl">{content.faqPage.description[locale]}</p>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {faqs.length > 0 ? (
              <FaqAccordion faqs={faqs} locale={locale} groupByCategory />
            ) : (
              <div className="card px-6 py-12 text-center text-[13.5px] text-muted">
                {locale === "fil" ? "Wala pang nailalathalang FAQ." : "No FAQs are published yet."}
              </div>
            )}
          </div>
          <aside className="lg:col-span-4">
            <div className="sticky top-[132px] space-y-4">
              <div className="card p-5">
                <h2 className="text-[15px] text-white">{locale === "fil" ? "Hindi nasagot ang tanong mo?" : "Still have a question?"}</h2>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
                  {locale === "fil"
                    ? "Sumulat sa support o sumali sa Discord. Isama ang Order ID kung tungkol ito sa isang order."
                    : "Email support or join Discord. Include your Order ID if the question is about an order."}
                </p>
                <Link href="/contact" className="btn btn-primary btn-sm mt-4 w-full">
                  {locale === "fil" ? "Pumunta sa Kontak" : "Go to Contact"} <ArrowRight size={13} />
                </Link>
              </div>
              <div className="card p-5">
                <h2 className="text-[15px] text-white">{locale === "fil" ? "Tungkol sa delivery" : "About delivery"}</h2>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
                  {locale === "fil"
                    ? "Manu-manong ipinapadala ang produkto sa rehistradong Gmail. Tingnan ang Inbox, Spam, at Promotions bago mag-report ng missing delivery."
                    : "Products are sent manually to your registered Gmail. Check Inbox, Spam, and Promotions before reporting a missing delivery."}
                </p>
                <Link href="/how-it-works" className="btn btn-secondary btn-sm mt-4 w-full">
                  {locale === "fil" ? "Paano ito gumagana" : "How it works"}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <ContactSection locale={locale} content={content} />
    </>
  );
}
