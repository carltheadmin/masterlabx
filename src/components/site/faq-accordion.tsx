import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { Faq } from "@/lib/types";
import type { Locale } from "@/lib/i18n";

export function FaqAccordion({ faqs, locale, groupByCategory = false }: { faqs: Faq[]; locale: Locale; groupByCategory?: boolean }) {
  const groups = new Map<string, Faq[]>();
  for (const faq of faqs) {
    const key = locale === "fil" ? faq.category_fil || faq.category_en : faq.category_en;
    const list = groups.get(key) ?? [];
    list.push(faq);
    groups.set(key, list);
  }

  const renderItem = (faq: Faq) => {
    const question = locale === "fil" && faq.question_fil ? faq.question_fil : faq.question_en;
    const answer = locale === "fil" && faq.answer_fil ? faq.answer_fil : faq.answer_en;
    return (
      <details key={faq.id} className="group border-b border-line/80 last:border-0">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left [&::-webkit-details-marker]:hidden">
          <span className="text-[14.5px] font-semibold leading-snug text-paper">{question}</span>
          <ChevronDown size={17} className="shrink-0 text-faint transition-transform duration-200 group-open:rotate-180 group-open:text-orange-bright" />
        </summary>
        <div className="pb-5 pr-8 text-[13.5px] leading-relaxed text-muted">
          {answer.split(/(https:\/\/[^\s]+)/g).map((part, index) =>
            part.startsWith("https://") ? (
              <a key={index} href={part} target="_blank" rel="noopener noreferrer" className="link break-all">
                {part}
              </a>
            ) : (
              <span key={index}>{part}</span>
            )
          )}
        </div>
      </details>
    );
  };

  if (!groupByCategory) {
    return <div className="card divide-y divide-line/60 px-5 sm:px-7">{faqs.map(renderItem)}</div>;
  }

  return (
    <div className="space-y-8">
      {Array.from(groups.entries()).map(([category, items]) => (
        <section key={category}>
          <h2 className="mb-3 font-[family-name:var(--font-display)] text-[12px] font-bold uppercase tracking-[0.18em] text-orange-light">
            {category}
          </h2>
          <div className="card divide-y divide-line/60 px-5 sm:px-7">{items.map(renderItem)}</div>
        </section>
      ))}
    </div>
  );
}

export function FaqPreviewFooter({ locale }: { locale: Locale }) {
  return (
    <Link href="/faq" className="btn btn-secondary">
      {locale === "fil" ? "Tingnan ang lahat ng FAQ" : "Read all FAQs"}
    </Link>
  );
}
