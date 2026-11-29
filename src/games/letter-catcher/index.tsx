"use client";

import { useEffect, useRef } from "react";
import type * as PhaserNS from "phaser";
import type { Difficulty, GameProps } from "../../lib/games/types";
import { PhaserStage, type PhaserLib } from "../PhaserStage";

const W = 360;
const H = 540;
const FONT = '"Fredoka Variable", "Rubik Variable", sans-serif';
const LETTERS = "אבגדהוזחטיכלמנסעפצקרשת".split("");
const BASKET_Y = 472;
const COLORS = [0x7c3aed, 0xff5fa2, 0x35b8ff, 0x2fcf6f, 0xff8a3d];

/** Letters that look alike — kept apart on the easy level. */
const LOOKALIKE: Record<string, string> = {
  ב: "כפ",
  כ: "בפ",
  פ: "בכ",
  ד: "ר",
  ר: "ד",
  ה: "חת",
  ח: "הת",
  ת: "הח",
  ו: "זי",
  ז: "ו",
  י: "ו",
  ס: "מט",
  מ: "סט",
  ט: "מס",
  ג: "נ",
  נ: "ג",
  ע: "צ",
  צ: "ע",
};

type Cfg = { targets: number; distractors: number; fall: number; gapMs: number };

const CFG: Record<Difficulty, Cfg> = {
  easy: { targets: 8, distractors: 6, fall: 95, gapMs: 1800 },
  medium: { targets: 10, distractors: 12, fall: 135, gapMs: 1400 },
  hard: { targets: 12, distractors: 20, fall: 180, gapMs: 1100 },
};

type PropsRef = { current: GameProps };

function buildScene(Phaser: PhaserLib, propsRef: PropsRef) {
  type Container = PhaserNS.GameObjects.Container;
  type Text = PhaserNS.GameObjects.Text;
  type Falling = { obj: Container; label: Text; char: string; isTarget: boolean; done: boolean };

  class LetterScene extends Phaser.Scene {
    private cfg: Cfg = CFG.easy;
    private easy = true;
    private slots: boolean[] = [];
    private slotIndex = 0;
    private target = "א";
    private falling: Falling[] = [];
    private basket!: Container;
    private basketX = W / 2;
    private cursors: PhaserNS.Types.Input.Keyboard.CursorKeys | null = null;
    private targetText!: Text;
    private targetBubble!: Container;
    private scoreText!: Text;
    private sparks!: PhaserNS.GameObjects.Particles.ParticleEmitter;
    private score = 0;
    private lastX = W / 2;
    private reported = false;

    constructor() {
      super("letter-catcher");
    }

    create() {
      const difficulty = propsRef.current.difficulty;
      this.cfg = CFG[difficulty];
      this.easy = difficulty === "easy";
      this.target = Phaser.Utils.Array.GetRandom(LETTERS);

      const slots: boolean[] = [];
      for (let i = 0; i < this.cfg.targets; i++) slots.push(true);
      for (let i = 0; i < this.cfg.distractors; i++) slots.push(false);
      Phaser.Utils.Array.Shuffle(slots);
      // Always open with a target letter so the child sees what to catch.
      const firstTarget = slots.indexOf(true);
      if (firstTarget > 0) {
        slots[firstTarget] = false;
        slots[0] = true;
      }
      this.slots = slots;

      // Background
      const bg = this.add.graphics();
      bg.fillGradientStyle(0x35b8ff, 0x35b8ff, 0xd9f3ff, 0xd9f3ff, 1);
      bg.fillRect(0, 0, W, H);
      bg.fillStyle(0xffffff, 0.75);
      for (const [cx, cy, s] of [
        [70, 130, 1],
        [280, 190, 0.8],
        [150, 290, 0.65],
      ] as const) {
        bg.fillEllipse(cx, cy, 80 * s, 34 * s);
        bg.fillEllipse(cx - 24 * s, cy + 6 * s, 50 * s, 26 * s);
        bg.fillEllipse(cx + 26 * s, cy + 6 * s, 56 * s, 28 * s);
      }
      bg.fillStyle(0x2fcf6f, 1);
      bg.fillEllipse(W / 2, H + 10, W * 1.4, 110);
      bg.fillStyle(0x27b862, 1);
      bg.fillEllipse(60, H + 24, 220, 90);

      const dot = this.make.graphics({ x: 0, y: 0 }, false);
      dot.fillStyle(0xffffff, 1);
      dot.fillCircle(6, 6, 6);
      dot.generateTexture("dot", 12, 12);
      dot.destroy();
      this.sparks = this.add.particles(0, 0, "dot", {
        speed: { min: 70, max: 200 },
        lifespan: 500,
        gravityY: 200,
        scale: { start: 0.8, end: 0 },
        tint: [0xffc531, 0xff5fa2, 0xffffff, 0x7c3aed],
        emitting: false,
      });
      this.sparks.setDepth(6);

      // Basket
      const bGfx = this.add.graphics();
      bGfx.fillStyle(0x000000, 0.15);
      bGfx.fillEllipse(0, 30, 84, 12);
      bGfx.fillStyle(0xb5651d, 1);
      bGfx.fillRoundedRect(-40, -8, 80, 38, { tl: 6, tr: 6, bl: 18, br: 18 });
      bGfx.fillStyle(0xd98a3a, 1);
      bGfx.fillRoundedRect(-46, -16, 92, 14, 7);
      bGfx.lineStyle(2, 0x8a4a12, 0.7);
      for (let x = -24; x <= 24; x += 16) bGfx.lineBetween(x, 0, x * 0.85, 28);
      bGfx.lineBetween(-38, 12, 38, 12);
      this.basket = this.add.container(W / 2, BASKET_Y, [bGfx]).setDepth(5);

      // HUD
      const hud = this.add.graphics().setDepth(10);
      hud.fillStyle(0x231942, 0.15);
      hud.fillRoundedRect(10, 12, W - 20, 62, 22);
      hud.fillStyle(0xffffff, 0.96);
      hud.fillRoundedRect(10, 8, W - 20, 62, 22);
      this.add
        .text(W - 24, 39, "תפסו את האות:", {
          fontFamily: FONT,
          fontSize: "25px",
          fontStyle: "bold",
          color: "#231942",
          rtl: true,
          resolution: 2,
          padding: { x: 4, y: 4 },
        })
        .setOrigin(1, 0.5)
        .setDepth(11);
      const bubble = this.add.graphics();
      bubble.fillStyle(0xff5fa2, 1);
      bubble.fillCircle(0, 0, 25);
      bubble.fillStyle(0xffffff, 0.25);
      bubble.fillCircle(-8, -9, 8);
      this.targetText = this.add
        .text(0, 0, this.target, {
          fontFamily: FONT,
          fontSize: "36px",
          fontStyle: "bold",
          color: "#ffffff",
          resolution: 2,
          padding: { x: 4, y: 4 },
        })
        .setOrigin(0.5);
      this.targetBubble = this.add.container(128, 39, [bubble, this.targetText]).setDepth(11);
      this.scoreText = this.add
        .text(24, 39, "", {
          fontFamily: FONT,
          fontSize: "20px",
          fontStyle: "bold",
          color: "#7c3aed",
          resolution: 2,
          padding: { x: 2, y: 4 },
        })
        .setOrigin(0, 0.5)
        .setDepth(11);
      this.refreshScore();
      this.tweens.add({ targets: this.targetBubble, scale: 1.25, duration: 300, yoyo: true, repeat: 2 });

      // Input
      const follow = (p: PhaserNS.Input.Pointer) => {
        this.basketX = Phaser.Math.Clamp(p.x, 46, W - 46);
      };
      this.input.on("pointermove", follow);
      this.input.on("pointerdown", follow);
      this.cursors = this.input.keyboard?.createCursorKeys() ?? null;

      this.time.delayedCall(700, () => {
        this.spawn();
        if (this.slots.length > 1) {
          this.time.addEvent({
            delay: this.cfg.gapMs,
            repeat: this.slots.length - 2,
            callback: () => this.spawn(),
          });
        }
      });
    }

    private refreshScore() {
      this.scoreText.setText(`⭐ ${this.score}/${this.cfg.targets}`);
    }

    private pickDistractor(): string {
      const avoid = this.target + (this.easy ? (LOOKALIKE[this.target] ?? "") : "");
      return Phaser.Utils.Array.GetRandom(LETTERS.filter((l) => !avoid.includes(l)));
    }

    private spawn() {
      if (this.slotIndex >= this.slots.length) return;
      const isTarget = this.slots[this.slotIndex] === true;
      this.slotIndex++;
      const char = isTarget ? this.target : this.pickDistractor();

      let x = Phaser.Math.Between(40, W - 40);
      if (Math.abs(x - this.lastX) < 50) x = x < W / 2 ? x + 110 : x - 110;
      this.lastX = x;

      const g = this.add.graphics();
      g.fillStyle(0x231942, 0.18);
      g.fillCircle(2, 4, 27);
      g.fillStyle(COLORS[(this.slotIndex + Phaser.Math.Between(0, 1)) % COLORS.length] ?? 0x7c3aed, 1);
      g.fillCircle(0, 0, 27);
      g.fillStyle(0xffffff, 0.28);
      g.fillCircle(-9, -10, 8);
      const label = this.add
        .text(0, 0, char, {
          fontFamily: FONT,
          fontSize: "36px",
          fontStyle: "bold",
          color: "#ffffff",
          resolution: 2,
          padding: { x: 4, y: 4 },
        })
        .setOrigin(0.5);
      const obj = this.add.container(x, 60, [g, label]).setDepth(4).setScale(0.3);
      this.tweens.add({ targets: obj, scale: 1, duration: 220, ease: "Back.easeOut" });
      this.falling.push({ obj, label, char, isTarget, done: false });
    }

    private changeTarget() {
      const airborne = this.falling.filter((f) => !f.done);
      const targetsLeft = this.slots.slice(this.slotIndex).some(Boolean) || airborne.some((f) => f.isTarget);
      if (!targetsLeft) return;
      const taken = this.target + airborne.map((f) => f.char).join("");
      const options = LETTERS.filter((l) => !taken.includes(l));
      if (options.length === 0) return;
      this.target = Phaser.Utils.Array.GetRandom(options);
      // Target letters already in the air switch too, so every one of them stays catchable.
      for (const f of airborne) {
        if (!f.isTarget) continue;
        f.char = this.target;
        f.label.setText(this.target);
        this.tweens.add({ targets: f.obj, scale: 1.3, duration: 140, yoyo: true });
      }
      this.targetText.setText(this.target);
      propsRef.current.sound("pop");
      this.tweens.add({ targets: this.targetBubble, scale: 1.45, duration: 220, yoyo: true, repeat: 1 });
    }

    private catchLetter(f: Falling) {
      f.done = true;
      this.tweens.killTweensOf(f.obj);
      if (f.isTarget) {
        this.score = Math.min(this.score + 1, this.cfg.targets);
        this.refreshScore();
        propsRef.current.sound("good");
        this.sparks.explode(12, f.obj.x, BASKET_Y - 20);
        this.tweens.add({ targets: this.basket, scaleX: 1.15, scaleY: 0.88, duration: 90, yoyo: true });
        this.tweens.add({ targets: this.scoreText, scale: 1.3, duration: 100, yoyo: true });
        this.tweens.add({
          targets: f.obj,
          x: this.basket.x,
          y: BASKET_Y,
          scale: 0.2,
          alpha: 0,
          duration: 160,
          onComplete: () => this.remove(f),
        });
        if (this.score % 3 === 0) this.changeTarget();
      } else {
        propsRef.current.sound("bad");
        this.tweens.add({ targets: this.basket, angle: 9, duration: 70, yoyo: true, repeat: 2 });
        this.tweens.add({
          targets: f.obj,
          y: f.obj.y - 46,
          x: f.obj.x + (f.obj.x < this.basket.x ? -40 : 40),
          alpha: 0,
          duration: 320,
          ease: "Quad.easeOut",
          onComplete: () => this.remove(f),
        });
      }
    }

    private remove(f: Falling) {
      f.done = true;
      this.tweens.killTweensOf(f.obj);
      f.obj.destroy();
      this.falling = this.falling.filter((o) => o !== f);
      this.checkEnd();
    }

    private checkEnd() {
      if (this.reported) return;
      if (this.slotIndex < this.slots.length || this.falling.length > 0) return;
      this.reported = true;
      this.time.delayedCall(500, () => {
        const maxScore = this.cfg.targets;
        propsRef.current.onFinish({ score: Math.min(this.score, maxScore), maxScore });
      });
    }

    update(_time: number, delta: number) {
      const dt = Math.min(delta, 50) / 1000;
      if (this.cursors) {
        if (this.cursors.left.isDown) this.basketX -= 380 * dt;
        if (this.cursors.right.isDown) this.basketX += 380 * dt;
        this.basketX = Phaser.Math.Clamp(this.basketX, 46, W - 46);
      }
      this.basket.x += (this.basketX - this.basket.x) * Math.min(1, dt * 18);

      for (const f of [...this.falling]) {
        if (f.done) continue;
        f.obj.y += this.cfg.fall * dt;
        const y = f.obj.y;
        if (y > BASKET_Y - 40 && y < BASKET_Y + 8 && Math.abs(f.obj.x - this.basket.x) < 54) {
          this.catchLetter(f);
        } else if (y > H + 40) {
          this.remove(f);
        }
      }
    }
  }

  return LetterScene;
}

export default function LetterCatcherGame(props: GameProps) {
  const propsRef = useRef<GameProps>(props);
  useEffect(() => {
    propsRef.current = props;
  });
  return <PhaserStage backgroundColor="#35b8ff" build={(Phaser) => buildScene(Phaser, propsRef)} />;
}
