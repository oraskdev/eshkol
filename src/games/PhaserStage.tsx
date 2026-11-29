"use client";

import { useEffect, useRef } from "react";
import type * as PhaserNS from "phaser";

export type PhaserLib = typeof PhaserNS;

/**
 * Mounts a Phaser game inside a responsive box and tears it down on unmount.
 * Phaser itself is loaded lazily, so it never lands in the main bundle.
 *
 * `build` receives the Phaser namespace and returns the scene class(es).
 * It is called once per mount — keep per-round state inside the scene.
 */
export function PhaserStage({
  build,
  width = 360,
  height = 540,
  backgroundColor = "#1b1145",
  physics = false,
}: {
  build: (Phaser: PhaserLib) => PhaserNS.Types.Scenes.SceneType | PhaserNS.Types.Scenes.SceneType[];
  width?: number;
  height?: number;
  backgroundColor?: string;
  physics?: boolean;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const buildRef = useRef(build);
  buildRef.current = build;

  useEffect(() => {
    let game: PhaserNS.Game | null = null;
    let cancelled = false;
    (async () => {
      const mod = await import("phaser");
      const Phaser = ((mod as unknown as { default?: PhaserLib }).default ?? mod) as PhaserLib;
      if (cancelled || !holder.current) return;
      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: holder.current,
        width,
        height,
        backgroundColor,
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        physics: physics ? { default: "arcade", arcade: { gravity: { x: 0, y: 0 } } } : undefined,
        audio: { noAudio: true },
        banner: false,
        scene: buildRef.current(Phaser),
      });
    })();
    return () => {
      cancelled = true;
      game?.destroy(true);
    };
  }, [width, height, backgroundColor, physics]);

  return (
    <div
      ref={holder}
      className="mx-auto w-full overflow-hidden rounded-3xl shadow-pop touch-none select-none"
      style={{ aspectRatio: `${width} / ${height}`, maxWidth: `min(100%, calc(72dvh * ${width} / ${height}))`, background: backgroundColor }}
    />
  );
}
