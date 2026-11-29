"use client";

import { useEffect, useRef } from "react";
import type * as PhaserNS from "phaser";
import type { Difficulty, GameProps } from "../../lib/games/types";
import { PhaserStage, type PhaserLib } from "../PhaserStage";

const W = 360;
const H = 540;
const FONT = '"Fredoka Variable", "Rubik Variable", sans-serif';

const ROAD_L = 44;
const ROAD_W = 272;
const LANE_W = ROAD_W / 3;
const PLAYER_Y = 440;
const ROUND_SECONDS = 40;

type Cfg = { speed: number; rowGap: number; obstacleChance: number; doubleChance: number };

const CFG: Record<Difficulty, Cfg> = {
  easy: { speed: 200, rowGap: 200, obstacleChance: 0.4, doubleChance: 0 },
  medium: { speed: 265, rowGap: 180, obstacleChance: 0.62, doubleChance: 0.12 },
  hard: { speed: 335, rowGap: 175, obstacleChance: 0.8, doubleChance: 0.3 },
};

type PropsRef = { current: GameProps };

function laneX(lane: number): number {
  return ROAD_L + LANE_W * (lane + 0.5);
}

function buildScene(Phaser: PhaserLib, propsRef: PropsRef) {
  type Container = PhaserNS.GameObjects.Container;
  type Text = PhaserNS.GameObjects.Text;
  type Graphics = PhaserNS.GameObjects.Graphics;
  type Item = { obj: Container; kind: "star" | "cone" | "car" | "finish"; done: boolean };

  class RacingScene extends Phaser.Scene {
    private cfg: Cfg = CFG.easy;
    private player!: Container;
    private lane = 1;
    private laneTween: PhaserNS.Tweens.Tween | null = null;
    private items: Item[] = [];
    private decor: Text[] = [];
    private dashes!: Graphics;
    private timeBar!: Graphics;
    private scoreText!: Text;
    private sparks!: PhaserNS.GameObjects.Particles.ParticleEmitter;
    private scroll = 0;
    private sinceRow = 0;
    private elapsed = 0;
    private speedMul = 1;
    private safeUntil = 0;
    private stars = 0;
    private starsTotal = 0;
    private lastStarLane = 1;
    private finishSpawned = false;
    private ended = false;
    private reported = false;

    constructor() {
      super("racing");
    }

    create() {
      this.cfg = CFG[propsRef.current.difficulty];
      this.sinceRow = this.cfg.rowGap * 0.6;

      const bg = this.add.graphics();
      bg.fillGradientStyle(0x4fe08c, 0x4fe08c, 0x2fcf6f, 0x27b862, 1);
      bg.fillRect(0, 0, W, H);
      bg.fillStyle(0x3d3562, 1);
      bg.fillRect(ROAD_L, 0, ROAD_W, H);
      bg.fillStyle(0xffffff, 1);
      bg.fillRect(ROAD_L - 6, 0, 6, H);
      bg.fillRect(ROAD_L + ROAD_W, 0, 6, H);

      this.dashes = this.add.graphics();

      const decorEmoji = ["🌳", "🌷", "🌲", "🌼", "🌳", "🌻"];
      for (let i = 0; i < 6; i++) {
        const left = i % 2 === 0;
        const t = this.add
          .text(left ? 19 : W - 19, Math.floor(i / 2) * 190 + (left ? 40 : 135), decorEmoji[i] ?? "🌳", {
            fontFamily: FONT,
            fontSize: "26px",
            padding: { x: 2, y: 6 },
          })
          .setOrigin(0.5);
        this.decor.push(t);
      }

      const dot = this.make.graphics({ x: 0, y: 0 }, false);
      dot.fillStyle(0xffffff, 1);
      dot.fillCircle(6, 6, 6);
      dot.generateTexture("dot", 12, 12);
      dot.destroy();
      this.sparks = this.add.particles(0, 0, "dot", {
        speed: { min: 60, max: 190 },
        lifespan: 480,
        scale: { start: 0.8, end: 0 },
        tint: [0xffc531, 0xff5fa2, 0xffffff],
        emitting: false,
      });
      this.sparks.setDepth(6);

      this.player = this.makeCar(0xff5fa2, 0xbfe9ff);
      this.player.setPosition(laneX(1), PLAYER_Y).setDepth(5);

      // HUD
      const hud = this.add.graphics().setDepth(10);
      hud.fillStyle(0x231942, 0.55);
      hud.fillRoundedRect(8, 8, W - 16, 34, 17);
      hud.fillStyle(0xffffff, 0.25);
      hud.fillRoundedRect(122, 19, 190, 12, 6);
      this.timeBar = this.add.graphics().setDepth(11);
      this.scoreText = this.add
        .text(20, 25, "⭐ 0", {
          fontFamily: FONT,
          fontSize: "22px",
          fontStyle: "bold",
          color: "#ffffff",
          resolution: 2,
          padding: { x: 2, y: 4 },
        })
        .setOrigin(0, 0.5)
        .setDepth(11);
      this.add
        .text(330, 25, "🏁", { fontFamily: FONT, fontSize: "18px", padding: { x: 2, y: 4 } })
        .setOrigin(0.5)
        .setDepth(11);

      const hint = this.add
        .text(W / 2, 300, "הקישו ימינה או שמאלה", {
          fontFamily: FONT,
          fontSize: "24px",
          fontStyle: "bold",
          color: "#ffffff",
          stroke: "#231942",
          strokeThickness: 5,
          rtl: true,
          resolution: 2,
          padding: { x: 6, y: 6 },
        })
        .setOrigin(0.5)
        .setDepth(11);
      const arrows = this.add
        .text(W / 2, 340, "⬅️      ➡️", { fontFamily: FONT, fontSize: "30px", padding: { x: 4, y: 6 } })
        .setOrigin(0.5)
        .setDepth(11);
      this.tweens.add({
        targets: [hint, arrows],
        alpha: 0,
        delay: 2600,
        duration: 500,
        onComplete: () => {
          hint.destroy();
          arrows.destroy();
        },
      });

      this.input.on("pointerdown", (p: PhaserNS.Input.Pointer) => this.shift(p.x < W / 2 ? -1 : 1));
      const kb = this.input.keyboard;
      if (kb) {
        kb.addCapture("LEFT,RIGHT");
        kb.on("keydown-LEFT", () => this.shift(-1));
        kb.on("keydown-RIGHT", () => this.shift(1));
      }
    }

    private makeCar(color: number, glass: number): Container {
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.18);
      g.fillRoundedRect(-17, -30, 40, 68, 10);
      g.fillStyle(0x231942, 1);
      g.fillRoundedRect(-24, -26, 9, 17, 3);
      g.fillRoundedRect(15, -26, 9, 17, 3);
      g.fillRoundedRect(-24, 11, 9, 17, 3);
      g.fillRoundedRect(15, 11, 9, 17, 3);
      g.fillStyle(color, 1);
      g.fillRoundedRect(-19, -34, 38, 68, 11);
      g.fillStyle(glass, 1);
      g.fillRoundedRect(-13, -19, 26, 14, 5);
      g.fillRoundedRect(-12, 13, 24, 9, 4);
      g.fillStyle(0xffffff, 0.35);
      g.fillRoundedRect(-13, -3, 26, 14, 4);
      g.fillStyle(0xfff3b0, 1);
      g.fillCircle(-11, -29, 3);
      g.fillCircle(11, -29, 3);
      return this.add.container(0, 0, [g]);
    }

    private makeCone(): Container {
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.18);
      g.fillEllipse(2, 17, 40, 10);
      g.fillStyle(0xff7a1a, 1);
      g.fillRoundedRect(-18, 10, 36, 8, 3);
      g.fillTriangle(0, -22, -13, 12, 13, 12);
      g.fillStyle(0xffffff, 1);
      g.fillRect(-7, -4, 14, 5);
      return this.add.container(0, 0, [g]);
    }

    private makeStar(): Container {
      const t = this.add
        .text(0, 0, "⭐", { fontFamily: FONT, fontSize: "32px", padding: { x: 4, y: 8 } })
        .setOrigin(0.5);
      return this.add.container(0, 0, [t]);
    }

    private makeFinish(): Container {
      const g = this.add.graphics();
      const size = ROAD_W / 16;
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 16; c++) {
          g.fillStyle((r + c) % 2 === 0 ? 0xffffff : 0x231942, 1);
          g.fillRect(-ROAD_W / 2 + c * size, (r - 1) * size, size, size);
        }
      }
      return this.add.container(W / 2, 0, [g]);
    }

    private shift(dir: number) {
      if (this.ended) return;
      const next = Phaser.Math.Clamp(this.lane + dir, 0, 2);
      if (next === this.lane) return;
      this.lane = next;
      propsRef.current.sound("tap");
      this.laneTween?.stop();
      this.player.angle = dir * 10;
      this.laneTween = this.tweens.add({
        targets: this.player,
        x: laneX(next),
        angle: 0,
        duration: 130,
        ease: "Sine.easeOut",
      });
    }

    private spawnRow() {
      const lanes = Phaser.Utils.Array.Shuffle([0, 1, 2]);
      const blocked: number[] = [];
      // The very first row is always a lone star so maxScore is never 0.
      if (this.starsTotal > 0 && Math.random() < this.cfg.obstacleChance) {
        blocked.push(lanes[0] ?? 0);
        if (Math.random() < this.cfg.doubleChance) blocked.push(lanes[1] ?? 1);
      }
      for (const lane of blocked) {
        const isCar = Math.random() < 0.4;
        const obj = isCar ? this.makeCar(0x35b8ff, 0xe8f7ff) : this.makeCone();
        obj.setPosition(laneX(lane), -50).setDepth(3);
        this.items.push({ obj, kind: isCar ? "car" : "cone", done: false });
      }
      if (this.starsTotal === 0 || Math.random() < 0.75) {
        const free = [0, 1, 2].filter((l) => !blocked.includes(l));
        const near = free.filter((l) => Math.abs(l - this.lastStarLane) <= 1);
        const lane = Phaser.Utils.Array.GetRandom(near.length > 0 ? near : free);
        const obj = this.makeStar();
        obj.setPosition(laneX(lane), -50).setDepth(4);
        this.items.push({ obj, kind: "star", done: false });
        this.starsTotal++;
        this.lastStarLane = lane;
      }
    }

    private collect(item: Item) {
      item.done = true;
      this.stars++;
      this.scoreText.setText(`⭐ ${this.stars}`);
      propsRef.current.sound("good");
      this.sparks.explode(8, item.obj.x, item.obj.y);
      this.tweens.add({
        targets: item.obj,
        scale: 1.8,
        alpha: 0,
        y: item.obj.y - 30,
        duration: 220,
        onComplete: () => item.obj.setVisible(false),
      });
      this.tweens.add({ targets: this.scoreText, scale: 1.3, duration: 90, yoyo: true });
    }

    private crash(item: Item) {
      item.done = true;
      this.safeUntil = this.time.now + 1100;
      propsRef.current.sound("bad");
      this.cameras.main.shake(180, 0.012);
      this.speedMul = 0.35;
      this.tweens.add({ targets: this, speedMul: 1, duration: 950, ease: "Quad.easeIn" });
      this.tweens.add({ targets: this.player, alpha: 0.4, duration: 110, yoyo: true, repeat: 3 });
      const side = item.obj.x < W / 2 ? -1 : 1;
      this.tweens.add({
        targets: item.obj,
        x: item.obj.x + side * 50,
        angle: side * 160,
        alpha: 0,
        duration: 420,
        onComplete: () => item.obj.setVisible(false),
      });
    }

    private finishRound() {
      if (this.ended) return;
      this.ended = true;
      propsRef.current.sound("win");
      this.sparks.explode(24, this.player.x, this.player.y - 30);
      this.time.delayedCall(800, () => {
        if (this.reported) return;
        this.reported = true;
        const maxScore = Math.max(1, this.starsTotal);
        propsRef.current.onFinish({ score: Math.min(this.stars, maxScore), maxScore });
      });
    }

    update(_time: number, delta: number) {
      const dt = Math.min(delta, 50) / 1000;
      const speed = this.cfg.speed * this.speedMul;
      const dy = speed * dt;

      this.scroll = (this.scroll + dy) % 60;
      this.dashes.clear();
      this.dashes.fillStyle(0xffffff, 0.75);
      for (let y = -60 + this.scroll; y < H; y += 60) {
        this.dashes.fillRoundedRect(ROAD_L + LANE_W - 3, y, 6, 30, 3);
        this.dashes.fillRoundedRect(ROAD_L + LANE_W * 2 - 3, y, 6, 30, 3);
      }
      for (const d of this.decor) {
        d.y += dy;
        if (d.y > H + 30) d.y -= 570;
      }

      if (!this.ended) this.elapsed += dt;
      const progress = Math.min(1, this.elapsed / ROUND_SECONDS);
      this.timeBar.clear();
      this.timeBar.fillStyle(0xffc531, 1);
      this.timeBar.fillRoundedRect(122, 19, Math.max(12, 190 * progress), 12, 6);

      if (!this.finishSpawned) {
        if (this.elapsed >= ROUND_SECONDS) {
          this.finishSpawned = true;
          const obj = this.makeFinish();
          obj.setY(-40).setDepth(2);
          this.items.push({ obj, kind: "finish", done: false });
        } else {
          this.sinceRow += dy;
          if (this.sinceRow >= this.cfg.rowGap) {
            this.sinceRow = 0;
            this.spawnRow();
          }
        }
      }

      let removed = false;
      for (const item of this.items) {
        item.obj.y += dy;
        if (item.obj.y > H + 70) {
          this.tweens.killTweensOf(item.obj);
          item.obj.destroy();
          item.done = true;
          removed = true;
          continue;
        }
        if (item.done || this.ended) continue;
        const oy = item.obj.y - PLAYER_Y;
        const ox = Math.abs(item.obj.x - this.player.x);
        if (item.kind === "finish") {
          if (oy >= -20) {
            item.done = true;
            this.finishRound();
          }
        } else if (item.kind === "star") {
          if (Math.abs(oy) < 42 && ox < 48) this.collect(item);
        } else if (this.time.now >= this.safeUntil) {
          const reach = item.kind === "car" ? 52 : 32;
          if (Math.abs(oy) < reach && ox < 30) this.crash(item);
        }
      }
      if (removed) this.items = this.items.filter((i) => i.obj.active);
    }
  }

  return RacingScene;
}

export default function RacingGame(props: GameProps) {
  const propsRef = useRef<GameProps>(props);
  useEffect(() => {
    propsRef.current = props;
  });
  return <PhaserStage backgroundColor="#2fcf6f" build={(Phaser) => buildScene(Phaser, propsRef)} />;
}
