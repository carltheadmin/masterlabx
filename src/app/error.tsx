"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Log only a digest; never log user data, tokens, or request bodies.
    console.error("Page error", error.digest ?? "no-digest");
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-5 py-16">
      <div className="w-full max-w-md text-center">
        <img src="/brand/masterlabx-wordmark.png" alt="MasterLabX" className="mx-auto h-11 w-auto" />
        <div className="mx-auto mt-8 flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.07)] text-red-300">
          <AlertTriangle size={20} />
        </div>
        <h1 className="mt-5 text-[26px] text-white">Something went wrong.</h1>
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
