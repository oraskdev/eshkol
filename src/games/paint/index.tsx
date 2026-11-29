"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { GameProps } from "@/lib/games/types";

const COLOURS = [
  { hex: "#ef4444", name: "אדום" },
  { hex: "#ff8a3d", name: "כתום" },
  { hex: "#ffc531", name: "צהוב" },
  { hex: "#2fcf6f", name: "ירוק" },
  { hex: "#35b8ff", name: "תכלת" },
  { hex: "#2563eb", name: "כחול" },
  { hex: "#7c3aed", name: "סגול" },
  { hex: "#ff5fa2", name: "ורוד" },
  { hex: "#8b5a2b", name: "חום" },
  { hex: "#231942", name: "שחור" },
];

/** Brush widths as a fraction of the canvas width. */
const BRUSHES = [
  { key: "s", ratio: 0.014, dot: 8, name: "מכחול דק" },
  { key: "m", ratio: 0.034, dot: 16, name: "מכחול בינוני" },
  { key: "l", ratio: 0.075, dot: 28, name: "מכחול עבה" },
];

type TemplateId = "grapes" | "rocket" | "fish" | "blank";

const TEMPLATES: { id: TemplateId; emoji: string; name: string }[] = [
  { id: "grapes", emoji: "🍇", name: "אשכול" },
  { id: "rocket", emoji: "🚀", name: "חללית" },
  { id: "fish", emoji: "🐠", name: "דג" },
  { id: "blank", emoji: "📄", name: "דף ריק" },
];

const MAX_PIXELS = 720;
const MAX_UNDO = 12;

/** Draws the black line-art in a 100×100 coordinate space scaled to `size`. */
function drawTemplate(ctx: CanvasRenderingContext2D, size: number, id: TemplateId) {
  ctx.save();
  ctx.scale(size / 100, size / 100);
  ctx.strokeStyle = "#231942";
  ctx.fillStyle = "#231942";
  ctx.lineWidth = 1.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const circle = (x: number, y: number, r: number) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  };

  if (id === "grapes") {
    // stem
    ctx.beginPath();
    ctx.moveTo(50, 30);
    ctx.quadraticCurveTo(48, 18, 40, 9);
    ctx.stroke();
    // leaf
    ctx.beginPath();
    ctx.moveTo(51, 24);
    ctx.quadraticCurveTo(60, 3, 87, 9);
    ctx.quadraticCurveTo(80, 30, 51, 24);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(51, 24);
    ctx.quadraticCurveTo(68, 18, 80, 12);
    ctx.stroke();
    // grapes: 4, 3, 2, 1
    const r = 8.6;
    const rows = [
      { y: 39, xs: [23, 41, 59, 77] },
      { y: 54.5, xs: [32, 50, 68] },
      { y: 70, xs: [41, 59] },
      { y: 85.5, xs: [50] },
    ];
    for (const row of rows) for (const x of row.xs) circle(x, row.y, r);
  } else if (id === "rocket") {
    // body
    ctx.beginPath();
    ctx.moveTo(50, 5);
    ctx.bezierCurveTo(66, 18, 70, 42, 67, 68);
    ctx.lineTo(33, 68);
    ctx.bezierCurveTo(30, 42, 34, 18, 50, 5);
    ctx.closePath();
    ctx.stroke();
    // nose line
    ctx.beginPath();
    ctx.moveTo(37.5, 24);
    ctx.quadraticCurveTo(50, 28, 62.5, 24);
    ctx.stroke();
    // window
    circle(50, 42, 8);
    circle(50, 42, 5);
    // fins
    ctx.beginPath();
    ctx.moveTo(32.5, 50);
    ctx.lineTo(15, 78);
    ctx.lineTo(33, 68);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(67.5, 50);
    ctx.lineTo(85, 78);
    ctx.lineTo(67, 68);
    ctx.stroke();
    // nozzle
    ctx.strokeRect(41, 68, 18, 5);
    // flame
    ctx.beginPath();
    ctx.moveTo(42, 73);
    ctx.bezierCurveTo(38, 84, 46, 88, 50, 97);
    ctx.bezierCurveTo(54, 88, 62, 84, 58, 73);
    ctx.stroke();
    // stars
    const star = (cx: number, cy: number, s: number) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const radius = i % 2 === 0 ? s : s * 0.45;
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const px = cx + Math.cos(angle) * radius;
        const py = cy + Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    };
    star(14, 18, 6);
    star(86, 30, 5);
    star(88, 90, 4);
    star(12, 52, 4);
  } else if (id === "fish") {
    // body
    ctx.beginPath();
    ctx.ellipse(44, 52, 30, 21, 0, 0, Math.PI * 2);
    ctx.stroke();
    // tail
    ctx.beginPath();
    ctx.moveTo(73, 49);
    ctx.lineTo(93, 32);
    ctx.quadraticCurveTo(86, 52, 93, 72);
    ctx.lineTo(73, 55);
    ctx.stroke();
    // top fin
    ctx.beginPath();
    ctx.moveTo(32, 33);
    ctx.quadraticCurveTo(46, 12, 60, 34.5);
    ctx.stroke();
    // bottom fin
    ctx.beginPath();
    ctx.moveTo(40, 72.5);
    ctx.quadraticCurveTo(48, 86, 56, 71);
    ctx.stroke();
    // stripes
    ctx.beginPath();
    ctx.moveTo(42, 31.5);
    ctx.quadraticCurveTo(50, 52, 42, 72.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(57, 33.5);
    ctx.quadraticCurveTo(64, 52, 57, 70.5);
    ctx.stroke();
    // eye + smile
    circle(27, 46, 4);
    ctx.beginPath();
    ctx.arc(28, 46, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(22, 56, 5, 0.2, 1.5);
    ctx.stroke();
    // bubbles
    circle(11, 30, 3.5);
    circle(17, 19, 2.5);
    circle(9, 12, 1.8);
    // sea floor
    ctx.beginPath();
    ctx.moveTo(2, 93);
    ctx.quadraticCurveTo(14, 86, 26, 93);
    ctx.quadraticCurveTo(38, 99, 50, 93);
    ctx.quadraticCurveTo(62, 86, 74, 93);
    ctx.quadraticCurveTo(86, 99, 98, 93);
    ctx.stroke();
  }
  ctx.restore();
}

export default function PaintGame({ onFinish, sound }: GameProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const paintRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLCanvasElement | null>(null);
  const undoStack = useRef<ImageData[]>([]);
  const stroke = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const finished = useRef(false);

  const [colour, setColour] = useState(COLOURS[6].hex);
  const [brush, setBrush] = useState(1);
  const [eraser, setEraser] = useState(false);
  const [template, setTemplate] = useState<TemplateId>("grapes");
  const [undoCount, setUndoCount] = useState(0);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [done, setDone] = useState(false);

  // Size both canvases once, in device pixels (capped to keep undo memory small).
  useEffect(() => {
    const wrap = wrapRef.current;
    const paint = paintRef.current;
    const overlay = overlayRef.current;
    if (!wrap || !paint || !overlay) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cssSize = wrap.clientWidth || 320;
    const size = Math.max(240, Math.min(MAX_PIXELS, Math.round(cssSize * dpr)));
    if (paint.width !== size) {
      paint.width = size;
      paint.height = size;
    }
    if (overlay.width !== size) {
      overlay.width = size;
      overlay.height = size;
    }
    const stack = undoStack.current;
    return () => {
      stack.length = 0;
      stroke.current = null;
    };
  }, []);

  // Redraw the outline whenever the template changes (declared after the sizing effect).
  useEffect(() => {
    const overlay = overlayRef.current;
    const ctx = overlay?.getContext("2d");
    if (!overlay || !ctx) return;
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    drawTemplate(ctx, overlay.width, template);
  }, [template]);

  const pushUndo = () => {
    const canvas = paintRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    try {
      undoStack.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
      if (undoStack.current.length > MAX_UNDO) undoStack.current.shift();
      setUndoCount(undoStack.current.length);
    } catch {
      // out of memory on a very small device: drawing still works, just without undo
      undoStack.current.length = 0;
      setUndoCount(0);
    }
  };

  const toCanvas = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / (rect.width || 1)) * canvas.width,
      y: ((e.clientY - rect.top) / (rect.height || 1)) * canvas.height,
    };
  };

  const prepare = (ctx: CanvasRenderingContext2D, canvasSize: number) => {
    const width = BRUSHES[brush].ratio * canvasSize * (eraser ? 1.6 : 1);
    ctx.globalCompositeOperation = eraser ? "destination-out" : "source-over";
    ctx.strokeStyle = colour;
    ctx.fillStyle = colour;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    return width;
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (done || stroke.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const canvas = e.currentTarget;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    e.preventDefault();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // capture is a nicety only
    }
    pushUndo();
    const p = toCanvas(e);
    const width = prepare(ctx, canvas.width);
    ctx.beginPath();
    ctx.arc(p.x, p.y, width / 2, 0, Math.PI * 2);
    ctx.fill();
    stroke.current = { pointerId: e.pointerId, x: p.x, y: p.y };
    if (!hasDrawn) setHasDrawn(true);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const current = stroke.current;
    if (!current || current.pointerId !== e.pointerId) return;
    const canvas = e.currentTarget;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const p = toCanvas(e);
    prepare(ctx, canvas.width);
    ctx.beginPath();
    ctx.moveTo(current.x, current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    current.x = p.x;
    current.y = p.y;
  };

  const endStroke = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (stroke.current && stroke.current.pointerId === e.pointerId) stroke.current = null;
  };

  const undo = () => {
    const canvas = paintRef.current;
    const ctx = canvas?.getContext("2d");
    const snapshot = undoStack.current.pop();
    if (!canvas || !ctx || !snapshot) return;
    sound("pop");
    ctx.putImageData(snapshot, 0, 0);
    setUndoCount(undoStack.current.length);
  };

  const clearAll = () => {
    const canvas = paintRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    sound("pop");
    pushUndo();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const save = () => {
    const paint = paintRef.current;
    const overlay = overlayRef.current;
    if (!paint || !overlay) return;
    const out = document.createElement("canvas");
    out.width = paint.width;
    out.height = paint.height;
    const ctx = out.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(paint, 0, 0);
    ctx.drawImage(overlay, 0, 0);
    const link = document.createElement("a");
    link.href = out.toDataURL("image/png");
    link.download = "eshkol-tziyur.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
    sound("good");
  };

  const finish = () => {
    if (finished.current || !hasDrawn) return;
    finished.current = true;
    setDone(true);
    sound("win");
    onFinish({ score: 1, maxScore: 1 });
  };

  const toolBase =
    "flex min-h-14 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl border-2 font-display text-sm font-semibold transition-transform duration-100 active:scale-95 outline-none focus-visible:ring-4 focus-visible:ring-sun disabled:cursor-not-allowed disabled:opacity-40";
  const toolOff = "border-grape-200 bg-white text-grape-700";
  const toolOn = "border-grape-500 bg-grape-100 text-grape-800 shadow-pop";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2.5 select-none">
      {/* templates */}
      <div className="grid grid-cols-4 gap-2">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={template === t.id}
            onClick={() => {
              sound("tap");
              setTemplate(t.id);
            }}
            className={`${toolBase} ${template === t.id ? toolOn : toolOff}`}
          >
            <span className="text-2xl leading-none">{t.emoji}</span>
            <span className="text-xs leading-none">{t.name}</span>
          </button>
        ))}
      </div>

      {/* drawing board */}
      <div
        ref={wrapRef}
        className="relative aspect-square w-full overflow-hidden rounded-3xl border-4 border-grape-300 bg-white shadow-pop"
      >
        <canvas
          ref={paintRef}
          aria-label="דף ציור"
          className="absolute inset-0 h-full w-full cursor-crosshair"
          style={{ touchAction: "none" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endStroke}
          onPointerCancel={endStroke}
          onLostPointerCapture={endStroke}
        />
        <canvas ref={overlayRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
      </div>

      {/* colours */}
      <div className="grid grid-cols-5 justify-items-center gap-2" dir="ltr">
        {COLOURS.map((c) => {
          const active = !eraser && colour === c.hex;
          return (
            <button
              key={c.hex}
              type="button"
              aria-label={c.name}
              aria-pressed={active}
              onClick={() => {
                sound("tap");
                setColour(c.hex);
                setEraser(false);
              }}
              className={`h-14 w-14 cursor-pointer rounded-full border-4 outline-none transition-transform duration-100 focus-visible:ring-4 focus-visible:ring-sun ${
                active ? "scale-110 border-white ring-4 ring-grape-500" : "border-white shadow-pop"
              }`}
              style={{ background: c.hex }}
            />
          );
        })}
      </div>

      {/* brushes + eraser */}
      <div className="grid grid-cols-4 gap-2">
        {BRUSHES.map((b, i) => (
          <button
            key={b.key}
            type="button"
            aria-label={b.name}
            aria-pressed={brush === i}
            onClick={() => {
              sound("tap");
              setBrush(i);
            }}
            className={`${toolBase} ${brush === i ? toolOn : toolOff}`}
          >
            <span
              className="block rounded-full"
              style={{ width: b.dot, height: b.dot, background: eraser ? "#b995ff" : colour }}
            />
          </button>
        ))}
        <button
          type="button"
          aria-pressed={eraser}
          onClick={() => {
            sound("tap");
            setEraser((v) => !v);
          }}
          className={`${toolBase} ${eraser ? toolOn : toolOff}`}
        >
          <span className="text-2xl leading-none">🧽</span>
          <span className="text-xs leading-none">מחק</span>
        </button>
      </div>

      {/* actions */}
      <div className="grid grid-cols-3 gap-2">
        <button type="button" onClick={undo} disabled={undoCount === 0 || done} className={`${toolBase} ${toolOff}`}>
          <span className="text-2xl leading-none">↩️</span>
          <span className="text-xs leading-none">בטל</span>
        </button>
        <button type="button" onClick={clearAll} disabled={!hasDrawn || done} className={`${toolBase} ${toolOff}`}>
          <span className="text-2xl leading-none">🗑️</span>
          <span className="text-xs leading-none">נקה הכול</span>
        </button>
        <button type="button" onClick={save} disabled={!hasDrawn} className={`${toolBase} ${toolOff}`}>
          <span className="text-2xl leading-none">💾</span>
          <span className="text-xs leading-none">שמור ציור</span>
        </button>
      </div>

      <button
        type="button"
        onClick={finish}
        disabled={!hasDrawn || done}
        className="btn3d btn-leaf min-h-16 w-full text-2xl"
      >
        סיימתי! 🎉
      </button>
      {!hasDrawn && (
        <p className="text-center font-display text-base font-semibold text-grape-600">ציירו משהו ואז לחצו סיימתי</p>
      )}
    </div>
  );
}
