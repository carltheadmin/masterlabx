"use client";

import { useActionState } from "react";
import type { ReactNode } from "react";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import type { FormState } from "@/lib/actions/auth";

export const initialState: FormState = { ok: false, message: "" };

type Action = (state: FormState | undefined, formData: FormData) => Promise<FormState>;

export function ActionForm({
  action,
  children,
  submitLabel,
  pendingLabel,
  className = "",
  id,
}: {
  action: Action;
  children: ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  className?: string;
  id?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form id={id} action={formAction} className={className} noValidate>
      {state.message && (
        <div
          role="status"
          aria-live="polite"
          className={`mb-5 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[12.5px] leading-relaxed ${
            state.ok ? "border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.08)] text-emerald-200" : "border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.08)] text-red-200"
          }`}
        >
          {state.ok ? <CheckCircle2 size={15} className="mt-0.5 shrink-0" /> : <AlertCircle size={15} className="mt-0.5 shrink-0" />}
          <span>{state.message}</span>
        </div>
      )}
      {children}
      <button type="submit" className="btn btn-primary mt-5 w-full" disabled={pending}>
        {pending ? (
          <>
            <Loader2 size={15} className="animate-spin" /> {pendingLabel ?? "Working…"}
          </>
        ) : (
          submitLabel
        )}
      </button>
    </form>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="error-text">{message}</p>;
}

export function PasswordField({
  name,
  label,
  error,
  autoComplete = "new-password",
  help,
  defaultValue,
}: {
  name: string;
  label: string;
  error?: string;
  autoComplete?: string;
  help?: string;
  defaultValue?: string;
}) {
  return (
    <div>
      <label className="label" htmlFor={name}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type="password"
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        required
        minLength={8}
        maxLength={72}
        className="field"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : help ? `${name}-help` : undefined}
      />
      {help && !error && (
        <p id={`${name}-help`} className="help">
          {help}
        </p>
      )}
      <span id={`${name}-error`}>
        <FieldError message={error} />
      </span>
    </div>
  );
}
