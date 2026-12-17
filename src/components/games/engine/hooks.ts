"use client";
import { useEffect, useRef, useState } from "react";

/** requestAnimationFrame loop. `dt` is in seconds and capped so a slow frame never teleports objects. */
export function useLoop(step: (dt: number) => void, running: boolean) {
  const ref = useRef(step);
  ref.current = step;
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ref.current(dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);
}

/** Window key handler that is active only while the game is being played. */
export function useKeys(handler: (e: KeyboardEvent) => void, active: boolean) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!active) return;
    const on = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      ref.current(e);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [active]);
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(q.matches);
    const on = () => setReduced(q.matches);
    q.addEventListener?.("change", on);
    return () => q.removeEventListener?.("change", on);
  }, []);
  return reduced;
}

export type Dir = "up" | "down" | "left" | "right";

/** Arrow keys and WASD as screen directions (independent of the RTL text direction). */
export function keyDir(e: KeyboardEvent): Dir | null {
  switch (e.key) {
    case "ArrowUp": case "w": case "W": return "up";
    case "ArrowDown": case "s": case "S": return "down";
    case "ArrowLeft": case "a": case "A": return "left";
    case "ArrowRight": case "d": case "D": return "right";
  }
  return null;
}

/** Swipe gestures on an element; short taps are left to normal click handling. */
export function useSwipe(el: React.RefObject<HTMLElement | null>, onSwipe: (d: Dir) => void, active: boolean) {
  const ref = useRef(onSwipe);
  ref.current = onSwipe;
  useEffect(() => {
    const node = el.current;
    if (!node || !active) return;
    let sx = 0, sy = 0, id: number | null = null;
    const down = (e: PointerEvent) => { sx = e.clientX; sy = e.clientY; id = e.pointerId; };
    const up = (e: PointerEvent) => {
      if (id !== e.pointerId) return;
      id = null;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) return;
      ref.current(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
    };
    node.addEventListener("pointerdown", down);
    node.addEventListener("pointerup", up);
    return () => { node.removeEventListener("pointerdown", down); node.removeEventListener("pointerup", up); };
  }, [el, active]);
}

/** A countdown that only runs while `running`; calls `onEnd` once at zero. */
export function useCountdown(seconds: number, running: boolean, onEnd: () => void, resetKey: unknown) {
  const [left, setLeft] = useState(seconds);
  const end = useRef(onEnd);
  end.current = onEnd;
  const fired = useRef(false);
  useEffect(() => {
    setLeft(seconds);
    fired.current = false;
  }, [seconds, resetKey]);
  useLoop((dt) => {
    setLeft((l) => {
      const n = Math.max(0, l - dt);
      if (n === 0 && !fired.current) {
        fired.current = true;
        queueMicrotask(() => end.current());
      }
      return n;
    });
  }, running && seconds > 0);
  return left;
}
