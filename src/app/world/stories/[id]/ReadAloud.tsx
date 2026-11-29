"use client";

import { useEffect, useState } from "react";

/** Read-aloud using the device's built-in Hebrew voice (no network, no cost). */
export function ReadAloud({ text }: { text: string }) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => {
    setSupported("speechSynthesis" in window);
    return () => window.speechSynthesis?.cancel();
  }, []);
  if (!supported) return null;
  const toggle = () => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "he-IL";
    u.rate = 0.85;
    const voice = synth.getVoices().find((v) => v.lang.startsWith("he"));
    if (voice) u.voice = voice;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.speak(u);
    setSpeaking(true);
  };
  return (
    <button onClick={toggle} className={`btn3d btn-sm ${speaking ? "btn-candy" : "btn-sky"}`} aria-pressed={speaking}>
      {speaking ? "⏹ עצירה" : "🔊 הקריאו לי"}
    </button>
  );
}
