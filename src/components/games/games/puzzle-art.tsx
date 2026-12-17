// Small pictures for the puzzle games, drawn in code.
import type { CritterId } from "@/lib/games/crossings";

const eye = (x: number, y: number) => <circle cx={x} cy={y} r="2.2" fill="#231942" />;

export function Critter({ id }: { id: CritterId }) {
  const art: Record<CritterId, React.ReactNode> = {
    wolf: (
      <g>
        <path d="M10 18 13 4l9 9M38 18 35 4l-9 9" fill="#6d7287" />
        <circle cx="24" cy="25" r="15" fill="#8a8fa3" />
        <ellipse cx="24" cy="32" rx="8" ry="6" fill="#d9dbe3" />
        <ellipse cx="24" cy="29" rx="3" ry="2.2" fill="#231942" />
        {eye(18, 21)}{eye(30, 21)}
      </g>
    ),
    goat: (
      <g>
        <path d="M17 12c-4-8-11-6-11 0M31 12c4-8 11-6 11 0" stroke="#8b5a2b" strokeWidth="3" fill="none" strokeLinecap="round" />
        <ellipse cx="9" cy="20" rx="6" ry="3" fill="#e7e1d4" /><ellipse cx="39" cy="20" rx="6" ry="3" fill="#e7e1d4" />
        <ellipse cx="24" cy="24" rx="12" ry="14" fill="#f4f1ea" stroke="#cfc6b3" />
        <path d="M20 37l4 9 4-9Z" fill="#cfc6b3" />
        {eye(19, 21)}{eye(29, 21)}
        <ellipse cx="24" cy="31" rx="3" ry="2" fill="#e59aa8" />
      </g>
    ),
    cabbage: (
      <g>
        <circle cx="24" cy="26" r="17" fill="#5cc46b" />
        <path d="M24 9c-9 6-9 28 0 34M24 9c9 6 9 28 0 34M8 24c8 4 24 4 32 0" stroke="#2f8f44" strokeWidth="2" fill="none" />
        <circle cx="24" cy="26" r="7" fill="#a8e6a3" />
      </g>
    ),
    fox: (
      <g>
        <path d="M9 22 11 4l11 10M39 22 37 4 26 14" fill="#f07a2b" />
        <path d="M12 8l3 6M36 8l-3 6" stroke="#5b2b10" strokeWidth="3" />
        <path d="M8 22c0-8 7-12 16-12s16 4 16 12c0 9-8 18-16 20-8-2-16-11-16-20Z" fill="#f07a2b" />
        <path d="M10 26c5 2 9 6 14 14 5-8 9-12 14-14-3 9-9 15-14 16-5-1-11-7-14-16Z" fill="#fff" />
        <circle cx="24" cy="38" r="2.4" fill="#231942" />
        {eye(18, 22)}{eye(30, 22)}
      </g>
    ),
    hen: (
      <g>
        <path d="M18 9c1-5 5-5 6-1 1-4 5-4 6 1-2 2-10 2-12 0Z" fill="#e53935" />
        <ellipse cx="24" cy="27" rx="15" ry="16" fill="#fff" stroke="#d7d2c8" />
        <path d="M32 24l9 3-9 3Z" fill="#ffc531" />
        <path d="M30 31c2 3 2 6 0 8-2-2-2-5 0-8Z" fill="#e53935" />
        {eye(27, 21)}
        <path d="M12 28c4 0 8 3 9 7" stroke="#d7d2c8" strokeWidth="2" fill="none" />
      </g>
    ),
    seeds: (
      <g>
        <path d="M12 16c0-4 24-4 24 0l4 24c0 5-32 5-32 0Z" fill="#c9965b" />
        <path d="M14 15c3-6 17-6 20 0" fill="#e2bb83" />
        <path d="M17 12l-3-5M31 12l3-5" stroke="#8b5a2b" strokeWidth="2" />
        {[[20, 26], [27, 24], [24, 32], [18, 34], [30, 33]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="2.2" ry="3.2" fill="#fff3c9" />)}
      </g>
    ),
    cat: (
      <g>
        <path d="M10 20 12 5l10 8M38 20 36 5l-10 8" fill="#7d6fb3" />
        <circle cx="24" cy="26" r="15" fill="#9b8ec4" />
        <path d="M24 30l-2-2h4Z" fill="#e59aa8" />
        <path d="M8 28h10M8 32h10M30 28h10M30 32h10" stroke="#5b5275" strokeWidth="1.4" />
        <ellipse cx="18" cy="22" rx="2.2" ry="3.2" fill="#231942" /><ellipse cx="30" cy="22" rx="2.2" ry="3.2" fill="#231942" />
      </g>
    ),
    mouse: (
      <g>
        <circle cx="12" cy="14" r="8" fill="#b0b3bf" /><circle cx="12" cy="14" r="4.5" fill="#f4b6c2" />
        <circle cx="36" cy="14" r="8" fill="#b0b3bf" /><circle cx="36" cy="14" r="4.5" fill="#f4b6c2" />
        <ellipse cx="24" cy="28" rx="13" ry="12" fill="#c5c8d2" />
        <circle cx="24" cy="36" r="2.4" fill="#e59aa8" />
        {eye(19, 25)}{eye(29, 25)}
        <path d="M34 38c6 4 10 2 10-4" stroke="#b0b3bf" strokeWidth="2" fill="none" />
      </g>
    ),
    cheese: (
      <g>
        <path d="M6 34 30 12l12 10v14Z" fill="#ffd23f" stroke="#e0a800" strokeWidth="2" strokeLinejoin="round" />
        <path d="M6 34h36v6H6Z" fill="#f5c400" />
        <circle cx="24" cy="27" r="3" fill="#e0a800" /><circle cx="34" cy="28" r="2.2" fill="#e0a800" /><circle cx="30" cy="20" r="1.8" fill="#e0a800" />
      </g>
    ),
    dog: (
      <g>
        <ellipse cx="10" cy="22" rx="6" ry="12" fill="#6b4226" transform="rotate(15 10 22)" />
        <ellipse cx="38" cy="22" rx="6" ry="12" fill="#6b4226" transform="rotate(-15 38 22)" />
        <circle cx="24" cy="24" r="14" fill="#a0673a" />
        <ellipse cx="24" cy="31" rx="7" ry="5.5" fill="#e8c9a5" />
        <ellipse cx="24" cy="28" rx="3" ry="2.2" fill="#231942" />
        <path d="M22 35c0 4 4 4 4 0Z" fill="#e5577a" />
        {eye(18, 21)}{eye(30, 21)}
      </g>
    ),
  };
  return <svg viewBox="0 0 48 48" aria-hidden="true">{art[id]}</svg>;
}

export function Farmer() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M10 46c0-10 6-16 14-16s14 6 14 16Z" fill="#35b8ff" />
      <circle cx="24" cy="22" r="10" fill="#f2c7a0" />
      <path d="M10 16h28l-4-4H14Z" fill="#d99a00" /><path d="M16 12c0-6 16-6 16 0Z" fill="#ffc531" />
      {eye(20, 22)}{eye(28, 22)}
      <path d="M20 27c2 2 6 2 8 0" stroke="#8b5a2b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

const WALKER_COLORS = ["#ff5fa2", "#35b8ff", "#2fcf6f", "#ff8a3d", "#7c3aed"];

export function Walker({ i, minutes, torch }: { i: number; minutes: number; torch?: boolean }) {
  const c = WALKER_COLORS[i % WALKER_COLORS.length];
  return (
    <svg viewBox="0 0 48 60" aria-hidden="true">
      {torch && (<g><rect x="38" y="20" width="4" height="16" rx="1" fill="#8b5a2b" /><path d="M40 8c5 5 4 11 0 13-4-2-5-8 0-13Z" fill="#ff8a3d" className="pk-flame" /></g>)}
      <path d="M12 54c0-12 5-20 12-20s12 8 12 20Z" fill={c} />
      <circle cx="24" cy="22" r="10" fill="#f2c7a0" />
      <path d="M14 20c0-8 20-8 20 0-4-3-16-3-20 0Z" fill="#5b3a1e" />
      {eye(20, 23)}{eye(28, 23)}
      <rect x="14" y="40" width="20" height="13" rx="4" fill="#fff" />
      <text x="24" y="50.5" textAnchor="middle" fontSize="11" fontWeight="800" fill="#231942">{minutes}</text>
    </svg>
  );
}

export function KnightPiece() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M11 35h20l-2-5H13Z" fill="#3a157a" />
      <path d="M14 30c0-7 4-9 2-13-3 1-6 0-7-2l7-8c5-2 12 0 14 8 2 7 0 11-1 15Z" fill="#7c3aed" stroke="#3a157a" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="19" cy="13" r="1.6" fill="#fff" />
    </svg>
  );
}

export function StarGem() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="m20 4 4.5 9.5 10.5 1.3-7.7 7.2 2 10.4L20 27.2l-9.3 5.2 2-10.4L5 14.8l10.5-1.3Z" fill="#ffc531" stroke="#d99a00" strokeWidth="1.5" />
    </svg>
  );
}

export function RobotFace() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <rect x="8" y="10" width="24" height="22" rx="6" fill="#35b8ff" stroke="#1d6fa5" strokeWidth="2" />
      <path d="M20 10V4" stroke="#1d6fa5" strokeWidth="2" /><circle cx="20" cy="4" r="2.5" fill="#ff5fa2" />
      <circle cx="15" cy="19" r="3" fill="#fff" /><circle cx="25" cy="19" r="3" fill="#fff" />
      <circle cx="15" cy="19" r="1.4" fill="#231942" /><circle cx="25" cy="19" r="1.4" fill="#231942" />
      <rect x="14" y="25" width="12" height="3" rx="1.5" fill="#1d6fa5" />
      <path d="M20 0 26 6H14Z" fill="#ffc531" transform="translate(0 -1)" />
    </svg>
  );
}

export function Battery() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <rect x="10" y="8" width="20" height="28" rx="4" fill="#2fcf6f" stroke="#1d9a50" strokeWidth="2" />
      <rect x="16" y="4" width="8" height="5" rx="1" fill="#1d9a50" />
      <path d="M22 13 15 24h6l-3 8 8-12h-6Z" fill="#fff" />
    </svg>
  );
}

export function Coin({ value }: { value: number }) {
  const note = value >= 20;
  if (note)
    return (
      <svg viewBox="0 0 64 40" aria-hidden="true">
        <rect x="2" y="4" width="60" height="32" rx="5" fill={value === 20 ? "#e57373" : "#7fc4a0"} stroke="#5b5275" strokeWidth="1.5" />
        <circle cx="18" cy="20" r="9" fill="rgb(255 255 255 / 0.55)" />
        <text x="44" y="26" textAnchor="middle" fontSize="16" fontWeight="900" fill="#231942">{value}</text>
      </svg>
    );
  const gold = value === 10 || value === 5;
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill={gold ? "#ffd23f" : "#d9dbe3"} stroke={gold ? "#d99a00" : "#9a95b5"} strokeWidth="2.5" />
      {value === 10 && <circle cx="20" cy="20" r="12" fill="none" stroke="#d99a00" strokeWidth="1.5" />}
      <text x="20" y="26" textAnchor="middle" fontSize="16" fontWeight="900" fill="#231942">{value}</text>
    </svg>
  );
}
