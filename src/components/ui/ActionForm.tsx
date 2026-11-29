"use client";

import { useActionState, useEffect, useRef } from "react";
import { FormMessage, SubmitButton, type FormState } from "./forms";

/**
 * Generic form bound to a server action that returns { error } | { ok }.
 * Server pages pass the action + fields as children.
 */
export function ActionForm({ action, children, submit, className = "flex flex-col gap-3", submitClass = "btn3d btn-sm self-start", resetOnOk = false }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submit: React.ReactNode;
  className?: string;
  submitClass?: string;
  resetOnOk?: boolean;
}) {
  const [state, formAction] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (resetOnOk && state?.ok) ref.current?.reset();
  }, [state, resetOnOk]);
  return (
    <form ref={ref} action={formAction} className={className}>
      {children}
      <FormMessage state={state} />
      <SubmitButton className={submitClass}>{submit}</SubmitButton>
    </form>
  );
}
