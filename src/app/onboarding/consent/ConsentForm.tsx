"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/ui/forms";
import { consentAction } from "../actions";

export function ConsentForm({ items }: { items: { type: string; textHe: string }[] }) {
  const [state, action] = useActionState(consentAction, null);
  return (
    <form action={action} className="flex flex-col gap-3">
      {items.map((c) => (
        <label key={c.type} className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-grape-100 bg-white p-3.5 has-checked:border-leaf has-checked:bg-emerald-50">
          <input type="checkbox" name={c.type} required className="mt-1 size-6 shrink-0 accent-emerald-600" />
          <span>
            {c.textHe} <span className="text-rose-500">*</span>
          </span>
        </label>
      ))}
      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-dashed border-grape-200 bg-grape-50 p-3.5 has-checked:border-grape-500">
        <input type="checkbox" name="SHARED_DISPLAY" className="mt-1 size-6 shrink-0 accent-violet-600" />
        <span>
          <b>לא חובה:</b> אני מאשר/ת שהדמות המצוירת (האווטאר) של הילד/ה תוצג גם למשפחות האחרות בכיתה. בלי האישור הזה, שאר המשפחות יראו רק את השם הפרטי ודמות כללית. התמונה המקורית לא מוצגת לאף משפחה אחרת בשום מקרה.
        </span>
      </label>
      <FormMessage state={state} />
      <SubmitButton className="btn3d btn-leaf">מאשר/ת וממשיכים ✅</SubmitButton>
    </form>
  );
}
