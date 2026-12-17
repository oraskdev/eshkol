// Sound effects synthesised with WebAudio: no audio files to download.
export type Sfx = "tap" | "good" | "bad" | "combo" | "level" | "win" | "lose" | "flip" | "pop" | "tick" | "whoosh";

let ctx: AudioContext | null = null;
let enabled = false;

export function setSoundEnabled(on: boolean) {
  enabled = on;
  if (on) audio()?.resume().catch(() => {});
}

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    return ctx;
  } catch {
    return null;
  }
}

type Note = { f: number; to?: number; at: number; len: number; type?: OscillatorType; vol?: number };

const SOUNDS: Record<Sfx, Note[]> = {
  tap: [{ f: 520, at: 0, len: 0.05, type: "triangle", vol: 0.12 }],
  good: [
    { f: 660, at: 0, len: 0.09, type: "triangle" },
    { f: 880, at: 0.08, len: 0.12, type: "triangle" },
  ],
  bad: [{ f: 220, to: 140, at: 0, len: 0.22, type: "sawtooth", vol: 0.08 }],
  combo: [
    { f: 660, at: 0, len: 0.07, type: "square", vol: 0.06 },
    { f: 880, at: 0.06, len: 0.07, type: "square", vol: 0.06 },
    { f: 1320, at: 0.12, len: 0.12, type: "square", vol: 0.06 },
  ],
  level: [
    { f: 523, at: 0, len: 0.1, type: "triangle" },
    { f: 659, at: 0.1, len: 0.1, type: "triangle" },
    { f: 784, at: 0.2, len: 0.18, type: "triangle" },
  ],
  win: [
    { f: 523, at: 0, len: 0.12, type: "triangle" },
    { f: 659, at: 0.12, len: 0.12, type: "triangle" },
    { f: 784, at: 0.24, len: 0.12, type: "triangle" },
    { f: 1047, at: 0.36, len: 0.3, type: "triangle" },
  ],
  lose: [
    { f: 392, at: 0, len: 0.18, type: "sine" },
    { f: 330, at: 0.18, len: 0.18, type: "sine" },
    { f: 262, at: 0.36, len: 0.35, type: "sine" },
  ],
  flip: [{ f: 300, to: 600, at: 0, len: 0.08, type: "sine", vol: 0.1 }],
  pop: [{ f: 900, to: 300, at: 0, len: 0.09, type: "sine", vol: 0.14 }],
  tick: [{ f: 1000, at: 0, len: 0.03, type: "square", vol: 0.04 }],
  whoosh: [{ f: 200, to: 900, at: 0, len: 0.25, type: "sine", vol: 0.08 }],
};

export function playSfx(name: Sfx) {
  if (!enabled) return;
  const ac = audio();
  if (!ac) return;
  try {
    const now = ac.currentTime;
    for (const n of SOUNDS[name]) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = n.type ?? "sine";
      osc.frequency.setValueAtTime(n.f, now + n.at);
      if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, now + n.at + n.len);
      const vol = n.vol ?? 0.14;
      gain.gain.setValueAtTime(0.0001, now + n.at);
      gain.gain.exponentialRampToValueAtTime(vol, now + n.at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.at + n.len);
      osc.connect(gain).connect(ac.destination);
      osc.start(now + n.at);
      osc.stop(now + n.at + n.len + 0.02);
    }
  } catch {
    // Audio is a bonus; a blocked context never stops the game.
  }
}
