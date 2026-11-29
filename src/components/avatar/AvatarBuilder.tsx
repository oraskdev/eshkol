"use client";

import { useState } from "react";
import { ChildAvatar, type Uniform } from "./ChildAvatar";
import { EYE_COLORS, HAIR_COLORS, HAIR_STYLES, SKIN_TONES, type AvatarConfig } from "@/lib/avatar/config";

function Swatches({ label, colors, value, onChange }: { label: string; colors: string[]; value: number; onChange: (i: number) => void }) {
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {colors.map((c, i) => (
          <button key={c} type="button" onClick={() => onChange(i)} aria-label={`${label} ${i + 1}`} aria-pressed={value === i}
            className={`size-11 rounded-full border-4 transition-transform ${value === i ? "scale-110 border-grape-500" : "border-white"} shadow-[0_3px_0_rgb(35_25_66/0.15)]`} style={{ background: c }} />
        ))}
      </div>
    </fieldset>
  );
}

/** Cartoon avatar builder. Renders hidden inputs so it works inside any <form>. */
export function AvatarBuilder({ initial, uniform, photoUrl }: { initial: AvatarConfig; uniform: Uniform; photoUrl?: string | null }) {
  const [cfg, setCfg] = useState<AvatarConfig>(initial);
  const set = (patch: Partial<AvatarConfig>) => setCfg((c) => ({ ...c, ...patch }));
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-center gap-4">
        {photoUrl && (
          <div className="text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoUrl} alt="התמונה שהועלתה" className="size-24 rounded-full border-4 border-white object-cover shadow-soft" />
            <p className="mt-1 text-xs text-ink/60">התמונה (פרטית)</p>
          </div>
        )}
        {photoUrl && <span className="text-3xl">➡️</span>}
        <div className="text-center">
          <ChildAvatar config={cfg} uniform={uniform} size={150} className="drop-shadow-xl" />
          <p className="mt-1 text-xs text-ink/60">הדמות בחולצת בית הספר</p>
        </div>
      </div>
      <Swatches label="גוון עור" colors={SKIN_TONES} value={cfg.skin} onChange={(skin) => set({ skin })} />
      <fieldset>
        <legend className="label">תסרוקת</legend>
        <div className="flex flex-wrap gap-2">
          {HAIR_STYLES.map((h, i) => (
            <button key={h.key} type="button" onClick={() => set({ hair: i })} aria-pressed={cfg.hair === i}
              className={`rounded-xl border-2 px-3 py-2 font-semibold ${cfg.hair === i ? "border-grape-500 bg-grape-100 text-grape-800" : "border-grape-100 bg-white"}`}>
              {h.nameHe}
            </button>
          ))}
        </div>
      </fieldset>
      <Swatches label="צבע שיער" colors={HAIR_COLORS} value={cfg.hairColor} onChange={(hairColor) => set({ hairColor })} />
      <Swatches label="צבע עיניים" colors={EYE_COLORS} value={cfg.eyes} onChange={(eyes) => set({ eyes })} />
      <label className="flex cursor-pointer items-center gap-3 font-semibold">
        <input type="checkbox" checked={cfg.glasses} onChange={(e) => set({ glasses: e.target.checked })} className="size-6 accent-violet-600" />
        משקפיים 👓
      </label>
      <input type="hidden" name="skin" value={cfg.skin} />
      <input type="hidden" name="hair" value={cfg.hair} />
      <input type="hidden" name="hairColor" value={cfg.hairColor} />
      <input type="hidden" name="eyes" value={cfg.eyes} />
      <input type="hidden" name="glasses" value={String(cfg.glasses)} />
    </div>
  );
}
