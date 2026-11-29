"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { SoundName } from "@/lib/games/types";

/**
 * Tiny synthesised sound effects (no audio files). Muted by default — the
 * child or parent can switch sound on from the top bar.
 */
const TONES: Record<SoundName, [number, number][]> = {
  tap: [[520, 0.05]],
  pop: [[720, 0.06]],
  good: [[660, 0.08], [880, 0.12]],
  bad: [[260, 0.12]],
  win: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.22]],
};

const Ctx = createContext<{ enabled: boolean; toggle: () => void; play: (n: SoundName) => void }>({ enabled: false, toggle: () => {}, play: () => {} });

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      setEnabled(localStorage.getItem("eshkol_sound") === "on");
    } catch {}
  }, []);

  const play = useCallback(
    (name: SoundName) => {
      if (!enabled) return;
      try {
        audio.current ??= new AudioContext();
        const ac = audio.current;
        let t = ac.currentTime;
        for (const [freq, dur] of TONES[name]) {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = "triangle";
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.12, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
          osc.connect(gain).connect(ac.destination);
          osc.start(t);
          osc.stop(t + dur);
          t += dur;
        }
      } catch {}
    },
    [enabled],
  );

  const toggle = useCallback(() => {
    setEnabled((v) => {
      try {
        localStorage.setItem("eshkol_sound", v ? "off" : "on");
      } catch {}
      return !v;
    });
  }, []);

  return <Ctx.Provider value={{ enabled, toggle, play }}>{children}</Ctx.Provider>;
}

export const useSound = () => useContext(Ctx);

export function SoundToggle() {
  const { enabled, toggle } = useSound();
  return (
    <button type="button" onClick={toggle} className="chip cursor-pointer" aria-pressed={enabled} aria-label={enabled ? "כיבוי צלילים" : "הפעלת צלילים"}>
      <span className="text-lg">{enabled ? "🔊" : "🔇"}</span>
    </button>
  );
}
