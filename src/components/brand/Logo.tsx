import { useId } from "react";

/**
 * ESHKOL A1 brand mark — an original glossy "3D" grape cluster (eshkol =
 * cluster) whose grapes are the colours of the eight worlds.
 */
const GRAPES: { cx: number; cy: number; c: [string, string] }[] = [
  { cx: 30, cy: 38, c: ["#ffb3d5", "#f43f8e"] },
  { cx: 50, cy: 36, c: ["#c9a8ff", "#7c3aed"] },
  { cx: 70, cy: 38, c: ["#8fdcff", "#1a9af0"] },
  { cx: 40, cy: 54, c: ["#ffe08a", "#ffab1a"] },
  { cx: 60, cy: 54, c: ["#ffb38a", "#ff6a2b"] },
  { cx: 50, cy: 70, c: ["#9af0b8", "#1fb85a"] },
  { cx: 30, cy: 60, c: ["#c9a8ff", "#6525d3"] },
  { cx: 70, cy: 60, c: ["#ffb3d5", "#e11d74"] },
  { cx: 50, cy: 86, c: ["#8fdcff", "#3a6df0"] },
];

export function GrapeMark({ size = 64, className, animated = false }: { size?: number; className?: string; animated?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} role="img" aria-label="אשכול">
      <defs>
        {GRAPES.map((g, i) => (
          <radialGradient key={i} id={`${id}g${i}`} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="22%" stopColor={g.c[0]} />
            <stop offset="100%" stopColor={g.c[1]} />
          </radialGradient>
        ))}
        <linearGradient id={`${id}leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a8f08c" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="96" rx="22" ry="3" fill="#231942" opacity="0.15" />
      <path d="M50 26 C50 16 54 10 62 7" stroke="#7a4a22" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M53 20 C62 8 82 8 88 20 C80 30 62 30 53 20 Z" fill={`url(#${id}leaf)`} stroke="#0e7a39" strokeWidth="1.5" />
      <path d="M57 20 C66 16 76 16 84 20" stroke="#0e7a39" strokeWidth="1.2" fill="none" opacity="0.6" />
      {GRAPES.map((g, i) => (
        <g key={i} className={animated ? "animate-grape" : undefined} style={animated ? { animationDelay: `${i * 90}ms`, transformOrigin: `${g.cx}px ${g.cy}px` } : undefined}>
          <circle cx={g.cx} cy={g.cy} r="11.5" fill={`url(#${id}g${i})`} stroke={g.c[1]} strokeWidth="1" />
          <ellipse cx={g.cx - 4} cy={g.cy - 5} rx="3.2" ry="2" fill="#fff" opacity="0.75" transform={`rotate(-30 ${g.cx - 4} ${g.cy - 5})`} />
        </g>
      ))}
      {/* friendly face on the middle grape */}
      <circle cx="46" cy="53" r="1.6" fill="#231942" />
      <circle cx="54" cy="53" r="1.6" fill="#231942" />
      <path d="M46 57 Q50 61 54 57" stroke="#231942" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ nameHe, size = "md", stacked = false, onDark = false }: { nameHe: string; size?: "sm" | "md" | "lg"; stacked?: boolean; onDark?: boolean }) {
  const [main, sub] = splitName(nameHe);
  const px = size === "lg" ? 92 : size === "md" ? 52 : 38;
  const text = size === "lg" ? "text-5xl" : size === "md" ? "text-2xl" : "text-xl";
  return (
    <span className={`inline-flex items-center ${stacked ? "flex-col gap-1" : "gap-2"}`}>
      <GrapeMark size={px} />
      <span className={`font-display font-bold leading-none ${text} flex items-center gap-2`}>
        <span className={onDark ? "text-white drop-shadow" : "text-gradient"}>{main}</span>
        {sub && (
          <span className="rounded-xl bg-sun px-2 py-0.5 text-[0.62em] text-ink shadow-[0_3px_0_#c97a00]">{sub}</span>
        )}
      </span>
    </span>
  );
}

/** "אשכול – א׳1" → ["אשכול", "א׳1"] */
export function splitName(name: string): [string, string | null] {
  const parts = name.split(/\s*[–—-]\s*/);
  return parts.length >= 2 ? [parts[0], parts.slice(1).join(" ")] : [name, null];
}
