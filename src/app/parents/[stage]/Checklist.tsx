"use client";

import { useEffect, useRef, useState } from "react";

export function Checklist({ items }: { items: string[] }) {
  const form = useRef<HTMLFormElement>(null);
  const [done, setDone] = useState<number | null>(null);
  // Native controls also work before hydration. Count those early choices on mount.
  function count() {
    setDone(form.current?.querySelectorAll("input:checked").length ?? 0);
  }
  useEffect(count, []);
  return (
    <form ref={form} className="familyChecks" onChange={count} onReset={() => setDone(0)}>
      {items.map(item => (
        <label key={item}>
          <input type="checkbox" />
          <span>{item}</span>
        </label>
      ))}
      <div>
        <output aria-live="polite">{done !== null && `סומנו ${done} מתוך ${items.length}`}</output>
        <button type="reset" disabled={done === 0}>ניקוי סימונים</button>
        {done !== null && <button type="button" onClick={() => window.print()}>הדפסת המדריך</button>}
      </div>
    </form>
  );
}
