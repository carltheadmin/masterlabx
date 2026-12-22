import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Logo } from "@/components/site/logo";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-5 py-16">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="grid-bg absolute inset-0 opacity-70" />
        <div
          className="absolute -top-40 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full opacity-45 blur-[130px]"
          style={{ background: "radial-gradient(ellipse, rgba(184,148,62,0.32), transparent 70%)" }}
        />
      </div>
      <div className="relative w-full max-w-md text-center">
        <Logo height={26} className="mx-auto" />
        <div className="mx-auto mt-8 flex h-12 w-12 items-center justify-center rounded-2xl border border-orange-bright/25 bg-orange/12 text-orange-light">
          <Compass size={20} />
        </div>
        <h1 className="mt-5 text-[26px] tracking-[-0.035em] text-paper">That page is not here.</h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
          The link may be outdated, or the product may no longer be published. Explore the store or contact support.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/store" className="btn btn-primary btn-sm">
            Explore Store
          </Link>
          <Link href="/" className="btn btn-secondary btn-sm">
            <ArrowLeft size={13} /> Home
          </Link>
          <Link href="/contact" className="btn btn-ghost btn-sm">
            Contact support
          </Link>
        </div>
      </div>
    </div>
  );
}
