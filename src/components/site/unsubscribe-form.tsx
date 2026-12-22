"use client";

import { useActionState } from "react";
import { unsubscribeFromProductUpdatesAction } from "@/lib/actions/product-updates";
import { initialState } from "@/components/ui/form";
import type { FormState } from "@/lib/actions/auth";

export function UnsubscribeForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(
    unsubscribeFromProductUpdatesAction as (previous: FormState | undefined, formData: FormData) => Promise<FormState>,
    initialState,
  );
  return (
    <form action={action} className="mt-6">
      <input type="hidden" name="token" value={token} />
      <button type="submit" disabled={pending} className="btn btn-primary">
        {pending ? "Updating…" : "Unsubscribe from product updates"}
      </button>
      {state.message && <p role="status" className={`mt-4 text-[13px] ${state.ok ? "text-emerald-300" : "text-red-300"}`}>{state.message}</p>}
    </form>
  );
}
