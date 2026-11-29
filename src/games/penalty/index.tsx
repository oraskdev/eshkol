"use client";

import { useEffect, useRef } from "react";
import type * as PhaserNS from "phaser";
import type { Difficulty, GameProps } from "../../lib/games/types";
import { PhaserStage, type PhaserLib } from "../PhaserStage";

const W = 360;
const H = 540;
const FONT = '"Fredoka Variable", "Rubik Variable", sans-serif';

const GL = 50; // goal left
const GR = 310; // goal right
const GT = 86; // goal top
const GB = 206; // goal bottom (goal line)
const BALL_X = W / 2;
const BALL_Y = 432;
const KICKS = 5;

type Cfg = { keeperSpeed: number; keeperWidth: number };

const CFG: Record<Difficulty, Cfg> = {
  easy: { keeperSpeed: 70, keeperWidth: 56 },
  medium: { keeperSpeed: 120, keeperWidth: 70 },
  hard: { keeperSpeed: 175, keeperWidth: 86 },
};

type PropsRef = { current: GameProps };

function buildScene(Phaser: PhaserLib, propsRef: PropsRef) {
  type Container = PhaserNS.GameObjects.Container;
  type Text = PhaserNS.GameObjects.Text;
  type Graphics = PhaserNS.GameObjects.Graphics;

  class PenaltyScene extends Phaser.Scene {
    private cfg: Cfg = CFG.easy;
    private state: "aim" | "fly" | "wait" | "done" = "aim";
    private keeper!: Container;
    private keeperDir = 1;
    private ball!: Text;
    private ballShadow!: Graphics;
    private net!: Graphics;
    private marker!: Graphics;
    private msg!: Text;
    private scoreText!: Text;
    private hint: Text | null = null;
    private icons: Text[] = [];
    private sparks!: PhaserNS.GameObjects.Particles.ParticleEmitter;
    private goals = 0;
    private kicksDone = 0;
    private reported = false;

    constructor() {
      super("penalty");
    }

    create() {
      this.cfg = CFG[propsRef.current.difficulty];
      this.keeperDir = Math.random() < 0.5 ? -1 : 1;

      const bg = this.add.graphics();
      // Stands
      bg.fillGradientStyle(0x7c3aed, 0x7c3aed, 0x35b8ff, 0x35b8ff, 1);
      bg.fillRect(0, 0, W, 72);
      const crowd = [0xffc531, 0xff5fa2, 0xffffff, 0x2fcf6f, 0x35b8ff];
      for (let i = 0; i < 54; i++) {
        bg.fillStyle(crowd[i % crowd.length] ?? 0xffffff, 0.85);
        bg.fillCircle(10 + (i % 18) * 20 + (Math.floor(i / 18) % 2) * 10, 48 + Math.floor(i / 18) * 9, 5);
      }
      // Pitch
      for (let i = 0; i < 10; i++) {
        bg.fillStyle(i % 2 === 0 ? 0x2fcf6f : 0x29bf65, 1);
        bg.fillRect(0, 72 + i * 47, W, 47);
      }
      bg.lineStyle(4, 0xffffff, 0.7);
      bg.lineBetween(0, GB, W, GB);
      bg.strokeRect(18, GB, W - 36, 160);
      bg.strokeRect(96, GB, W - 192, 56);
      bg.fillStyle(0xffffff, 0.8);
      bg.fillCircle(BALL_X, BALL_Y + 16, 5);

      // Goal
      bg.fillStyle(0x231942, 0.28);
      bg.fillRect(GL, GT, GR - GL, GB - GT);
      this.net = this.add.graphics();
      this.net.lineStyle(1.5, 0xffffff, 0.4);
      for (let x = GL + 20; x < GR; x += 20) this.net.lineBetween(x, GT, x, GB);
      for (let y = GT + 20; y < GB; y += 20) this.net.lineBetween(GL, y, GR, y);
      const posts = this.add.graphics().setDepth(3);
      posts.fillStyle(0xffffff, 1);
      posts.fillRoundedRect(GL - 7, GT - 7, 7, GB - GT + 7, 3);
      posts.fillRoundedRect(GR, GT - 7, 7, GB - GT + 7, 3);
      posts.fillRoundedRect(GL - 7, GT - 7, GR - GL + 14, 7, 3);

      this.keeper = this.makeKeeper(this.cfg.keeperWidth);
      this.keeper.setPosition(W / 2, GB).setDepth(2);

      this.marker = this.add.graphics().setDepth(4).setVisible(false);
      this.marker.lineStyle(4, 0xffc531, 1);
      this.marker.strokeCircle(0, 0, 16);
      this.marker.fillStyle(0xffc531, 0.35);
      this.marker.fillCircle(0, 0, 16);

      this.ballShadow = this.add.graphics().setDepth(4);
      this.ballShadow.fillStyle(0x000000, 0.2);
      this.ballShadow.fillEllipse(0, 0, 40, 12);
      this.ballShadow.setPosition(BALL_X, BALL_Y + 20);
      this.ball = this.add
        .text(BALL_X, BALL_Y, "⚽", { fontFamily: FONT, fontSize: "44px", padding: { x: 4, y: 10 } })
        .setOrigin(0.5)
        .setDepth(5);

      const dot = this.make.graphics({ x: 0, y: 0 }, false);
      dot.fillStyle(0xffffff, 1);
      dot.fillCircle(6, 6, 6);
      dot.generateTexture("dot", 12, 12);
      dot.destroy();
      this.sparks = this.add.particles(0, 0, "dot", {
        speed: { min: 80, max: 220 },
        lifespan: 600,
        gravityY: 260,
        scale: { start: 0.9, end: 0 },
        tint: [0xffc531, 0xff5fa2, 0x35b8ff, 0xffffff, 0x7c3aed],
        emitting: false,
      });
      this.sparks.setDepth(6);

      // HUD
      this.scoreText = this.add
        .text(W - 14, 22, "", {
          fontFamily: FONT,
          fontSize: "24px",
          fontStyle: "bold",
          color: "#ffffff",
          stroke: "#231942",
          strokeThickness: 5,
          rtl: true,
          resolution: 2,
          padding: { x: 6, y: 4 },
        })
        .setOrigin(1, 0.5)
        .setDepth(10);
      const tray = this.add.graphics().setDepth(9);
      tray.fillStyle(0x231942, 0.4);
      tray.fillRoundedRect(W / 2 - 96, 492, 192, 38, 19);
      for (let i = 0; i < KICKS; i++) {
        const icon = this.add
          .text(W / 2 + (2 - i) * 34, 511, "⚽", { fontFamily: FONT, fontSize: "22px", padding: { x: 2, y: 6 } })
          .setOrigin(0.5)
          .setDepth(10);
        this.icons.push(icon);
      }
      this.msg = this.add
        .text(W / 2, 290, "", {
          fontFamily: FONT,
          fontSize: "44px",
          fontStyle: "bold",
          color: "#ffffff",
          stroke: "#231942",
          strokeThickness: 7,
          rtl: true,
          resolution: 2,
          padding: { x: 10, y: 10 },
        })
        .setOrigin(0.5)
        .setDepth(10)
        .setAlpha(0);
      this.hint = this.add
        .text(W / 2, 300, "הקישו על השער כדי לבעוט!", {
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
        .setDepth(10);
      this.tweens.add({ targets: this.hint, scale: 1.08, duration: 600, yoyo: true, repeat: -1 });

      this.refreshHud();
      this.input.on("pointerdown", (p: PhaserNS.Input.Pointer) => this.shoot(p.x, p.y));
    }

    private makeKeeper(width: number): Container {
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.2);
      g.fillEllipse(0, 0, 44, 10);
      g.fillStyle(0x231942, 1);
      g.fillRoundedRect(-13, -30, 10, 30, 4);
      g.fillRoundedRect(3, -30, 10, 30, 4);
      g.fillStyle(0xffc531, 1);
      g.fillRoundedRect(-width / 2, -66, width, 13, 6); // arms
      g.fillRoundedRect(-16, -68, 32, 42, 9); // shirt
      g.fillStyle(0x7c3aed, 1);
      g.fillRoundedRect(-16, -50, 32, 7, 2);
      g.fillStyle(0xffd9b0, 1);
      g.fillCircle(0, -80, 12);
      g.fillStyle(0x6b3f1d, 1);
      g.fillRoundedRect(-12, -93, 24, 9, 5);
      g.fillStyle(0x231942, 1);
      g.fillCircle(-4, -80, 1.8);
      g.fillCircle(4, -80, 1.8);
      const gloveStyle = { fontFamily: FONT, fontSize: "20px", padding: { x: 2, y: 6 } };
      const left = this.add.text(-width / 2 + 2, -62, "🧤", gloveStyle).setOrigin(0.5);
      const right = this.add.text(width / 2 - 2, -62, "🧤", gloveStyle).setOrigin(0.5).setFlipX(true);
      return this.add.container(0, 0, [g, left, right]);
    }

    private refreshHud() {
      this.scoreText.setText(`גולים: ${this.goals}`);
      this.icons.forEach((icon, i) => icon.setAlpha(i < KICKS - this.kicksDone ? 1 : 0.22));
    }

    private showMsg(text: string, color: string) {
      this.tweens.killTweensOf(this.msg);
      this.msg.setText(text).setColor(color).setAlpha(1).setScale(0.4);
      this.tweens.add({ targets: this.msg, scale: 1, duration: 260, ease: "Back.easeOut" });
      this.tweens.add({ targets: this.msg, alpha: 0, delay: 750, duration: 250 });
    }

    private shoot(px: number, py: number) {
      if (this.state !== "aim") return;
      // Only the upper part of the field shoots; taps lower down are ignored.
      if (py > 320) return;
      const tx = Phaser.Math.Clamp(px, GL + 16, GR - 16);
      const ty = Phaser.Math.Clamp(py, GT + 16, GB - 16);
      this.state = "fly";
      propsRef.current.sound("tap");
      if (this.hint) {
        this.tweens.killTweensOf(this.hint);
        this.hint.destroy();
        this.hint = null;
      }
      this.marker.setPosition(tx, ty).setVisible(true).setAlpha(1);
      this.ballShadow.setVisible(false);
      this.tweens.add({
        targets: this.ball,
        x: tx,
        y: ty,
        scale: 0.55,
        angle: 360,
        duration: 420,
        ease: "Quad.easeOut",
        onComplete: () => this.arrive(tx, ty),
      });
    }

    private arrive(tx: number, ty: number) {
      this.state = "wait";
      this.marker.setVisible(false);
      this.kicksDone++;
      const saved = Math.abs(tx - this.keeper.x) <= this.cfg.keeperWidth / 2 + 6;
      if (saved) {
        propsRef.current.sound("bad");
        this.showMsg("כמעט! 🧤", "#ffffff");
        this.tweens.add({ targets: this.keeper, y: GB - Math.max(0, GB - 62 - ty) * 0.6, duration: 120, yoyo: true });
        this.tweens.add({
          targets: this.ball,
          x: tx + (tx < this.keeper.x ? -30 : 30),
          y: GB + 50,
          scale: 0.75,
          alpha: 0,
          duration: 480,
          ease: "Quad.easeOut",
        });
      } else {
        this.goals++;
        propsRef.current.sound("good");
        this.showMsg("גווול!", "#ffc531");
        this.sparks.explode(22, tx, ty);
        this.tweens.add({ targets: this.net, y: -5, duration: 90, yoyo: true, repeat: 1 });
        this.tweens.add({ targets: this.ball, y: ty + 10, scale: 0.5, duration: 260, ease: "Bounce.easeOut" });
        this.tweens.add({ targets: this.ball, alpha: 0, delay: 600, duration: 200 });
      }
      this.refreshHud();
      this.tweens.add({ targets: this.scoreText, scale: 1.2, duration: 100, yoyo: true });
      this.time.delayedCall(1050, () => this.nextKick());
    }

    private nextKick() {
      if (this.kicksDone >= KICKS) {
        this.state = "done";
        this.time.delayedCall(250, () => {
          if (this.reported) return;
          this.reported = true;
          propsRef.current.onFinish({ score: Math.min(this.goals, KICKS), maxScore: KICKS });
        });
        return;
      }
      this.tweens.killTweensOf(this.ball);
      this.ball.setPosition(BALL_X, BALL_Y).setScale(0.6).setAngle(0).setAlpha(0);
      this.ballShadow.setVisible(true);
      this.tweens.add({ targets: this.ball, alpha: 1, scale: 1, duration: 180, ease: "Back.easeOut" });
      propsRef.current.sound("pop");
      this.state = "aim";
    }

    update(_time: number, delta: number) {
      if (this.state !== "aim" && this.state !== "fly") return;
      const dt = Math.min(delta, 50) / 1000;
      const half = this.cfg.keeperWidth / 2;
      let x = this.keeper.x + this.keeperDir * this.cfg.keeperSpeed * dt;
      if (x > GR - half) {
        x = GR - half;
        this.keeperDir = -1;
      } else if (x < GL + half) {
        x = GL + half;
        this.keeperDir = 1;
      }
      this.keeper.x = x;
    }
  }

  return PenaltyScene;
}

export default function PenaltyGame(props: GameProps) {
  const propsRef = useRef<GameProps>(props);
  useEffect(() => {
    propsRef.current = props;
  });
  return <PhaserStage backgroundColor="#2fcf6f" build={(Phaser) => buildScene(Phaser, propsRef)} />;
}
