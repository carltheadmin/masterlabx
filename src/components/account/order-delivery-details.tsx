import { CheckCircle2, Download, ExternalLink, Link2 } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import type { OrderDelivery } from "@/lib/types";
import { formatDateTime } from "@/lib/format";

export function OrderDeliveryDetails({ delivery, locale }: { delivery: OrderDelivery | null | undefined; locale: Locale }) {
  // Customer reads contain only the immutable last-successful-send snapshot.
  // A later failed resend may leave the workflow status as failed while the
  // previous delivery remains valid and revisitable.
  if (!delivery || !delivery.sent_at) return null;
  const extraLinks = Array.isArray(delivery.additional_links) ? delivery.additional_links : [];

  return (
    <section className="mt-4 rounded-xl border border-[rgba(184,148,62,0.34)] bg-[rgba(184,148,62,0.06)] p-4 sm:p-5">
      <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-orange-light">
        <CheckCircle2 size={14} /> {locale === "fil" ? "Naihatid ang mga file" : "Your files are delivered"}
      </div>
      {delivery.sent_at && <p className="mt-1 text-[10.5px] text-faint">{locale === "fil" ? "Naipadala" : "Sent"} {formatDateTime(delivery.sent_at, locale)}</p>}
      <p className="mt-3 whitespace-pre-wrap break-words text-[12.5px] leading-relaxed text-paper">{delivery.message}</p>
      <a href={delivery.drive_folder_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm mt-4 w-full justify-center sm:w-auto">
        <Download size={13} /> {locale === "fil" ? "Buksan ang download folder" : "Open download folder"} <ExternalLink size={11} />
      </a>
      {extraLinks.length > 0 && (
        <div className="mt-4 border-t border-line/70 pt-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-faint">{locale === "fil" ? "Karagdagang links" : "Additional links"}</p>
          <ul className="mt-2 space-y-2">
            {extraLinks.map((link, index) => (
              <li key={`${link.url}-${index}`}>
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-2 break-all text-[12px] font-semibold text-orange-light underline decoration-orange-light/30 underline-offset-2 hover:text-paper">
                  <Link2 size={12} className="shrink-0" /> {link.label} <ExternalLink size={10} className="shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
