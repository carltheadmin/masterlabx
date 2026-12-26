import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, Copy, Mail, ShieldAlert, ShieldCheck } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getSiteContent } from "@/lib/settings";
import { getTrackedOrder, PAYMENT_LABELS, publicStatusLabel } from "@/lib/orders";
import { supabaseAdminConfigured } from "@/lib/supabase/admin";
import { formatDateTime, formatMoney } from "@/lib/format";
import { ReceiptResubmit } from "@/components/account/receipt-resubmit";
import { OrderDeliveryDetails } from "@/components/account/order-delivery-details";
import { ProductBanner } from "@/components/site/product-card";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = {
  title: "Order status",
  robots: { index: false, follow: false },
  // The tracking token lives in the query string; never forward it elsewhere.
  referrer: "no-referrer",
};

export default async function TrackOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ t?: string; new?: string }>;
}) {
  const { code } = await params;
  const { t: token, new: isNew } = await searchParams;
  const [locale, content] = await Promise.all([getLocale(), getSiteContent()]);
  if (!supabaseAdminConfigured()) return <InvalidLink locale={locale} />;
  const order = await getTrackedOrder(code, token ?? null);

  if (!order) return <InvalidLink locale={locale} />;

  const status = order.publicStatus;
  const tone =
    status === "approved"
      ? { ring: "border-[rgba(52,211,153,0.35)]", bg: "bg-[rgba(16,185,129,0.07)]", text: "text-emerald-300", Icon: CheckCircle2 }
      : status === "declined"
        ? { ring: "border-[rgba(248,113,113,0.35)]", bg: "bg-[rgba(239,68,68,0.07)]", text: "text-red-300", Icon: AlertTriangle }
        : { ring: "border-[rgba(251,191,36,0.35)]", bg: "bg-[rgba(245,158,11,0.07)]", text: "text-amber-300", Icon: Clock };
  const StatusIcon = tone.Icon;

  return (
    <div className="relative overflow-x-clip">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[380px]">
        <div className="grid-bg absolute inset-0" />
        <div
          className="absolute -top-40 left-1/2 h-[380px] w-[760px] -translate-x-1/2 rounded-full opacity-45 blur-[120px]"
          style={{ background: "radial-gradient(ellipse, rgba(184,148,62,0.3), transparent 70%)" }}
        />
      </div>

      <div className="container-x relative pb-16 pt-8 md:pb-20 md:pt-10">
        <div className="mx-auto max-w-[640px]">
          <div className="flex justify-center">
            <Logo height={22} />
          </div>

          {/* headline */}
          <div className="mt-7 text-center">
            <p className="eyebrow mb-2.5">
              {isNew === "1" && status === "pending"
                ? locale === "fil" ? "Natanggap ang order" : "Order received"
                : locale === "fil" ? "Katayuan ng order" : "Order status"}
            </p>
            <h1 className="mt-0 text-[26px] leading-[1.12] tracking-[-0.035em] text-paper sm:text-[32px]">
              {isNew === "1" && status === "pending"
                ? locale === "fil" ? "Hinihintay ang verification ng order mo" : "Your order is pending verification"
                : publicStatusHeadline(status, locale)}
            </h1>
            <p className="mx-auto mt-3 max-w-[46ch] text-[12.5px] leading-relaxed text-muted">
              {status === "pending"
                ? locale === "fil"
                  ? "Manu-manong sinusuri ng aming admin ang resibo mo. Karaniwang 1–24 oras. I-save ang link sa ibaba para mabalikan ito — hindi na kailangan ng account."
                  : "Our admin reviews your receipt by hand, usually within 1–24 hours. Save the private link below so you can come back — no account needed."
                : status === "approved"
                  ? locale === "fil"
                    ? "Aprubado na ang bayad mo. Ipapadala ng admin ang produkto sa Gmail na inilagay mo."
                    : "Your payment is approved. The admin will send your product to the Gmail you entered."
                  : locale === "fil"
                    ? "Hindi ma-verify ang resibo mo. Tingnan ang dahilan sa ibaba at magsumite ng bagong resibo."
                    : "We could not verify your receipt. Read the reason below and submit a corrected one."}
            </p>
          </div>

          {/* status card */}
          <div className={`mt-6 rounded-2xl border ${tone.ring} ${tone.bg} p-4 sm:p-5`}>
            <div className="flex items-start gap-3">
              <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${tone.ring} bg-ink/40`}>
                <StatusIcon size={17} className={tone.text} />
              </span>
              <div className="min-w-0 flex-1">
                <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${tone.text}`}>{publicStatusLabel(status, locale)}</p>
                <p className="mt-1 font-[family-name:var(--font-display)] text-[17px] font-bold tracking-[-0.01em] text-paper">{order.order_code}</p>
                <p className="mt-0.5 text-[11.5px] text-muted">
                  {locale === "fil" ? "Isinumite noong" : "Submitted"} {formatDateTime(order.created_at, locale)}
                </p>
              </div>
            </div>

            {status === "approved" && order.admin_message && (
              <div className="mt-3.5 rounded-xl border border-[rgba(52,211,153,0.25)] bg-ink/50 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-300/80">
                  {locale === "fil" ? "Mensahe ng admin" : "Message from the admin"}
                </p>
                <p className="mt-1.5 whitespace-pre-wrap break-words text-[12.5px] leading-relaxed text-paper">{order.admin_message}</p>
              </div>
            )}

            {status === "declined" && order.rejection_reason && (
              <div className="mt-3.5 rounded-xl border border-[rgba(248,113,113,0.25)] bg-ink/50 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-red-300/80">
                  {locale === "fil" ? "Dahilan" : "Reason"}
                </p>
                <p className="mt-1.5 whitespace-pre-wrap break-words text-[12.5px] leading-relaxed text-paper">{order.rejection_reason}</p>
              </div>
            )}
          </div>

          <div className="panel mt-4 flex items-center gap-3 p-3.5 sm:gap-4 sm:p-4">
            <div className="relative h-[62px] w-[86px] shrink-0 overflow-hidden rounded-lg border border-line bg-elevated sm:h-[76px] sm:w-[108px]">
              {order.product_banner_path ? <ProductBanner path={order.product_banner_path} alt={order.product_name} /> : <div className="flex h-full items-center justify-center text-[9px] font-bold uppercase tracking-[0.1em] text-orange-light">FlowSkill</div>}
            </div>
            <div className="min-w-0">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.13em] text-faint">{locale === "fil" ? "Produkto" : "Product"}</p>
              <p className="mt-1 break-words text-[13px] font-semibold leading-snug text-paper">{order.product_name}</p>
              <p className="mt-1 text-[10.5px] text-muted">{locale === "fil" ? "Bayad" : "Payment"}: {status === "approved" ? (locale === "fil" ? "Na-verify" : "Verified") : publicStatusLabel(status, locale)} · {locale === "fil" ? "Delivery" : "Delivery"}: {order.delivery ? (locale === "fil" ? "Naihatid" : "Delivered") : (locale === "fil" ? "Naghihintay" : "Pending")}</p>
            </div>
          </div>

          {/* order details */}
          <section className="panel mt-4 p-4 sm:p-5">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.12em] text-faint">
              {locale === "fil" ? "Detalye ng order" : "Order details"}
            </h2>
            <dl className="mt-3 space-y-2 text-[12px]">
              <Row label={locale === "fil" ? "Pangalan" : "Name"} value={order.customer_name} />
              <Row label="Gmail" value={order.customer_email} />
              <Row
                label={locale === "fil" ? "Produkto" : "Product"}
                value={
                  <Link href={`/product/${order.product_slug}`} className="text-orange-light underline decoration-orange-light/30 underline-offset-2 hover:text-paper">
                    {order.product_name}
                  </Link>
                }
              />
              <Row label={locale === "fil" ? "Paraan ng bayad" : "Payment method"} value={PAYMENT_LABELS[order.payment_method] ?? order.payment_method} />
              <Row
                label={locale === "fil" ? "Halaga" : "Amount"}
                value={formatMoney(order.amount_expected, order.currency === "USD" ? "USD" : "PHP")}
              />
              {order.reference_id && <Row label={locale === "fil" ? "Reference" : "Reference ID"} value={order.reference_id} />}
              {order.paid_on && <Row label={locale === "fil" ? "Petsa ng bayad" : "Date paid"} value={order.paid_on} />}
              {order.receipt_name && (
                <Row
                  label={locale === "fil" ? "Resibo" : "Receipt"}
                  value={order.receipt_url ? (
                    <a href={order.receipt_url} target="_blank" rel="noreferrer noopener" className="text-orange-light underline decoration-orange-light/30 underline-offset-2 hover:text-paper">
                      {order.receipt_name}
                    </a>
                  ) : order.receipt_name}
                />
              )}
            </dl>

            {order.receipt_url && (
              <details className="group mt-3 rounded-xl border border-line bg-ink-2">
                <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2.5 text-[11.5px] font-semibold text-paper [&::-webkit-details-marker]:hidden">
                  {locale === "fil" ? "Tingnan ang isinumiteng resibo" : "View submitted receipt"}
                  <ArrowRight size={13} className="text-faint transition-transform group-open:rotate-90" />
                </summary>
                <div className="border-t border-line p-3">
                  {order.receipt_name?.toLowerCase().endsWith(".pdf") ? (
                    <a href={order.receipt_url} target="_blank" rel="noreferrer noopener" className="btn btn-secondary btn-sm w-full">
                      {locale === "fil" ? "Buksan ang PDF" : "Open PDF"}
                    </a>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={order.receipt_url} alt="Submitted receipt" className="mx-auto max-h-[420px] w-auto max-w-full rounded-lg border border-line" />
                  )}
                  <p className="mt-2 text-center text-[10.5px] text-faint">
                    {locale === "fil" ? "Pribadong link · 5 minuto lang" : "Private link · expires in 5 minutes"}
                  </p>
                </div>
              </details>
            )}
          </section>

          <OrderDeliveryDetails delivery={order.delivery} locale={locale} />

          {/* resubmit after a decline */}
          {status === "declined" && (
            <section className="panel mt-4 p-4 sm:p-5">
              <h2 className="text-[13px] font-bold uppercase tracking-[0.12em] text-faint">
                {locale === "fil" ? "Magsumite ng bagong resibo" : "Submit a corrected receipt"}
              </h2>
              <ReceiptResubmit
                orderId={order.id}
                token={token}
                currency={order.currency === "USD" ? "USD" : "PHP"}
                defaultAmount={order.amount_expected ?? undefined}
                locale={locale}
              />
            </section>
          )}

          {/* private link */}
          <section className="mt-4 rounded-2xl border border-line bg-ink-2 p-4">
            <div className="flex items-start gap-2.5">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-orange-bright" />
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-paper">
                  {locale === "fil" ? "Ito ang iyong pribadong link" : "This is your private link"}
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                  {locale === "fil"
                    ? "I-bookmark ito para makita ang status anumang oras. Huwag ibahagi — sinuman na may link ay makikita ang order na ito."
                    : "Bookmark it to check this order anytime. Do not share it — anyone with the link can see this order."}
                </p>
                <p className="mt-2 break-all rounded-lg border border-line bg-ink px-2.5 py-2 font-mono text-[10.5px] leading-relaxed text-orange-light/90">
                  /order/{order.order_code}?t={token}
                </p>
              </div>
            </div>
          </section>

          <p className="mt-4 flex items-start justify-center gap-1.5 text-center text-[11px] leading-relaxed text-faint">
            <Mail size={12} className="mt-0.5 shrink-0" />
            {locale === "fil"
              ? "Delivery sa Gmail — hindi sa chat. Titingnan din namin ang inbox mo kung may tanong."
              : "Delivery happens over Gmail — not chat. Check the inbox you gave us."}
          </p>
          <p className="mt-1.5 px-2 text-center text-[10px] leading-relaxed text-faint/80">{content.trust.note[locale]}</p>
        </div>
      </div>
    </div>
  );
}

function publicStatusHeadline(status: "pending" | "approved" | "declined", locale: "en" | "fil") {
  if (status === "approved") return locale === "fil" ? "Aprubado ang order mo" : "Your order is approved";
  if (status === "declined") return locale === "fil" ? "Kailangan ng bagong resibo" : "Your receipt needs another look";
  return locale === "fil" ? "Hinihintay ang verification" : "Pending verification";
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line/70 pb-2 last:border-0 last:pb-0">
      <dt className="shrink-0 text-faint">{label}</dt>
      <dd className="min-w-0 break-words text-right font-semibold text-paper">{value}</dd>
    </div>
  );
}

function InvalidLink({ locale }: { locale: "en" | "fil" }) {
  return (
    <div className="container-x relative flex min-h-[62vh] items-center justify-center py-16">
      <div className="w-full max-w-[460px] text-center">
        <div className="flex justify-center">
          <Logo height={22} />
        </div>
        <span className="mx-auto mt-7 flex h-12 w-12 items-center justify-center rounded-full border border-[rgba(248,113,113,0.35)] bg-[rgba(239,68,68,0.07)]">
          <ShieldAlert size={20} className="text-red-300" />
        </span>
        <h1 className="mt-4 text-[22px] tracking-[-0.03em] text-paper">
          {locale === "fil" ? "Hindi mabuksan ang link na ito" : "This link cannot be opened"}
        </h1>
        <p className="mx-auto mt-2 max-w-[38ch] text-[12.5px] leading-relaxed text-muted">
          {locale === "fil"
            ? "Kailangan ng order reference at ng pribadong token. Kopyahin muli ang buong link mula sa confirmation page o sa email ng order."
            : "It needs the order reference plus its private token. Copy the full link from your confirmation page or order email again."}
        </p>
        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <Link href="/store" className="btn btn-primary btn-sm">
            {locale === "fil" ? "Bumalik sa store" : "Back to the store"} <ArrowRight size={13} />
          </Link>
          <Link href="/track" className="btn btn-secondary btn-sm">
            {locale === "fil" ? "Hanapin ang order" : "Find your order"}
          </Link>
        </div>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-[10.5px] text-faint">
          <Copy size={11} /> {locale === "fil" ? "Huwag baguhin ang link" : "Do not shorten or edit the link"}
        </p>
      </div>
    </div>
  );
}
