import { PET_ACCESSORIES, PET_TYPES, type PetStage } from "@/lib/pet";

/** One parametric cute creature; ears/horns/tails change per type. */
export function PetArt({ type, stage = "baby", equipped = [], size = 200, sleeping = false }: { type: string; stage?: PetStage; equipped?: string[]; size?: number; sleeping?: boolean }) {
  const def = PET_TYPES.find((t) => t.key === type) ?? PET_TYPES[0];
  const c = def.color;
  const scale = stage === "baby" ? 0.82 : stage === "kid" ? 0.92 : 1;
  const acc = (k: string) => equipped.includes(k);
  const emoji = (k: string) => PET_ACCESSORIES.find((a) => a.key === k)?.emoji ?? "";
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label={def.nameHe}>
      <ellipse cx="100" cy="182" rx="52" ry="8" fill="#231942" opacity="0.15" />
      <g transform={`translate(100 110) scale(${scale}) translate(-100 -110)`}>
        {acc("cape") && <path d="M56 104 C30 140 40 176 62 180 L138 180 C160 176 170 140 144 104 Z" fill="#e11d48" stroke="#9f1239" strokeWidth="3" />}
        {/* type features behind body */}
        {def.key === "dragon" && (<><path d="M48 96 C16 80 14 120 44 126 Z" fill="#10b981" /><path d="M152 96 C184 80 186 120 156 126 Z" fill="#10b981" /></>)}
        {def.key === "unicorn" && <path d="M100 34 L90 70 L110 70 Z" fill="#ffc531" stroke="#c97a00" strokeWidth="2" />}
        {def.key === "starcat" && (<><path d="M58 62 L52 26 L84 50 Z" fill={c} /><path d="M142 62 L148 26 L116 50 Z" fill={c} /></>)}
        {def.key === "robopup" && (<><rect x="42" y="50" width="20" height="44" rx="10" fill="#3b82f6" /><rect x="138" y="50" width="20" height="44" rx="10" fill="#3b82f6" /><path d="M100 46 L100 28" stroke="#3b82f6" strokeWidth="5" /><circle cx="100" cy="24" r="7" fill="#ff5fa2" /></>)}
        {def.key === "dino" && [0, 1, 2, 3].map((i) => <path key={i} d={`M${78 + i * 14} 50 l8 -16 8 16 z`} fill="#ea580c" />)}
        {def.key === "grapey" && (<><path d="M100 48 C100 36 106 30 114 28" stroke="#7a4a22" strokeWidth="6" strokeLinecap="round" fill="none" /><path d="M104 40 C116 24 140 28 144 42 C130 52 112 50 104 40 Z" fill="#22c55e" stroke="#0e7a39" strokeWidth="2" /></>)}
        {/* body */}
        <ellipse cx="100" cy="116" rx="60" ry="64" fill={c} />
        <ellipse cx="80" cy="84" rx="26" ry="18" fill="#fff" opacity="0.22" />
        <ellipse cx="100" cy="138" rx="36" ry="34" fill={def.belly} />
        <ellipse cx="72" cy="176" rx="16" ry="9" fill={c} />
        <ellipse cx="128" cy="176" rx="16" ry="9" fill={c} />
        <ellipse cx="44" cy="128" rx="10" ry="16" fill={c} transform="rotate(20 44 128)" />
        <ellipse cx="156" cy="128" rx="10" ry="16" fill={c} transform="rotate(-20 156 128)" />
        {/* face */}
        {sleeping ? (
          <g stroke="#231942" strokeWidth="4" fill="none" strokeLinecap="round">
            <path d="M68 100 Q78 108 88 100" /><path d="M112 100 Q122 108 132 100" />
          </g>
        ) : (
          [78, 122].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy="98" rx="13" ry="15" fill="#fff" />
              <circle cx={cx + 1} cy="100" r="8.5" fill="#231942" />
              <circle cx={cx + 4} cy="96" r="3.2" fill="#fff" />
            </g>
          ))
        )}
        <ellipse cx="60" cy="116" rx="8" ry="5" fill="#ff5fa2" opacity="0.45" />
        <ellipse cx="140" cy="116" rx="8" ry="5" fill="#ff5fa2" opacity="0.45" />
        <path d="M88 116 Q100 130 112 116" stroke="#231942" strokeWidth="4" fill="#ff8fa3" strokeLinecap="round" strokeLinejoin="round" />
        {/* accessories */}
        {acc("glasses") && <text x="100" y="110" fontSize="54" textAnchor="middle">{emoji("glasses")}</text>}
        {acc("hat") && <text x="100" y="60" fontSize="56" textAnchor="middle">{emoji("hat")}</text>}
        {acc("crown") && !acc("hat") && <text x="100" y="58" fontSize="50" textAnchor="middle">{emoji("crown")}</text>}
        {acc("bow") && <text x="100" y="152" fontSize="34" textAnchor="middle">{emoji("bow")}</text>}
        {acc("scarf") && <text x="100" y="146" fontSize="40" textAnchor="middle">{emoji("scarf")}</text>}
      </g>
      {sleeping && <text x="160" y="50" fontSize="26">💤</text>}
    </svg>
  );
}

export function EggArt({ size = 200 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="ביצת מסתורין">
      <defs>
        <radialGradient id="eggfill" cx="38%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#fff" />
          <stop offset="45%" stopColor="#ebe0ff" />
          <stop offset="100%" stopColor="#b995ff" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="184" rx="48" ry="8" fill="#231942" opacity="0.15" />
      <path d="M100 22 C142 22 164 84 164 122 C164 160 136 184 100 184 C64 184 36 160 36 122 C36 84 58 22 100 22 Z" fill="url(#eggfill)" stroke="#7c3aed" strokeWidth="4" />
      <circle cx="76" cy="92" r="11" fill="#ff5fa2" /><circle cx="128" cy="76" r="8" fill="#ffc531" />
      <circle cx="120" cy="132" r="13" fill="#35b8ff" /><circle cx="70" cy="142" r="8" fill="#2fcf6f" />
      <path d="M100 150 l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1 z" fill="#ffc531" />
    </svg>
  );
}
