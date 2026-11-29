"use client";

import { useEffect, useRef } from "react";
import type * as PhaserNS from "phaser";
import type { Difficulty, GameProps } from "../../lib/games/types";
import { PhaserStage, type PhaserLib } from "../PhaserStage";

const W = 360;
const FONT = '"Fredoka Variable", "Rubik Variable", sans-serif';

const AREA_TOP = 46;
const AREA_H = 340;
const AREA_W = 336;
const STAR_COUNT = 3;

const SIZE: Record<Difficulty, { cols: number; rows: number }> = {
  easy: { cols: 7, rows: 9 },
  medium: { cols: 9, rows: 11 },
  hard: { cols: 11, rows: 13 },
};

type Dir = "up" | "right" | "down" | "left";
const DIRS: Record<Dir, { dx: number; dy: number; bit: number; opp: number; angle: number }> = {
  up: { dx: 0, dy: -1, bit: 1, opp: 4, angle: 0 },
  right: { dx: 1, dy: 0, bit: 2, opp: 8, angle: 90 },
  down: { dx: 0, dy: 1, bit: 4, opp: 1, angle: 180 },
  left: { dx: -1, dy: 0, bit: 8, opp: 2, angle: 270 },
};
const DIR_KEYS: Dir[] = ["up", "right", "down", "left"];

type PropsRef = { current: GameProps };

function buildScene(Phaser: PhaserLib, propsRef: PropsRef) {
  type Text = PhaserNS.GameObjects.Text;
  type Container = PhaserNS.GameObjects.Container;

  class MazeScene extends Phaser.Scene {
    private cols = 7;
    private rows = 9;
    private cell = 38;
    private ox = 0;
    private oy = 0;
    /** Bitmask of open passages per cell, indexed row * cols + col. */
    private open: number[] = [];
    private px = 0;
    private py = 0;
    private player!: Text;
    private treasure!: Text;
    private starAt = new Map<number, Text>();
    private starsText!: Text;
    private sparks!: PhaserNS.GameObjects.Particles.ParticleEmitter;
    private cursors: PhaserNS.Types.Input.Keyboard.CursorKeys | null = null;
    private heldDir: Dir | null = null;
    private swipeFrom: { x: number; y: number } | null = null;
    private moving = false;
    private bumpUntil = 0;
    private stars = 0;
    private ended = false;
    private reported = false;

    constructor() {
      super("maze");
    }

    create() {
      const size = SIZE[propsRef.current.difficulty];
      this.cols = size.cols;
      this.rows = size.rows;
      this.cell = Math.floor(Math.min(AREA_W / this.cols, AREA_H / this.rows));
      this.ox = (W - this.cols * this.cell) / 2;
      this.oy = AREA_TOP + (AREA_H - this.rows * this.cell) / 2;
      this.generate();

      const bg = this.add.graphics();
      bg.fillGradientStyle(0x7c3aed, 0x7c3aed, 0x35b8ff, 0x35b8ff, 1);
      bg.fillRect(0, 0, W, 540);
      const mw = this.cols * this.cell;
      const mh = this.rows * this.cell;
      bg.fillStyle(0x231942, 0.25);
      bg.fillRoundedRect(this.ox - 9, this.oy - 5, mw + 18, mh + 18, 16);
      bg.fillStyle(0xfff8e7, 1);
      bg.fillRoundedRect(this.ox - 9, this.oy - 9, mw + 18, mh + 18, 16);

      // Start & goal tiles
      this.px = this.cols - 1;
      this.py = 0;
      const pad = 5;
      bg.fillStyle(0x35b8ff, 0.3);
      bg.fillRoundedRect(this.cx(this.px) - this.cell / 2 + pad, this.cy(0) - this.cell / 2 + pad, this.cell - pad * 2, this.cell - pad * 2, 8);
      bg.fillStyle(0xffc531, 0.45);
      bg.fillRoundedRect(this.cx(0) - this.cell / 2 + pad, this.cy(this.rows - 1) - this.cell / 2 + pad, this.cell - pad * 2, this.cell - pad * 2, 8);

      this.drawWalls();

      const emoji = (x: number, y: number, s: string, px: number) =>
        this.add
          .text(x, y, s, { fontFamily: FONT, fontSize: `${Math.round(px)}px`, padding: { x: 4, y: 8 } })
          .setOrigin(0.5);

      this.treasure = emoji(this.cx(0), this.cy(this.rows - 1), "🍇", this.cell * 0.66).setDepth(3);
      this.tweens.add({ targets: this.treasure, scale: 1.15, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

      // Stars on random free cells
      const startIdx = this.idx(this.px, this.py);
      const goalIdx = this.idx(0, this.rows - 1);
      const free: number[] = [];
      for (let i = 0; i < this.cols * this.rows; i++) if (i !== startIdx && i !== goalIdx) free.push(i);
      Phaser.Utils.Array.Shuffle(free);
      for (const i of free.slice(0, STAR_COUNT)) {
        const star = emoji(this.cx(i % this.cols), this.cy(Math.floor(i / this.cols)), "⭐", this.cell * 0.56).setDepth(3);
        this.starAt.set(i, star);
      }

      this.player = emoji(this.cx(this.px), this.cy(this.py), "🧒", this.cell * 0.7).setDepth(4);

      const dot = this.make.graphics({ x: 0, y: 0 }, false);
      dot.fillStyle(0xffffff, 1);
      dot.fillCircle(6, 6, 6);
      dot.generateTexture("dot", 12, 12);
      dot.destroy();
      this.sparks = this.add.particles(0, 0, "dot", {
        speed: { min: 60, max: 190 },
        lifespan: 520,
        scale: { start: 0.8, end: 0 },
        tint: [0xffc531, 0xff5fa2, 0x7c3aed, 0x2fcf6f],
        emitting: false,
      });
      this.sparks.setDepth(6);

      // HUD
      const hud = this.add.graphics();
      hud.fillStyle(0x231942, 0.4);
      hud.fillRoundedRect(8, 6, W - 16, 30, 15);
      this.starsText = this.add
        .text(20, 21, "", {
          fontFamily: FONT,
          fontSize: "19px",
          fontStyle: "bold",
          color: "#ffffff",
          resolution: 2,
          padding: { x: 2, y: 4 },
        })
        .setOrigin(0, 0.5);
      this.add
        .text(W - 20, 21, "מצאו את האשכול! 🍇", {
          fontFamily: FONT,
          fontSize: "19px",
          fontStyle: "bold",
          color: "#ffffff",
          rtl: true,
          resolution: 2,
          padding: { x: 4, y: 4 },
        })
        .setOrigin(1, 0.5);
      this.refreshHud();

      // Controls: on-canvas buttons, keyboard, swipe
      this.makeButton("up", W / 2, 424);
      this.makeButton("left", W / 2 - 68, 488);
      this.makeButton("down", W / 2, 488);
      this.makeButton("right", W / 2 + 68, 488);

      const kb = this.input.keyboard;
      if (kb) {
        this.cursors = kb.createCursorKeys();
        kb.on("keydown-UP", () => this.press("up"));
        kb.on("keydown-DOWN", () => this.press("down"));
        kb.on("keydown-LEFT", () => this.press("left"));
        kb.on("keydown-RIGHT", () => this.press("right"));
      }

      this.input.on("pointerdown", (p: PhaserNS.Input.Pointer, over: PhaserNS.GameObjects.GameObject[]) => {
        this.swipeFrom = over.length === 0 ? { x: p.x, y: p.y } : null;
      });
      this.input.on("pointerup", (p: PhaserNS.Input.Pointer) => {
        this.heldDir = null;
        const from = this.swipeFrom;
        this.swipeFrom = null;
        if (!from) return;
        const dx = p.x - from.x;
        const dy = p.y - from.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
        const dir: Dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
        propsRef.current.sound("tap");
        this.tryMove(dir, true, true);
      });
      this.input.on("gameout", () => {
        this.heldDir = null;
        this.swipeFrom = null;
      });
    }

    private idx(c: number, r: number): number {
      return r * this.cols + c;
    }

    private cx(c: number): number {
      return this.ox + (c + 0.5) * this.cell;
    }

    private cy(r: number): number {
      return this.oy + (r + 0.5) * this.cell;
    }

    private passages(c: number, r: number): number {
      return this.open[this.idx(c, r)] ?? 0;
    }

    /** Randomized depth-first search (iterative) — yields a perfect maze. */
    private generate() {
      const total = this.cols * this.rows;
      this.open = new Array<number>(total).fill(0);
      const seen = new Array<boolean>(total).fill(false);
      const stack: { c: number; r: number }[] = [{ c: this.cols - 1, r: 0 }];
      seen[this.idx(this.cols - 1, 0)] = true;
      while (stack.length > 0) {
        const cur = stack[stack.length - 1];
        if (!cur) break;
        const options = DIR_KEYS.filter((k) => {
          const nc = cur.c + DIRS[k].dx;
          const nr = cur.r + DIRS[k].dy;
          return nc >= 0 && nr >= 0 && nc < this.cols && nr < this.rows && !seen[this.idx(nc, nr)];
        });
        if (options.length === 0) {
          stack.pop();
          continue;
        }
        const d = DIRS[Phaser.Utils.Array.GetRandom(options)];
        const nc = cur.c + d.dx;
        const nr = cur.r + d.dy;
        const a = this.idx(cur.c, cur.r);
        const b = this.idx(nc, nr);
        this.open[a] = (this.open[a] ?? 0) | d.bit;
        this.open[b] = (this.open[b] ?? 0) | d.opp;
        seen[b] = true;
        stack.push({ c: nc, r: nr });
      }
    }

    private drawWalls() {
      const g = this.add.graphics().setDepth(2);
      const t = this.cell >= 34 ? 6 : 5;
      const s = this.cell;
      g.fillStyle(0x7c3aed, 1);
      const hWall = (x: number, y: number) => g.fillRoundedRect(x - t / 2, y - t / 2, s + t, t, t / 2);
      const vWall = (x: number, y: number) => g.fillRoundedRect(x - t / 2, y - t / 2, t, s + t, t / 2);
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const x = this.ox + c * s;
          const y = this.oy + r * s;
          const o = this.passages(c, r);
          if (!(o & DIRS.up.bit)) hWall(x, y);
          if (!(o & DIRS.left.bit)) vWall(x, y);
          if (r === this.rows - 1) hWall(x, y + s);
          if (c === this.cols - 1) vWall(x + s, y);
        }
      }
    }

    private makeButton(dir: Dir, x: number, y: number) {
      const g = this.add.graphics();
      g.fillStyle(0x231942, 0.3);
      g.fillRoundedRect(-29, -24, 58, 58, 16);
      g.fillStyle(0xffc531, 1);
      g.fillRoundedRect(-29, -29, 58, 58, 16);
      g.fillStyle(0xffffff, 0.3);
      g.fillRoundedRect(-23, -25, 46, 16, 8);
      const arrow = this.add.graphics();
      arrow.fillStyle(0x231942, 1);
      arrow.fillTriangle(0, -15, -15, 9, 15, 9);
      arrow.setAngle(DIRS[dir].angle);
      const btn: Container = this.add.container(x, y, [g, arrow]).setDepth(5);
      const hit = this.add.rectangle(x, y, 66, 62, 0x000000, 0).setDepth(6).setInteractive();
      hit.on("pointerdown", () => {
        this.heldDir = dir;
        this.tweens.add({ targets: btn, scale: 0.9, duration: 60, yoyo: true });
        this.press(dir);
      });
      const release = () => {
        if (this.heldDir === dir) this.heldDir = null;
      };
      hit.on("pointerup", release);
      hit.on("pointerout", release);
    }

    private press(dir: Dir) {
      if (this.ended) return;
      propsRef.current.sound("tap");
      this.tryMove(dir, false, true);
    }

    private refreshHud() {
      this.starsText.setText(`⭐ ${this.stars}/${STAR_COUNT}`);
    }

    /** `run` keeps going along a corridor until the next junction (used by swipes). */
    private tryMove(dir: Dir, run: boolean, bump: boolean) {
      if (this.moving || this.ended) return;
      const d = DIRS[dir];
      if (!(this.passages(this.px, this.py) & d.bit)) {
        if (bump && this.time.now > this.bumpUntil) {
          this.bumpUntil = this.time.now + 160;
          this.moving = true;
          this.tweens.add({
            targets: this.player,
            x: this.cx(this.px) + d.dx * 5,
            y: this.cy(this.py) + d.dy * 5,
            duration: 60,
            yoyo: true,
            onComplete: () => {
              this.moving = false;
            },
          });
        }
        return;
      }
      this.px += d.dx;
      this.py += d.dy;
      this.moving = true;
      this.tweens.add({
        targets: this.player,
        x: this.cx(this.px),
        y: this.cy(this.py),
        duration: 115,
        ease: "Sine.easeInOut",
        onComplete: () => {
          this.moving = false;
          this.arrive();
          if (!run || this.ended) return;
          const o = this.passages(this.px, this.py);
          const exits = DIR_KEYS.filter((k) => (o & DIRS[k].bit) !== 0).length;
          if (exits <= 2 && (o & d.bit) !== 0) this.tryMove(dir, true, false);
        },
      });
    }

    private arrive() {
      const i = this.idx(this.px, this.py);
      const star = this.starAt.get(i);
      if (star) {
        this.starAt.delete(i);
        this.stars = Math.min(this.stars + 1, STAR_COUNT);
        this.refreshHud();
        propsRef.current.sound("good");
        this.sparks.explode(10, star.x, star.y);
        this.tweens.add({ targets: this.starsText, scale: 1.3, duration: 100, yoyo: true });
        this.tweens.add({
          targets: star,
          scale: 1.9,
          alpha: 0,
          y: star.y - 18,
          duration: 260,
          onComplete: () => star.destroy(),
        });
      }
      if (this.px === 0 && this.py === this.rows - 1) this.win();
    }

    private win() {
      if (this.ended) return;
      this.ended = true;
      this.heldDir = null;
      propsRef.current.sound("win");
      this.sparks.explode(26, this.treasure.x, this.treasure.y);
      this.tweens.killTweensOf(this.treasure);
      this.tweens.add({ targets: [this.treasure, this.player], scale: 1.5, duration: 220, yoyo: true, repeat: 1 });
      this.time.delayedCall(900, () => {
        if (this.reported) return;
        this.reported = true;
        const maxScore = STAR_COUNT + 1;
        propsRef.current.onFinish({ score: Math.min(this.stars + 1, maxScore), maxScore });
      });
    }

    update() {
      if (this.moving || this.ended) return;
      let dir: Dir | null = this.heldDir;
      const c = this.cursors;
      if (!dir && c) {
        if (c.up.isDown) dir = "up";
        else if (c.down.isDown) dir = "down";
        else if (c.left.isDown) dir = "left";
        else if (c.right.isDown) dir = "right";
      }
      if (dir) this.tryMove(dir, false, false);
    }
  }

  return MazeScene;
}

export default function MazeGame(props: GameProps) {
  const propsRef = useRef<GameProps>(props);
  useEffect(() => {
    propsRef.current = props;
  });
  return <PhaserStage backgroundColor="#7c3aed" build={(Phaser) => buildScene(Phaser, propsRef)} />;
}
