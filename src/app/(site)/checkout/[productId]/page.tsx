import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, BadgeCheck, Gift, Info, Lock, Mail, ShoppingBag, Video } from "lucide-react";
import { getProductById } from "@/lib/data";
import { getAuthContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { getPaymentSettings, getSiteContent } from "@/lib/settings";
import { t } from "@/lib/i18n";
import { bannerUrl, formatMoney } from "@/lib/format";
import { CheckoutForm } from "@/components/site/checkout-form";
import { createOrderAction } from "@/lib/actions/checkout";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  const [product, auth, locale, payments, content] = await Promise.all([
    getProductById(productId),
    getAuthContext(),
    getLocale(),
    getPaymentSettings(),
    getSiteContent(),
  ]);

  if (!product || product.status !== "published") notFound();
  if (!auth) redirect(`/login?next=${encodeURIComponent(`/checkout/${product.id}`)}`);

  const enabledMethods = payments.methods.filter((method) => method.enabled);
  const title = locale === "fil" && product.name_fil ? product.name_fil : product.name;
  const banner = bannerUrl(product.banner_path);
  const phpPrice = product.price_php !== null ? formatMoney(product.price_php, "PHP") : null;
  const usdPrice = formatMoney(product.price_usd, "USD");

  return (
    <div className="relative">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 right-0 h-[360px] w-[560px] rounded-full opacity-40 blur-[110px]"
        style={{ background: "radial-gradient(circle, rgba(112,40,232,0.2), transparent 70%)" }}
      />
      <div className="container-x relative py-8 md:py-12">
        <Link href={`/product/${product.slug}`} className="inline-flex items-center gap-1.5 text-[12.5px] text-faint hover:text-white">
          <ArrowLeft size={14} /> {t(locale, "common.back")}
        </Link>

        <div className="mt-6">
          <p className="eyebrow mb-3">{t(locale, "checkout.title")}</p>
          <h1 className="h2 text-white">{locale === "fil" ? "Kumpirmahin ang iyong order" : "Confirm your order"}</h1>
          <p className="mt-2 text-[12.5px] text-faint">{t(locale, "checkout.onePerOrder")}</p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-5">
            <section className="card p-5">
              <h2 className="text-[15px] text-white">{t(locale, "checkout.method")}</h2>
              {product.is_free ? (
                <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[rgba(52,211,153,0.28)] bg-[rgba(16,185,129,0.06)] px-4 py-3">
                  <BadgeCheck size={15} className="mt-0.5 shrink-0 text-emerald-300" />
                  <p className="text-[12.5px] leading-relaxed text-emerald-100/90">{t(locale, "checkout.freeProduct")}</p>
                </div>
              ) : enabledMethods.length === 0 ? (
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
                <CheckoutForm
                  action={createOrderAction}
                  productId={product.id}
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

            <section className="card p-5">
              <h2 className="text-[15px] text-white">{t(locale, "account.delivery")}</h2>
              <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-line bg-[#0b0910] px-4 py-3">
                <Mail size={15} className="mt-0.5 shrink-0 text-purple-bright" />
                <div>
                  <p className="text-[12px] font-semibold text-white">{auth.user.email}</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{t(locale, "order.deliveryInstruction")}</p>
                </div>
              </div>
              <p className="mt-3 flex items-start gap-2 text-[11.5px] leading-relaxed text-faint">
                <Lock size={13} className="mt-0.5 shrink-0 text-faint" />
                {locale === "fil"
                  ? "Pribadong ipinapadala ang mga file. Walang pampublikong download link."
                  : "Files are delivered privately. There are no public download links."}
              </p>
            </section>
          </div>

          <aside>
            <div className="card sticky top-[132px] overflow-hidden">
              <div className="border-b border-line/70 bg-[#15111f] px-5 py-3.5">
                <h2 className="text-[14px] text-white">{t(locale, "checkout.summary")}</h2>
              </div>
              <div className="p-5">
                <div className="flex gap-3">
                  <div className="h-[64px] w-[114px] shrink-0 overflow-hidden rounded-lg border border-line bg-[#0a0810]">
                    {banner ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={banner} alt={product.banner_alt || title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <img src="/brand/masterlabx-wordmark.png" alt="MasterLabX" className="h-4 w-auto opacity-70" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold leading-snug text-white">{title}</p>
                    <p className="mt-1 line-clamp-2 text-[11.5px] text-faint">{product.short_desc}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-line pt-3 text-[12px] text-muted">
                  <p className="flex items-center gap-2">
                    <Gift size={12} className="text-purple-bright" /> {locale === "fil" ? "Bonus Masterprompt" : "Bonus Masterprompt"}
                  </p>
                  <p className="flex items-center gap-2">
                    <Video size={12} className="text-purple-bright" /> {locale === "fil" ? "Kumpletong video guide" : "Full video guide"}
                  </p>
                </div>

                <div className="mt-4 border-t border-line pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] text-faint">{t(locale, "common.total")}</span>
                    <span className="font-[family-name:var(--font-display)] text-[21px] font-bold text-white">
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
