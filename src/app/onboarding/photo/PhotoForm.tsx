"use client";

import { useActionState, useState } from "react";
import { FormMessage, SubmitButton } from "@/components/ui/forms";
import { photoAction } from "../actions";

export function PhotoForm() {
  const [state, action] = useActionState(photoAction, null);
  const [preview, setPreview] = useState<string | null>(null);
  return (
    <form action={action} className="flex flex-col items-center gap-4">
      <label className="flex size-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-full border-4 border-dashed border-grape-300 bg-grape-50 text-center text-grape-600 shadow-soft">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="תצוגה מקדימה" className="size-full object-cover" />
        ) : (
          <>
            <span className="text-5xl">📷</span>
            <span className="mt-1 font-semibold">בחירת תמונה</span>
          </>
        )}
        <input
          type="file"
          name="photo"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (preview) URL.revokeObjectURL(preview);
            setPreview(f ? URL.createObjectURL(f) : null);
          }}
        />
      </label>
      <p className="text-center text-sm text-ink/60">JPG / PNG / WEBP עד 6MB. התמונה נשמרת באופן פרטי ומנוקה ממידע נלווה (כמו מיקום).</p>
      <FormMessage state={state} />
      <SubmitButton pendingText="מעלים…">שומרים וממשיכים 📸</SubmitButton>
      <button name="skip" value="1" formNoValidate className="text-ink/60 underline">אדלג כרגע — אפשר להעלות אחר כך</button>
    </form>
  );
}
