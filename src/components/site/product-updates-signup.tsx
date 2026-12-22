"use client";

import { useActionState } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { subscribeToProductUpdatesAction } from "@/lib/actions/product-updates";
import { initialState } from "@/components/ui/form";
import type { FormState } from "@/lib/actions/auth";

export function ProductUpdatesSignup() {
  const [state, action, pending] = useActionState(
    subscribeToProductUpdatesAction as (previous: FormState | undefined, formData: FormData) => Promise<FormState>,
    initialState,
  );
  return (
    <section aria-labelledby="product-updates-title" className="border-y border-line/70 bg-panel">
      <div className="container-x grid gap-6 py-10 md:grid-cols-[1fr_minmax(340px,470px)] md:items-center md:py-14">
        <div>
          <p className="eyebrow mb-3">FlowSkill updates</p>
          <h2 id="product-updates-title" className="h2 text-paper">Get notified about new products</h2>
          <p className="lede mt-3 max-w-xl">Occasional emails when something new arrives. No order or account required, and you can unsubscribe anytime.</p>
        </div>
        <form action={action} className="rounded-2xl border border-line bg-ink-2 p-4 sm:p-5">
          <label htmlFor="product-update-email" className="label">Your email address</label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Mail size={15} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
              <input id="product-update-email" name="email" type="email" autoComplete="email" required maxLength={254} className="field pl-9" placeholder="you@example.com" />
            </div>
            <button type="submit" disabled={pending} className="btn btn-primary justify-center sm:shrink-0">
              {pending ? "Subscribing…" : "Get updates"} <ArrowRight size={14} />
            </button>
          </div>
          <label className="mt-3 flex cursor-pointer items-start gap-2 text-[11.5px] leading-relaxed text-muted">
            <input type="checkbox" name="consent" value="yes" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#B8943E]" />
            <span>I agree to receive occasional FlowSkill new-product emails. I can unsubscribe at any time.</span>
          </label>
          {state.message && <p role="status" className={`mt-3 text-[12px] ${state.ok ? "text-emerald-300" : "text-red-300"}`}>{state.message}</p>}
        </form>
      </div>
    </section>
  );
}
