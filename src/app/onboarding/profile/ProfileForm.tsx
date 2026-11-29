"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/ui/forms";
import { AvatarBuilder } from "@/components/avatar/AvatarBuilder";
import type { Uniform } from "@/components/avatar/ChildAvatar";
import type { AvatarConfig } from "@/lib/avatar/config";
import { profileAction } from "../actions";

export function ProfileForm({ firstName, initial, uniform, photoUrl }: { firstName: string; initial: AvatarConfig; uniform: Uniform; photoUrl: string | null }) {
  const [state, action] = useActionState(profileAction, null);
  return (
    <form action={action} className="flex flex-col gap-5">
      <AvatarBuilder initial={initial} uniform={uniform} photoUrl={photoUrl} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="nickname">כינוי <span className="font-normal text-ink/50">(לא חובה)</span></label>
          <input id="nickname" name="nickname" maxLength={20} placeholder={firstName} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="birthday">תאריך יום הולדת <span className="font-normal text-ink/50">(לא חובה)</span></label>
          <input id="birthday" name="birthday" type="date" className="field" />
        </div>
      </div>
      <FormMessage state={state} />
      <SubmitButton>הדמות מוכנה! 🎨</SubmitButton>
    </form>
  );
}
