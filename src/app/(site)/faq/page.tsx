import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getFaqs } from "@/lib/data";
import { getSiteContent } from "@/lib/settings";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { HeroFacts, PageHero } from "@/components/site/page-hero";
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
      <PageHero
        eyebrow="FAQ"
        title={content.faqPage.title[locale]}
        description={content.faqPage.description[locale]}
        aside={<HeroFacts locale={locale} />}
      />

      <section className="section pt-12! md:pt-14!">
        <div className="container-x grid-stack gap-8 lg:grid-cols-12 lg:gap-12">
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
            <div className="space-y-3.5 lg:sticky lg:top-[calc(var(--sticky-offset)+8px)]">
              <div className="card p-5">
                <h2 className="text-[14px] tracking-[-0.02em] text-white">{locale === "fil" ? "Hindi nasagot ang tanong mo?" : "Still have a question?"}</h2>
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
                <h2 className="text-[14px] tracking-[-0.02em] text-white">{locale === "fil" ? "Tungkol sa delivery" : "About delivery"}</h2>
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
