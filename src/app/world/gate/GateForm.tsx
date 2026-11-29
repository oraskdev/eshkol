"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/ui/forms";
import { exitChildModeAction } from "@/app/login/actions";

export function GateForm({ challenge }: { challenge: { question: string; token: string } | null }) {
  const [state, action] = useActionState(exitChildModeAction, null);
  return (
    <form action={action} className="flex w-full flex-col gap-3">
      {challenge ? (
        <>
          <p dir="ltr" className="font-display text-4xl font-bold text-grape-700">{challenge.question} = ?</p>
          <input type="hidden" name="token" value={challenge.token} />
          <input name="answer" inputMode="numeric" dir="ltr" required autoComplete="off" aria-label="תשובה" className="field text-center" />
        </>
      ) : (
        <input name="password" type="password" dir="ltr" required autoComplete="current-password" aria-label="סיסמה" className="field text-center" />
      )}
      <FormMessage state={state} />
      <SubmitButton>כניסה לאזור ההורים</SubmitButton>
    </form>
  );
}
