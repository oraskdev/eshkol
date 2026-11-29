import { useId } from "react";
import { EYE_COLORS, HAIR_COLORS, HAIR_STYLES, SKIN_TONES, type AvatarConfig } from "@/lib/avatar/config";

export type Uniform = { shirtColor: string; shirtLine1: string; shirtLine2: string };

/** White outline grape-cluster emblem printed on the uniform shirt. */
export function ShirtEmblem({ x, y, scale = 1, line1, line2 }: { x: number; y: number; scale?: number; line1: string; line2: string }) {
  const grapes = [[-4, 0], [0, 0], [4, 0], [-2, 3.6], [2, 3.6], [0, 7.2]];
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" stroke="#fff" strokeWidth="0.7">
      <text x="0" y="-9.5" textAnchor="middle" fontSize="3.6" fill="#fff" stroke="none" fontWeight="700" style={{ fontFamily: "var(--font-sans)" }}>
        {line1}
      </text>
      <text x="0" y="-5.6" textAnchor="middle" fontSize="3.6" fill="#fff" stroke="none" fontWeight="700" style={{ fontFamily: "var(--font-sans)" }}>
        {line2}
      </text>
      <path d="M0 -2.4 C0 -3.6 1 -4.2 2 -4.4" strokeLinecap="round" />
      <path d="M0.6 -3 C2.2 -4.8 4.8 -4.2 5.2 -2.6 C3.6 -1.8 1.6 -2 0.6 -3 Z" fill="#fff" stroke="none" />
      {grapes.map(([gx, gy], i) => (
        <circle key={i} cx={gx} cy={gy} r="1.9" />
      ))}
    </g>
  );
}

function Hair({ style, color, part }: { style: string; color: string; part: "back" | "front" }) {
  if (part === "back") {
    if (style === "long") return <path d="M26 52 C22 20 98 20 94 52 L98 104 C84 110 36 110 22 104 Z" fill={color} />;
    if (style === "bob") return <path d="M27 50 C24 20 96 20 93 50 L95 78 C84 84 36 84 25 78 Z" fill={color} />;
    if (style === "ponytail") return <path d="M90 34 C112 30 114 62 104 84 C100 66 96 54 88 46 Z" fill={color} />;
    if (style === "buns")
      return (
        <>
          <circle cx="31" cy="24" r="11" fill={color} />
          <circle cx="89" cy="24" r="11" fill={color} />
        </>
      );
    return null;
  }
  switch (style) {
    case "spiky":
      return <path d="M28 48 L30 26 L38 34 L42 16 L52 30 L60 12 L68 30 L78 16 L82 34 L90 26 L92 48 C82 36 38 36 28 48 Z" fill={color} />;
    case "curly":
      return (
        <g fill={color}>
          {[[32, 36], [42, 26], [54, 21], [66, 21], [78, 26], [88, 36], [30, 48], [90, 48], [48, 32], [72, 32], [60, 28]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="9.5" />
          ))}
        </g>
      );
    case "long":
    case "bob":
      return <path d="M27 52 C24 22 96 22 93 52 C84 38 70 32 56 32 C44 32 34 40 27 52 Z" fill={color} />;
    case "ponytail":
    case "buns":
      return <path d="M27 50 C24 20 96 20 93 50 C86 36 74 30 60 30 C46 30 34 36 27 50 Z" fill={color} />;
    default: // short fade, like the class hero
      return <path d="M27 50 C24 18 96 18 93 50 C90 40 84 34 76 32 C66 36 44 36 34 34 C30 38 28 44 27 50 Z" fill={color} />;
  }
}

/**
 * The class cartoon avatar. Chest-up child wearing the school uniform shirt.
 * Pure SVG — renders on the server, scales to any size, no image requests.
 */
export function ChildAvatar({ config, uniform, size = 96, className, ring }: { config: AvatarConfig; uniform: Uniform; size?: number; className?: string; ring?: string }) {
  const id = useId().replace(/:/g, "");
  const skin = SKIN_TONES[config.skin] ?? SKIN_TONES[0];
  const hair = HAIR_COLORS[config.hairColor] ?? HAIR_COLORS[0];
  const eye = EYE_COLORS[config.eyes] ?? EYE_COLORS[0];
  const style = HAIR_STYLES[config.hair]?.key ?? "short";
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} role="img" aria-label="דמות">
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx="60" cy="60" r="58" />
        </clipPath>
        <radialGradient id={`${id}bg`} cx="50%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#fff" />
          <stop offset="100%" stopColor={ring ?? "#d6c2ff"} />
        </radialGradient>
        <radialGradient id={`${id}sk`} cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor={skin} />
          <stop offset="100%" stopColor={skin} stopOpacity="0.86" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="58" fill={`url(#${id}bg)`} />
      <g clipPath={`url(#${id}c)`}>
        <Hair style={style} color={hair} part="back" />
        {/* shirt */}
        <path d="M14 122 C14 96 34 86 48 84 L72 84 C86 86 106 96 106 122 Z" fill={uniform.shirtColor} />
        <path d="M48 84 C52 92 68 92 72 84" fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="2.5" />
        <path d="M22 110 C24 98 34 92 44 89" stroke="#fff" strokeOpacity="0.12" strokeWidth="4" fill="none" strokeLinecap="round" />
        <ShirtEmblem x={78} y={106} scale={0.9} line1={uniform.shirtLine1} line2={uniform.shirtLine2} />
        {/* neck + head */}
        <path d="M51 74 L51 86 C55 91 65 91 69 86 L69 74 Z" fill={skin} />
        <path d="M51 80 C56 84 64 84 69 80 L69 76 L51 76 Z" fill="#000" opacity="0.12" />
        <ellipse cx="27.5" cy="56" rx="5" ry="6.5" fill={skin} />
        <ellipse cx="92.5" cy="56" rx="5" ry="6.5" fill={skin} />
        <ellipse cx="60" cy="52" rx="33" ry="31" fill={skin} />
        <ellipse cx="60" cy="52" rx="33" ry="31" fill={`url(#${id}sk)`} />
        <Hair style={style} color={hair} part="front" />
        {/* face */}
        <ellipse cx="41" cy="64" rx="6" ry="3.6" fill="#ff7a8a" opacity="0.35" />
        <ellipse cx="79" cy="64" rx="6" ry="3.6" fill="#ff7a8a" opacity="0.35" />
        <path d="M39 44 Q46 40 52 44" stroke={hair} strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d="M68 44 Q74 40 81 44" stroke={hair} strokeWidth="2.6" fill="none" strokeLinecap="round" />
        {[46, 74].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy="54" rx="6.4" ry="7.2" fill="#fff" />
            <circle cx={cx + 0.6} cy="55" r="4.4" fill={eye} />
            <circle cx={cx + 0.6} cy="55" r="2.1" fill="#150c08" />
            <circle cx={cx + 2.2} cy="53" r="1.5" fill="#fff" />
          </g>
        ))}
        <path d="M58 61 Q60 63.5 62 61" stroke="#000" strokeOpacity="0.25" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M49 68 Q60 79 71 68 Q60 72 49 68 Z" fill="#8a2c3a" />
        <path d="M52 69.4 Q60 71.6 68 69.4 L67 71.5 Q60 73.5 53 71.5 Z" fill="#fff" />
        {config.glasses && (
          <g fill="none" stroke="#231942" strokeWidth="2.2">
            <circle cx="46" cy="54" r="9.5" fill="#fff" fillOpacity="0.12" />
            <circle cx="74" cy="54" r="9.5" fill="#fff" fillOpacity="0.12" />
            <path d="M55.5 54 L64.5 54 M36.5 52 L28 49 M83.5 52 L92 49" />
          </g>
        )}
      </g>
      <circle cx="60" cy="60" r="57" fill="none" stroke="#fff" strokeWidth="3" />
    </svg>
  );
}
