"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/ui/forms";
import { loginAction } from "./actions";

export function LoginForm() {
  const [state, action] = useActionState(loginAction, null);
  return (
    <form action={action} className="flex flex-col gap-4">
      <div>
        <label className="label" htmlFor="email">אימייל</label>
        <input id="email" name="email" type="email" dir="ltr" autoComplete="email" required className="field text-start" />
      </div>
      <div>
        <label className="label" htmlFor="password">סיסמה</label>
        <input id="password" name="password" type="password" dir="ltr" autoComplete="current-password" required className="field" />
      </div>
      <FormMessage state={state} />
      <SubmitButton>כניסה ✨</SubmitButton>
      <a href="/forgot" className="text-center text-sm text-grape-600 underline">שכחתי סיסמה</a>
    </form>
  );
}
