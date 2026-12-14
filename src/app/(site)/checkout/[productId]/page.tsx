import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Gift, Info, Lock, ShieldCheck, ShoppingBag, Video } from "lucide-react";
import { getProductById } from "@/lib/data";
import { getLocale } from "@/lib/locale";
import { getPaymentSettings, getSiteContent } from "@/lib/settings";
import { t } from "@/lib/i18n";
import { bannerUrl, formatMoney } from "@/lib/format";
import { GuestCheckoutForm } from "@/components/site/guest-checkout-form";
import { placeOrderAction } from "@/lib/actions/checkout";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  const [product, locale, payments, content] = await Promise.all([
    getProductById(productId),
    getLocale(),
    getPaymentSettings(),
    getSiteContent(),
  ]);

  if (!product || product.status !== "published") notFound();

  const enabledMethods = payments.methods.filter((method) => method.enabled);
  const title = locale === "fil" && product.name_fil ? product.name_fil : product.name;
  const banner = bannerUrl(product.banner_path);
  const phpPrice = product.price_php !== null ? formatMoney(product.price_php, "PHP") : null;
  const usdPrice = formatMoney(product.price_usd, "USD");

  return (
    <div className="relative overflow-x-clip">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[380px]">
        <div className="grid-bg absolute inset-0" />
        <div
          className="absolute -top-40 left-1/2 h-[380px] w-[760px] -translate-x-1/2 rounded-full opacity-45 blur-[120px]"
          style={{ background: "radial-gradient(ellipse, rgba(255,121,0,0.3), transparent 70%)" }}
        />
      </div>
      <div className="container-x relative pb-14 pt-6 md:pb-20 md:pt-8">
        <Link href={`/product/${product.slug}`} className="inline-flex items-center gap-1.5 text-[11.5px] text-faint transition-colors hover:text-white">
          <ArrowLeft size={13} /> {t(locale, "common.back")}
        </Link>

        <div className="mt-6">
          <p className="eyebrow mb-3">{t(locale, "checkout.title")}</p>
          <h1 className="h2 text-white">{locale === "fil" ? "Kumpirmahin ang iyong order" : "Confirm your order"}</h1>
          <p className="mt-2 text-[12.5px] text-faint">{t(locale, "checkout.onePerOrder")}</p>
        </div>

        <div className="mt-8 grid-stack gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
          <div className="space-y-5">
            <section className="panel p-5 sm:p-6">
              <h2 className="text-[15px] tracking-[-0.02em] text-white">
                {product.is_free
                  ? locale === "fil" ? "I-claim ang libreng produkto" : "Claim this free product"
                  : locale === "fil" ? "Kumpletuhin ang order" : "Complete your order"}
              </h2>
              {product.is_free && (
                <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[rgba(52,211,153,0.28)] bg-[rgba(16,185,129,0.06)] px-4 py-3">
                  <BadgeCheck size={15} className="mt-0.5 shrink-0 text-emerald-300" />
                  <p className="text-[12.5px] leading-relaxed text-emerald-100/90">{t(locale, "checkout.freeProduct")}</p>
                </div>
              )}
              {!product.is_free && enabledMethods.length === 0 ? (
                <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[rgba(251,191,36,0.3)] bg-[rgba(245,158,11,0.06)] px-4 py-3">
                  <Info size={15} className="mt-0.5 shrink-0 text-amber-300" />
                  <div>
                    <p className="text-[12.5px] leading-relaxed text-amber-100/90">{t(locale, "checkout.noMethods")}</p>
                    <Link href="/contact" className="btn btn-secondary btn-sm mt-3">
                      {t(locale, "nav.contact")}
                    </Link>
                  </div>
                </div>
              ) : (
                <GuestCheckoutForm
                  action={placeOrderAction}
                  productId={product.id}
                  isFree={product.is_free}
                  priceLabel={product.is_free ? t(locale, "common.free") : phpPrice ?? usdPrice}
                  methods={enabledMethods.map((method) => ({
                    id: method.id,
                    label: method.label,
                    region: method.region,
                    accountName: method.accountName,
                    accountNumber: method.accountNumber,
                    bankName: method.bankName,
                    qrPath: method.qrPath,
                    instructions: method.instructions[locale],
                    currency: method.region === "PH" ? "PHP" : "USD",
                  }))}
                  locale={locale}
                />
              )}
            </section>

            <section className="panel p-5 sm:p-6">
              <h2 className="text-[15px] tracking-[-0.02em] text-white">
                {locale === "fil" ? "Paano ito gumagana" : "How this works"}
              </h2>
              <ol className="mt-3 list-none space-y-2.5 pl-0">
                {[
                  {
                    en: "Fill in your name and Gmail, then pay with the method above.",
                    fil: "Ilagay ang pangalan at Gmail, tapos magbayad gamit ang paraan sa itaas.",
                  },
                  {
                    en: "Attach your receipt. It is stored privately — no public links.",
                    fil: "Ilakip ang resibo. Pribado itong nakaimbak — walang pampublikong link.",
                  },
                  {
                    en: "An admin verifies the payment by hand. You get a private status link to check anytime.",
                    fil: "Manu-manong ine-verify ng admin ang bayad. Makakakuha ka ng pribadong link para sa status.",
                  },
                ].map((item, index) => (
                  <li key={index} className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line-strong bg-elevated text-[10px] font-bold text-orange-light">
                      {index + 1}
                    </span>
                    <p className="text-[11.5px] leading-relaxed text-muted">{locale === "fil" ? item.fil : item.en}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-3.5 flex items-start gap-2 border-t border-white/[0.06] pt-3 text-[11.5px] leading-relaxed text-faint">
                <Lock size={13} className="mt-0.5 shrink-0 text-faint" />
                {locale === "fil"
                  ? "Pribadong ipinapadala ang mga file. Walang pampublikong download link."
                  : "Files are delivered privately. There are no public download links."}
              </p>
              <p className="mt-2 flex items-start gap-2 text-[11.5px] leading-relaxed text-faint">
                <ShieldCheck size={13} className="mt-0.5 shrink-0 text-faint" />
                {locale === "fil"
                  ? "Walang awtomatikong pag-apruba. Sinusuri ng tao ang bawat resibo."
                  : "Nothing is auto-approved. A person reviews every receipt."}
              </p>
            </section>
          </div>

          <aside>
            <div className="card overflow-hidden lg:sticky lg:top-[calc(var(--sticky-offset)+8px)]">
              <div className="border-b border-white/[0.06] bg-white/[0.02] px-5 py-3.5">
                <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] text-faint">
                  {t(locale, "checkout.summary")}
                </h2>
              </div>
              <div className="p-5">
                <div className="flex gap-3">
                  <div className="h-[64px] w-[114px] shrink-0 overflow-hidden rounded-lg border border-line bg-[#111111]">
                    {banner ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={banner} alt={product.banner_alt || title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Logo height={11} className="opacity-85" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold leading-snug text-white">{title}</p>
                    <p className="mt-1 line-clamp-2 text-[11.5px] text-faint">{product.short_desc}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-white/[0.06] pt-3 text-[12px] text-muted">
                  <p className="flex items-center gap-2">
                    <Gift size={12} className="text-orange-bright" /> {locale === "fil" ? "Bonus Masterprompt" : "Bonus Masterprompt"}
                  </p>
                  <p className="flex items-center gap-2">
                    <Video size={12} className="text-orange-bright" /> {locale === "fil" ? "Kumpletong video guide" : "Full video guide"}
                  </p>
                </div>

                <div className="mt-4 border-t border-white/[0.06] pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] text-faint">{t(locale, "common.total")}</span>
                    <span className="font-[family-name:var(--font-display)] text-[20px] font-bold tracking-[-0.03em] text-white">
                      {product.is_free ? t(locale, "common.free") : phpPrice ?? usdPrice}
                    </span>
                  </div>
                  {!product.is_free && phpPrice && usdPrice !== phpPrice && (
                    <p className="mt-1 text-right text-[11px] text-faint">USD {usdPrice} · {locale === "fil" ? "batay sa paraan ng bayad" : "depends on payment method"}</p>
                  )}
                  <p className="mt-2 text-[10.5px] leading-relaxed text-faint">
                    {locale === "fil" ? "Walang cart. Isang produkto kada order." : "No cart. One product per order."}
                  </p>
                </div>

                <Link href="/store" className="btn btn-ghost btn-sm mt-3 w-full">
                  <ShoppingBag size={13} /> {t(locale, "nav.store")}
                </Link>
              </div>
            </div>
            <p className="mt-3 px-1 text-[10.5px] leading-relaxed text-faint">{content.trust.note[locale]}</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
