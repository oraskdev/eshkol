"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({ children, className = "btn3d", pendingText = "רגע…" }: { children: React.ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending ? pendingText : children}
    </button>
  );
}

export type FormState = { error?: string; ok?: string } | null;

export function FormMessage({ state }: { state: FormState }) {
  if (!state?.error && !state?.ok) return null;
  return state.error ? (
    <p role="alert" className="rounded-2xl border-2 border-rose-200 bg-rose-50 px-4 py-3 font-semibold text-rose-700">
      {state.error}
    </p>
  ) : (
    <p role="status" className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-4 py-3 font-semibold text-emerald-700">
      {state.ok}
    </p>
  );
}

/** Button that asks "are you sure?" before submitting its form. */
export function ConfirmButton({ children, message, className = "btn3d btn-candy btn-sm" }: { children: React.ReactNode; message: string; className?: string }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
