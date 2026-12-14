"use client";
import { TenBus } from "./TenBus";
import type { Position } from "@/lib/learning/puzzle-engine";

// Drawn boards for the games whose state maps cleanly onto a picture. Every picture is
// decorative for screen readers (the text board and move buttons stay the accessible path);
// clickable cells only trigger moves the engine already offers.
type Turn = { label: string };
type Props = { slug: string; state: Position; turns: Turn[]; onPlay: (label: string) => void };

const INK = "#1f2a44";
export const ART_SLUGS = new Set([
  "ten-bus", "hanoi", "water-jugs", "lights-out", "sliding-tiles", "queens", "knight-path", "maze",
  "robot-program", "path-sum", "binary-lock", "balance-scale", "parity-nim",
]);
const RING = ["#e85d4a", "#f2a541", "#3aa17e", "#3a7bd5", "#8a5cc7"];
const bit = (n: number, i: number) => (n >> i) & 1;

function Cell({
  x, y, size, fill, label, turns, onPlay, children,
}: {
  x: number; y: number; size: number; fill: string; label?: string; turns: Turn[];
  onPlay: (l: string) => void; children?: React.ReactNode;
}) {
  const playable = label !== undefined && turns.some((t) => t.label === label);
  return (
    <g
      className={playable ? "art-hit" : undefined}
      onClick={playable ? () => onPlay(label!) : undefined}
    >
      <rect x={x} y={y} width={size} height={size} rx={size * 0.12} fill={fill} stroke={INK} strokeOpacity={0.25} />
      {children}
    </g>
  );
}

function Grid({
  n, cell, turns, onPlay,
}: {
  n: number;
  cell: (i: number, x: number, y: number, s: number) => { fill: string; label?: string; body?: React.ReactNode };
  turns: Turn[];
  onPlay: (l: string) => void;
}) {
  const s = 64, g = 6, w = n * s + (n + 1) * g;
  return (
    <svg viewBox={`0 0 ${w} ${w}`} className="art-svg art-square">
      {Array.from({ length: n * n }, (_, i) => {
        const x = g + (i % n) * (s + g), y = g + Math.floor(i / n) * (s + g);
        const c = cell(i, x, y, s);
        return (
          <Cell key={i} x={x} y={y} size={s} fill={c.fill} label={c.label} turns={turns} onPlay={onPlay}>
            {c.body}
          </Cell>
        );
      })}
    </svg>
  );
}

const text = (x: number, y: number, t: string | number, size = 26, fill = INK) => (
  <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={700} fill={fill}>
    {t}
  </text>
);

export function PuzzleArt({ slug, state: s, turns, onPlay }: Props) {
  const [a, b] = s;
  switch (slug) {
    case "ten-bus": return <TenBus index={a} choice={b} />;
    case "hanoi": {
      const W = 600, H = 230;
      return (
        <svg viewBox={`0 0 ${W} ${H}`} className="art-svg">
          <rect x={10} y={200} width={W - 20} height={16} rx={8} fill="#b98b5e" />
          {[0, 1, 2].map((p) => {
            const cx = 110 + p * 190;
            const rings = s.map((pole, i) => ({ pole, i })).filter((r) => r.pole === p).reverse();
            return (
              <g key={p}>
                <rect x={cx - 6} y={60} width={12} height={142} rx={6} fill="#8a6542" />
                {text(cx, 36, "עמוד " + (p + 1), 20)}
                {rings.map((r, k) => {
                  const w = 60 + r.i * 36;
                  return <rect key={r.i} x={cx - w / 2} y={176 - k * 28} width={w} height={24} rx={12} fill={RING[r.i]} />;
                })}
              </g>
            );
          })}
        </svg>
      );
    }
    case "water-jugs": {
      const jug = (x: number, cap: number, v: number, name: string) => {
        const h = cap * 34, top = 200 - h;
        return (
          <g>
            <rect x={x} y={top} width={110} height={h} rx={14} fill="#eef6ff" stroke={INK} strokeWidth={3} />
            <rect x={x + 3} y={200 - v * 34} width={104} height={Math.max(0, v * 34 - 3)} rx={10} fill="#4aa3df" opacity={0.85} />
            {Array.from({ length: cap - 1 }, (_, i) => (
              <line key={i} x1={x} x2={x + 18} y1={200 - (i + 1) * 34} y2={200 - (i + 1) * 34} stroke={INK} strokeOpacity={0.4} />
            ))}
            {text(x + 55, 222, name + " · " + v + "/" + cap, 18)}
          </g>
        );
      };
      return (
        <svg viewBox="0 0 400 236" className="art-svg">
          {jug(60, 3, a, "קטן")}
          {jug(230, 5, b, "גדול")}
        </svg>
      );
    }
    case "lights-out":
      return (
        <svg viewBox="0 0 420 110" className="art-svg">
          {Array.from({ length: 5 }, (_, i) => {
            const on = bit(a, i), label = "נורה " + (i + 1);
            return (
              <g key={i} className="art-hit" onClick={() => onPlay(label)}>
                <rect x={6 + i * 80} y={4} width={88} height={106} fill="transparent" />
                <circle cx={50 + i * 80} cy={50} r={32} fill={on ? "#ffd84d" : "#3b4357"} stroke={on ? "#f2a541" : "#1b2133"} strokeWidth={4} />
                {on ? <circle cx={50 + i * 80} cy={50} r={44} fill="#ffd84d" opacity={0.25} /> : null}
                {text(50 + i * 80, 100, i + 1, 16)}
              </g>
            );
          })}
        </svg>
      );
    case "sliding-tiles": {
      const s2 = 90, g = 8;
      return (
        <svg viewBox={`0 0 ${3 * s2 + 4 * g} ${2 * s2 + 3 * g}`} className="art-svg art-narrow">
          {s.map((v, i) => {
            const x = g + (i % 3) * (s2 + g), y = g + Math.floor(i / 3) * (s2 + g);
            if (v === 0) return <rect key="z" x={x} y={y} width={s2} height={s2} rx={12} fill="#e9e4d4" />;
            return (
              <Cell key={v} x={x} y={y} size={s2} fill="#f6c667" label={"הזזת " + v} turns={turns} onPlay={onPlay}>
                {text(x + s2 / 2, y + s2 / 2, v, 40)}
              </Cell>
            );
          })}
        </svg>
      );
    }
    case "queens":
      return (
        <Grid n={4} turns={turns} onPlay={onPlay} cell={(i, x, y, z) => {
          const r = Math.floor(i / 4), c = i % 4, dark = (r + c) % 2 === 1;
          const queen = s[r] === c;
          return {
            fill: dark ? "#b7c7e6" : "#f4f1e8",
            label: r === s.length ? "טור " + (c + 1) : undefined,
            body: queen ? text(x + z / 2, y + z / 2, "♛", 40, "#7a3fb0") : null,
          };
        }} />
      );
    case "knight-path": {
      const at = s.at(-1);
      return (
        <Grid n={4} turns={turns} onPlay={onPlay} cell={(i, x, y, z) => {
          const r = Math.floor(i / 4), c = i % 4, step = s.indexOf(i);
          return {
            fill: i === at ? "#ffe08a" : step >= 0 ? "#cfe8d6" : (r + c) % 2 ? "#b7c7e6" : "#f4f1e8",
            label: "למשבצת " + [r + 1, c + 1],
            body: i === at ? text(x + z / 2, y + z / 2, "♞", 40) : step >= 0 ? text(x + z / 2, y + z / 2, step + 1, 22, "#2d6a4f") : null,
          };
        }} />
      );
    }
    case "maze":
    case "robot-program": {
      const walls = slug === "maze" ? [1, 5, 7, 9] : [4, 6];
      const arrow = ["↑", "→", "↓", "←"][b ?? 0];
      return (
        <Grid n={4} turns={turns} onPlay={onPlay} cell={(i, x, y, z) => ({
          fill: walls.includes(i) ? "#5b4636" : i === 15 ? "#cfe8d6" : "#f4f1e8",
          body:
            i === a
              ? text(x + z / 2, y + z / 2, slug === "maze" ? "🐢" : arrow, slug === "maze" ? 34 : 40, "#1764d6")
              : i === 15
                ? text(x + z / 2, y + z / 2, "🏁", 30)
                : null,
        })} />
      );
    }
    case "path-sum": {
      const cells = [1, 3, 2, 4, 2, 1, 5, 4, 3];
      return (
        <Grid n={3} turns={turns} onPlay={onPlay} cell={(i, x, y, z) => ({
          fill: i === a ? "#ffe08a" : "#f4f1e8",
          body: text(x + z / 2, y + z / 2, cells[i], 30, i === a ? "#7a4b00" : INK),
        })} />
      );
    }
    case "binary-lock":
      return (
        <svg viewBox="0 0 420 130" className="art-svg">
          {[8, 4, 2, 1].map((w, k) => {
            const i = 3 - k, on = bit(a, i), x = 30 + k * 95;
            return (
              <g key={w} className="art-hit" onClick={() => onPlay("החלפת מצב " + w)}>
                <rect x={x - 6} y={12} width={82} height={92} fill="transparent" />
                <rect x={x} y={20} width={70} height={36} rx={18} fill={on ? "#3aa17e" : "#c9ced8"} />
                <circle cx={on ? x + 52 : x + 18} cy={38} r={14} fill="white" />
                {text(x + 35, 86, w, 26)}
              </g>
            );
          })}
          {text(210, 118, "סכום: " + [1, 2, 4, 8].reduce((v, w, i) => v + bit(a, i) * w, 0), 18)}
        </svg>
      );
    case "balance-scale": {
      const w = [1, 3, 9];
      const right = w.filter((_, i) => s[i] === -1), left = w.filter((_, i) => s[i] === 1);
      const tilt = Math.max(-12, Math.min(12, (8 + right.reduce((x, y) => x + y, 0) - left.reduce((x, y) => x + y, 0)) * 1.5));
      // Beam pivots at (220,44); each pan hangs from the beam point above its centre.
      const drop = (cx: number) => (cx - 220) * Math.sin((tilt * Math.PI) / 180);
      const pan = (cx: number, items: (number | string)[]) => {
        const dy = drop(cx);
        return (
          <g transform={`translate(0 ${dy})`}>
            <line x1={cx} y1={44} x2={cx - 60} y2={128} stroke={INK} strokeWidth={2} />
            <line x1={cx} y1={44} x2={cx + 60} y2={128} stroke={INK} strokeWidth={2} />
            <path d={`M${cx - 70} 128 Q${cx} 166 ${cx + 70} 128 Z`} fill="#d9b26f" />
            {items.map((v, k) => (
              <g key={k}>
                <rect x={cx - 15 * items.length + k * 30 + 1} y={98} width={28} height={30} rx={6} fill={v === "?" ? "#e85d4a" : "#4a5568"} />
                {text(cx - 15 * items.length + k * 30 + 15, 113, v, 14, "white")}
              </g>
            ))}
          </g>
        );
      };
      return (
        <svg viewBox="0 0 440 240" className="art-svg">
          <rect x={214} y={40} width={12} height={180} fill="#8a6542" />
          <rect x={160} y={216} width={120} height={14} rx={7} fill="#8a6542" />
          {pan(110, left)}
          {pan(330, ["?", ...right])}
          <g transform={`rotate(${tilt} 220 44)`}>
            <rect x={70} y={40} width={300} height={8} rx={4} fill={INK} />
          </g>
          <circle cx={220} cy={44} r={7} fill="#f2a541" />
          {text(60, 226, "שמאל", 16)}
          {text(380, 226, "ימין", 16)}
          {w.filter((_, i) => s[i] === 0).map((v, k) => (
            <g key={v}>
              <rect x={170 + k * 40} y={2} width={34} height={26} rx={5} fill="#a0aec0" />
              {text(187 + k * 40, 15, v, 14, "white")}
            </g>
          ))}
        </svg>
      );
    }
    case "parity-nim":
      return (
        <svg viewBox="0 0 420 120" className="art-svg">
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i} opacity={i < a ? 1 : 0.15}>
              <rect x={30 + i * 54} y={20} width={10} height={70} rx={4} fill="#d9b26f" />
              <circle cx={35 + i * 54} cy={20} r={10} fill="#e85d4a" />
            </g>
          ))}
          {text(210, 108, "נותרו " + a, 16)}
        </svg>
      );
    default:
      return null;
  }
}
