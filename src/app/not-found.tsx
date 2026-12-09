import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-5 py-16">
      <div className="w-full max-w-md text-center">
        <img src="/brand/masterlabx-wordmark.png" alt="MasterLabX" className="mx-auto h-11 w-auto" />
        <div className="mx-auto mt-8 flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-card text-purple-bright">
          <Compass size={20} />
        </div>
        <h1 className="mt-5 text-[26px] text-white">That page is not here.</h1>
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
