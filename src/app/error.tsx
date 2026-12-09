"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Logo } from "@/components/site/logo";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Log only a digest; never log user data, tokens, or request bodies.
    console.error("Page error", error.digest ?? "no-digest");
  }, [error]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-5 py-16">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="grid-bg absolute inset-0 opacity-70" />
        <div
          className="absolute -top-40 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full opacity-35 blur-[130px]"
          style={{ background: "radial-gradient(ellipse, rgba(239,68,68,0.22), transparent 70%)" }}
        />
      </div>
      <div className="relative w-full max-w-md text-center">
        <Logo height={26} className="mx-auto" />
        <div className="mx-auto mt-8 flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.07)] text-red-300">
          <AlertTriangle size={20} />
        </div>
        <h1 className="mt-5 text-[26px] tracking-[-0.035em] text-white">Something went wrong.</h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
          The page could not load. Please try again. If it keeps happening, contact support at official.masterlabx@gmail.com.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={reset} className="btn btn-primary btn-sm">
            <RotateCcw size={13} /> Try again
          </button>
          <Link href="/" className="btn btn-secondary btn-sm">
            Home
          </Link>
        </div>
        {error.digest && <p className="mt-4 font-mono text-[10.5px] text-faint">Reference: {error.digest}</p>}
      </div>
    </div>
  );
}
