"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

/**
 * Site-wide "with / without nikud" switch.
 *
 * When on, every Hebrew text node on the page is swapped for its vocalised
 * form (served and cached by /api/nikud). It works on any content — static
 * UI, teacher stories, missions — because it operates on what is actually
 * rendered. Originals are remembered so switching off restores them at once.
 *
 * Not vocalised on purpose: form fields, anything marked dir="ltr"
 * (codes, e-mails, exercises) and text drawn inside game canvases.
 */
const HEB = /[\u05D0-\u05EA]/;
const MARKS = /[\u0591-\u05C7]/;
const SKIP = "script,style,textarea,input,select,option,code,canvas,svg,[dir='ltr'],[data-no-nikud],[contenteditable]";
const LS_PREF = "eshkol_nikud";
const LS_CACHE = "eshkol_nikud_cache_v1";

const Ctx = createContext<{ on: boolean; toggle: () => void }>({ on: false, toggle: () => {} });
export const useNikud = () => useContext(Ctx);

export function NikudProvider({ children, defaultOn = true }: { children: React.ReactNode; defaultOn?: boolean }) {
  const [on, setOn] = useState(false);
  const cache = useRef<Map<string, string>>(new Map());
  const original = useRef<WeakMap<Text, { plain: string; voc: string }>>(new WeakMap());
  const waiting = useRef<Map<string, Set<Text>>>(new Map());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const pref = localStorage.getItem(LS_PREF);
      setOn(pref ? pref === "on" : defaultOn);
      const saved = JSON.parse(localStorage.getItem(LS_CACHE) || "{}") as Record<string, string>;
      for (const [k, v] of Object.entries(saved)) cache.current.set(k, v);
    } catch {
      setOn(defaultOn);
    }
  }, [defaultOn]);

  useEffect(() => {
    if (!on) return;
    let stopped = false;

    const apply = (node: Text, plainFull: string, voc: string) => {
      const core = plainFull.trim();
      const next = plainFull.replace(core, voc);
      original.current.set(node, { plain: plainFull, voc: next });
      if (node.nodeValue !== next) node.nodeValue = next;
    };

    const flush = async () => {
      timer.current = null;
      const batch = [...waiting.current.keys()].slice(0, 40);
      if (batch.length === 0) return;
      const nodes = new Map(batch.map((k) => [k, waiting.current.get(k)!]));
      for (const k of batch) waiting.current.delete(k);
      try {
        const res = await fetch("/api/nikud", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts: batch }) });
        const map = ((await res.json()) as { map?: Record<string, string> }).map ?? {};
        for (const [plain, voc] of Object.entries(map)) cache.current.set(plain, voc);
        try {
          const entries = [...cache.current.entries()].slice(-1200);
          localStorage.setItem(LS_CACHE, JSON.stringify(Object.fromEntries(entries)));
        } catch {}
        if (stopped) return;
        for (const [plain, set] of nodes) {
          const voc = map[plain];
          if (!voc) continue;
          for (const n of set) if (n.isConnected && (n.nodeValue ?? "").trim() === plain) apply(n, n.nodeValue ?? "", voc);
        }
      } catch {}
      if (waiting.current.size && !stopped) timer.current = setTimeout(flush, 120);
    };

    const visit = (node: Text) => {
      const value = node.nodeValue ?? "";
      const known = original.current.get(node);
      if (known && known.voc === value) return; // our own edit
      const core = value.trim();
      if (!core || core.length > 1500 || !HEB.test(core) || MARKS.test(core)) return;
      if (node.parentElement?.closest(SKIP)) return;
      const hit = cache.current.get(core);
      if (hit) return apply(node, value, hit);
      if (!waiting.current.has(core)) waiting.current.set(core, new Set());
      waiting.current.get(core)!.add(node);
      timer.current ??= setTimeout(flush, 120);
    };

    const walk = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) return visit(root as Text);
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) visit(n as Text);
    };

    const observer = new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === "characterData") walk(m.target);
        else m.addedNodes.forEach(walk);
      }
    });
    const start = () => {
      if (stopped) return;
      walk(document.body);
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    };
    // Wait until React has finished hydrating the streamed page before touching text.
    let t: ReturnType<typeof setTimeout>;
    const kick = () => (t = setTimeout(start, 450));
    if (document.readyState === "complete") kick();
    else window.addEventListener("load", kick, { once: true });

    return () => {
      stopped = true;
      clearTimeout(t);
      window.removeEventListener("load", kick);
      observer.disconnect();
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      waiting.current.clear();
      // Restore every vocalised node to its original text.
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const o = original.current.get(n as Text);
        if (o && n.nodeValue === o.voc) n.nodeValue = o.plain;
      }
    };
  }, [on]);

  const toggle = useCallback(() => {
    setOn((v) => {
      try {
        localStorage.setItem(LS_PREF, v ? "off" : "on");
      } catch {}
      return !v;
    });
  }, []);

  return <Ctx.Provider value={{ on, toggle }}>{children}</Ctx.Provider>;
}

/** The switch itself. `floating` pins it to the corner on pages without a top bar. */
export function NikudToggle({ floating = false, compact = false }: { floating?: boolean; compact?: boolean }) {
  const { on, toggle } = useNikud();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      data-no-nikud
      title={on ? "עם ניקוד — לחצו לכיבוי" : "בלי ניקוד — לחצו להפעלה"}
      aria-label={on ? "כיבוי ניקוד" : "הפעלת ניקוד"}
      className={`chip no-print cursor-pointer ${on ? "bg-grape-500! text-white" : ""} ${floating ? "fixed bottom-3 left-3 z-50" : ""}`}
    >
      <span className="font-display text-lg leading-none">{on ? "אָ" : "א"}</span>
      {!compact && <span className="text-xs">{on ? "ניקוד" : "בלי ניקוד"}</span>}
    </button>
  );
}
