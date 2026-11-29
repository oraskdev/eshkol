"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/ui/forms";
import { submitInviteAction } from "./actions";

export function InviteForm() {
  const [state, action] = useActionState(submitInviteAction, null);
  return (
    <form action={action} className="flex flex-col gap-4">
      <div>
        <label className="label" htmlFor="code">קוד ההזמנה</label>
        <input id="code" name="code" dir="ltr" required autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="A1-XXXX-XXXX" maxLength={16} className="field text-center font-display text-2xl tracking-widest uppercase" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn3d btn-sun">ממשיכים 🚀</SubmitButton>
    </form>
  );
}
