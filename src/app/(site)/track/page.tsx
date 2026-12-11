import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = {
  title: "Find your order",
  robots: { index: false, follow: false },
};

/**
 * Entry point for the private tracking link.
 *
 * Every order gets a link in the form /order/MLX-YYYY-NNNNN?t=TOKEN. Customers
 * who saved it do not need this page, but pasting the whole link here is the
 * simplest way to recover it — no account and no support ticket required.
 */
export default async function FindOrderPage({ searchParams }: { searchParams: Promise<{ link?: string; error?: string }> }) {
  const [locale, params] = await Promise.all([getLocale(), searchParams]);
  const fil = locale === "fil";
  const pasted = (params.link ?? "").trim();

  // A complete link is opened straight away instead of showing a second step.
  const match = pasted.match(/\/order\/(MLX-\d{4}-\d{1,7})\?(?:[^#]*&)?t=([^&\s]+)/i);
  if (match) {
    redirect(`/order/${match[1].toUpperCase()}?t=${encodeURIComponent(decodeURIComponent(match[2]))}`);
  }
  const codeOnly = pasted.match(/^\s*(MLX-\d{4}-\d{1,7})\s*$/i);
  const showError = params.error === "1" || (pasted.length > 0 && !match && !codeOnly);

  return (
    <div className="container-x relative flex min-h-[62vh] items-center justify-center py-16">
      <div className="w-full max-w-[520px]">
        <div className="flex justify-center">
          <Logo height={22} />
        </div>

        <h1 className="mt-7 text-center text-[23px] tracking-[-0.03em] text-white">
          {fil ? "Hanapin ang order mo" : "Find your order"}
        </h1>
        <p className="mx-auto mt-2 max-w-[46ch] text-center text-[12.5px] leading-relaxed text-muted">
          {fil
            ? "I-paste ang buong private link na natanggap mo pagkatapos mag-order. Hindi kailangan ng account."
            : "Paste the full private link you received after ordering. No account needed."}
        </p>

        <form method="get" className="card mt-5 p-4">
          <label className="label" htmlFor="link">
            {fil ? "Private tracking link" : "Private tracking link"}
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="link"
              name="link"
              defaultValue={pasted}
              className="field"
              placeholder="https://masterlabx.vercel.app/order/MLX-2026-01005?t=…"
              autoComplete="off"
              spellCheck={false}
            />
            <button type="submit" className="btn btn-primary btn-sm shrink-0">
              <Search size={13} /> {fil ? "Buksan" : "Open"}
            </button>
          </div>
          <p className="help">
            {fil
              ? "Kopyahin ito nang buo — huwag paikliin o baguhin ang link, o hindi ito bubukas."
              : "Copy it in full — do not shorten or edit the link, or it will not open."}
          </p>
        </form>

        {showError && (
          <p className="mt-3 rounded-lg border border-[rgba(251,191,36,0.3)] bg-[rgba(245,158,11,0.07)] px-3 py-2 text-[12px] leading-relaxed text-amber-100/90">
            {codeOnly
              ? fil
                ? `Reference lang ang naipaste. Kailangan din ang ?t=… na bahagi ng link para sa ${codeOnly[1].toUpperCase()}.`
                : `That is only the reference. The link also needs its ?t=… part for ${codeOnly[1].toUpperCase()}.`
              : fil
                ? "Mukhang hindi kumpletong link iyan. Dapat may /order/MLX-… at ?t=… na bahagi."
                : "That does not look like a complete link. It must contain /order/MLX-… and the ?t=… part."}
          </p>
        )}

        <div className="mt-5 rounded-xl border border-line bg-ink-2 px-4 py-3">
          <p className="text-[11.5px] leading-relaxed text-faint">
            {fil
              ? "Nawala ang link? Ipadala sa amin ang order reference (hal. MLX-2026-01005) at ang Gmail na ginamit sa order, at ibibigay namin ang private link."
              : "Lost the link? Send us the order reference (for example MLX-2026-01005) and the Gmail you used at checkout, and we will send the private link back."}
          </p>
        </div>

        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <Link href="/contact" className="btn btn-secondary btn-sm">
            {fil ? "Kontakin kami" : "Contact support"}
          </Link>
          <Link href="/store" className="btn btn-ghost btn-sm">
            {fil ? "Bumalik sa store" : "Back to the store"} <ArrowRight size={13} />
          </Link>
        </div>

        <p className="mt-4 break-all text-center font-mono text-[10.5px] text-faint">
          {fil ? "Halimbawa ng tamang link" : "Example of a correct link"}: /order/MLX-2026-01005?t=…
        </p>
      </div>
    </div>
  );
}
