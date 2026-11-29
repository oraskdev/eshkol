import { useId } from "react";

/** The teacher as a warm, magical classroom guide (pure SVG). */
export function TeacherAvatar({ size = 120, className, style = 0 }: { size?: number; className?: string; style?: number }) {
  const id = useId().replace(/:/g, "");
  const hair = ["#5a3018", "#2a1a12", "#b9722e", "#8a8f99"][style % 4];
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} role="img" aria-label="המורה">
      <defs>
        <clipPath id={`${id}c`}><circle cx="60" cy="60" r="58" /></clipPath>
        <radialGradient id={`${id}bg`} cx="50%" cy="25%" r="85%">
          <stop offset="0%" stopColor="#fff7d6" />
          <stop offset="100%" stopColor="#ffc531" />
        </radialGradient>
        <linearGradient id={`${id}top`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9b66fb" />
          <stop offset="100%" stopColor="#5a1fc0" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="58" fill={`url(#${id}bg)`} />
      <g clipPath={`url(#${id}c)`}>
        <path d="M24 56 C18 14 102 14 96 56 L100 100 C86 108 34 108 20 100 Z" fill={hair} />
        <path d="M12 124 C12 96 34 86 48 84 L72 84 C86 86 108 96 108 124 Z" fill={`url(#${id}top)`} />
        <path d="M48 84 L60 100 L72 84 C68 90 52 90 48 84 Z" fill="#fff" />
        <circle cx="60" cy="104" r="3" fill="#ffc531" />
        <path d="M52 74 L52 86 C56 90 64 90 68 86 L68 74 Z" fill="#f6c9a0" />
        <ellipse cx="60" cy="52" rx="31" ry="30" fill="#f6c9a0" />
        <path d="M29 52 C26 22 94 22 91 52 C82 34 62 30 48 34 C38 36 32 44 29 52 Z" fill={hair} />
        <ellipse cx="42" cy="64" rx="6" ry="3.5" fill="#ff7a8a" opacity="0.4" />
        <ellipse cx="78" cy="64" rx="6" ry="3.5" fill="#ff7a8a" opacity="0.4" />
        {[47, 73].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy="54" rx="5.6" ry="6.4" fill="#fff" />
            <circle cx={cx + 0.5} cy="55" r="3.8" fill="#4a2c17" />
            <circle cx={cx + 1.8} cy="53.4" r="1.3" fill="#fff" />
            <path d={`M${cx - 6} 49 Q${cx} 45 ${cx + 6} 49`} stroke={hair} strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        ))}
        <path d="M50 67 Q60 77 70 67 Q60 71 50 67 Z" fill="#c2334d" />
        <g fill="none" stroke="#7c3aed" strokeWidth="2">
          <rect x="38" y="46" width="18" height="15" rx="6" />
          <rect x="64" y="46" width="18" height="15" rx="6" />
          <path d="M56 53 L64 53" />
        </g>
      </g>
      {/* magic wand */}
      <path d="M92 98 L106 76" stroke="#7a4a22" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M108 62 l3 7 7 1 -5 5 1.5 7 -6.5 -3.5 -6.5 3.5 1.5 -7 -5 -5 7 -1 z" fill="#fff" stroke="#ffab1a" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="57" fill="none" stroke="#fff" strokeWidth="3" />
    </svg>
  );
}
