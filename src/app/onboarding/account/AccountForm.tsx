"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/ui/forms";
import { createAccountAction } from "../actions";

export function AccountForm() {
  const [state, action] = useActionState(createAccountAction, null);
  return (
    <form action={action} className="flex flex-col gap-4">
      <div>
        <label className="label" htmlFor="name">השם שלך (ההורה)</label>
        <input id="name" name="name" required maxLength={60} autoComplete="name" className="field" />
      </div>
      <div>
        <label className="label" htmlFor="email">אימייל</label>
        <input id="email" name="email" type="email" dir="ltr" required autoComplete="email" className="field" />
      </div>
      <div>
        <label className="label" htmlFor="phone">טלפון <span className="font-normal text-ink/50">(לא חובה)</span></label>
        <input id="phone" name="phone" type="tel" dir="ltr" autoComplete="tel" maxLength={20} className="field" />
      </div>
      <div>
        <label className="label" htmlFor="password">סיסמה <span className="font-normal text-ink/50">(8 תווים לפחות)</span></label>
        <input id="password" name="password" type="password" dir="ltr" required minLength={8} autoComplete="new-password" className="field" />
      </div>
      <div>
        <label className="label" htmlFor="password2">שוב את הסיסמה</label>
        <input id="password2" name="password2" type="password" dir="ltr" required minLength={8} autoComplete="new-password" className="field" />
      </div>
      <FormMessage state={state} />
      <SubmitButton>יוצרים חשבון ✨</SubmitButton>
    </form>
  );
}
