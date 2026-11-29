"use client";

import { createContext, useContext } from "react";
import { ChildAvatar, type Uniform } from "@/components/avatar/ChildAvatar";
import type { AvatarConfig } from "@/lib/avatar/config";

/**
 * The class inside the games. Every game can show the real classmates:
 * first name (or nickname) + cartoon avatar in the school shirt.
 * Privacy is already applied on the server: a child's customised avatar is
 * only included when their parent allowed shared display; otherwise the
 * avatar here is the generic one. Never photos, never last names.
 */
export type Classmate = {
  id: string;
  /** first name or nickname — short, safe to render */
  name: string;
  avatar: AvatarConfig;
  isMe: boolean;
  isHero: boolean;
};

export type ClassInfo = { classmates: Classmate[]; me: Classmate | null; className: string; uniform: Uniform };

const FALLBACK: ClassInfo = { classmates: [], me: null, className: "", uniform: { shirtColor: "#16161d", shirtLine1: "", shirtLine2: "" } };

const Ctx = createContext<ClassInfo>(FALLBACK);

export function ClassProvider({ value, children }: { value: ClassInfo; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Classmates for the current game. `classmates` may be empty — always handle that. */
export function useClass(): ClassInfo {
  return useContext(Ctx);
}

/** A classmate's cartoon face (school shirt included). */
export function KidFace({ kid, size = 56, className, ring }: { kid: Classmate; size?: number; className?: string; ring?: string }) {
  const { uniform } = useClass();
  return <ChildAvatar config={kid.avatar} uniform={uniform} size={size} className={className} ring={ring ?? (kid.isMe ? "#ffc531" : undefined)} />;
}

/** Deterministic-free helper: pick `n` distinct classmates (call inside useState initialisers / effects only). */
export function pickClassmates(list: Classmate[], n: number, opts: { includeMe?: boolean } = {}): Classmate[] {
  const pool = [...list];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const me = list.find((k) => k.isMe);
  const picked = pool.filter((k) => !(opts.includeMe && k.isMe)).slice(0, opts.includeMe && me ? n - 1 : n);
  return opts.includeMe && me ? [me, ...picked] : picked;
}
