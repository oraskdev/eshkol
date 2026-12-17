"use client";
import { useCallback, useRef, useState } from "react";
import { useLoop } from "./hooks";

/** A moving object in a game field. Positions are percentages of the field (0–100). */
export type Faller<T> = { id: number; x: number; y: number; vx: number; vy: number; age: number; gone?: boolean; data: T };
type Spawn<T> = Omit<Faller<T>, "id" | "age">;

/**
 * Objects that drift across a field: rain, balloons, meteors. Spawns on a timer, moves every frame,
 * reports objects that leave the field and keeps tapped ones around briefly for a burst animation.
 */
export function useFallers<T>(opts: {
  running: boolean;
  spawnEvery: number;
  spawn: (items: Faller<T>[]) => Spawn<T> | null;
  onExit?: (f: Faller<T>) => void;
  max?: number;
}) {
  const [items, setItems] = useState<Faller<T>[]>([]);
  const ref = useRef<Faller<T>[]>([]);
  const clock = useRef(opts.spawnEvery * 0.6);
  const nextId = useRef(0);
  const o = useRef(opts);
  o.current = opts;

  const commit = (list: Faller<T>[]) => {
    ref.current = list;
    setItems(list);
  };

  useLoop((dt) => {
    const { spawnEvery, spawn, onExit, max = 8 } = o.current;
    const exits: Faller<T>[] = [];
    let list = ref.current
      .map((f) => (f.gone ? { ...f, age: f.age + dt } : { ...f, x: f.x + f.vx * dt, y: f.y + f.vy * dt, age: f.age + dt }))
      .filter((f) => {
        if (f.gone) return f.age < 0.35;
        const out = f.y > 108 || f.y < -12 || f.x < -12 || f.x > 112;
        if (out) exits.push(f);
        return !out;
      });
    clock.current += dt;
    if (clock.current >= spawnEvery && list.filter((f) => !f.gone).length < max) {
      clock.current = 0;
      const s = spawn(list);
      if (s) list = [...list, { ...s, id: ++nextId.current, age: 0 }];
    }
    commit(list);
    for (const f of exits) onExit?.(f);
  }, opts.running);

  /** Marks an object as hit: it bursts and can no longer be tapped. */
  const pop = useCallback((id: number) => {
    commit(ref.current.map((f) => (f.id === id ? { ...f, gone: true, age: 0 } : f)));
  }, []);
  const clear = useCallback(() => commit([]), []);
  const update = useCallback((fn: (list: Faller<T>[]) => Faller<T>[]) => commit(fn(ref.current)), []);
  return { items, pop, clear, update, current: ref };
}
