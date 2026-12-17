// Small pictures drawn in code, shared by several games.
import type { ShapeKind } from "@/lib/games/places";

export function GardenPicture({ name }: { name: string }) {
  const p: Record<string, React.ReactNode> = {
    flower: (<g><circle cx="32" cy="18" r="9" fill="#ff5fa2" /><circle cx="20" cy="27" r="9" fill="#ff5fa2" /><circle cx="44" cy="27" r="9" fill="#ff5fa2" /><circle cx="25" cy="40" r="9" fill="#ff5fa2" /><circle cx="39" cy="40" r="9" fill="#ff5fa2" /><circle cx="32" cy="30" r="7" fill="#ffc531" /><path d="M32 48v14" stroke="#2fcf6f" strokeWidth="4" /></g>),
    sun: (<g><circle cx="32" cy="32" r="13" fill="#ffc531" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M32 6v9" stroke="#ff8a3d" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 45} 32 32)`} />)}</g>),
    tree: (<g><rect x="28" y="38" width="8" height="22" fill="#8b5a2b" /><circle cx="32" cy="26" r="18" fill="#2fcf6f" /><circle cx="24" cy="22" r="4" fill="#1d9a50" /></g>),
    apple: (<g><circle cx="32" cy="36" r="18" fill="#e53935" /><path d="M32 18c0-6 3-9 6-10" stroke="#8b5a2b" strokeWidth="3" fill="none" /><ellipse cx="40" cy="14" rx="7" ry="4" fill="#2fcf6f" /></g>),
    ball: (<g><circle cx="32" cy="32" r="22" fill="#35b8ff" /><path d="M10 32h44M32 10c-10 12-10 32 0 44M32 10c10 12 10 32 0 44" stroke="#fff" strokeWidth="3" fill="none" /></g>),
    cloud: (<g><circle cx="22" cy="36" r="11" fill="#cfe0f5" /><circle cx="34" cy="28" r="14" fill="#cfe0f5" /><circle cx="46" cy="36" r="10" fill="#cfe0f5" /><rect x="20" y="34" width="28" height="13" fill="#cfe0f5" /></g>),
    fish: (<g><ellipse cx="30" cy="32" rx="18" ry="11" fill="#ff8a3d" /><path d="M46 32l12-10v20Z" fill="#ff8a3d" /><circle cx="21" cy="29" r="2.5" fill="#231942" /></g>),
    house: (<g><path d="M10 30 32 12l22 18Z" fill="#e53935" /><rect x="16" y="30" width="32" height="26" fill="#ffc531" /><rect x="28" y="40" width="9" height="16" fill="#8b5a2b" /></g>),
    star: (<path d="m32 8 7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2Z" fill="#ffc531" stroke="#d99a00" strokeWidth="2" />),
    leaf: (<g><path d="M14 50C14 24 32 12 52 12c0 22-14 40-38 38Z" fill="#2fcf6f" /><path d="M16 48 44 20" stroke="#1d9a50" strokeWidth="3" /></g>),
  };
  return <svg viewBox="0 0 64 64" aria-hidden="true">{p[name]}</svg>;
}

const SHAPE_COLORS = ["#ff5fa2", "#35b8ff", "#2fcf6f", "#ff8a3d", "#7c3aed", "#ffc531"];

export function ShapeIcon({ kind, color = 0 }: { kind: ShapeKind; color?: number }) {
  const fill = SHAPE_COLORS[color % SHAPE_COLORS.length];
  const poly = (n: number, r = 26, rot = -90) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((rot + (360 / n) * i) * Math.PI) / 180;
      return (32 + r * Math.cos(a)).toFixed(1) + "," + (32 + r * Math.sin(a)).toFixed(1);
    }).join(" ");
  const s = { fill, stroke: "#231942", strokeWidth: 2.5 } as const;
  const shapes: Record<ShapeKind, React.ReactNode> = {
    circle: <circle cx="32" cy="32" r="25" {...s} />,
    oval: <ellipse cx="32" cy="32" rx="28" ry="17" {...s} />,
    triangle: <polygon points={poly(3, 28, -90)} {...s} transform="translate(0 4)" />,
    square: <rect x="9" y="9" width="46" height="46" {...s} />,
    rectangle: <rect x="4" y="17" width="56" height="30" {...s} />,
    rhombus: <polygon points="32,4 56,32 32,60 8,32" {...s} />,
    pentagon: <polygon points={poly(5, 28)} {...s} />,
    hexagon: <polygon points={poly(6, 28, 0)} {...s} />,
  };
  return <svg viewBox="0 0 64 64" aria-hidden="true">{shapes[kind]}</svg>;
}

export function TrainToken({ token }: { token: string }) {
  const [color, shape] = token.split("-");
  const fill = { red: "#e53935", blue: "#35b8ff", yellow: "#ffc531", green: "#2fcf6f", purple: "#7c3aed" }[color] ?? "#999";
  const s = { fill, stroke: "#231942", strokeWidth: 2 };
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      {shape === "circle" && <circle cx="20" cy="20" r="14" {...s} />}
      {shape === "square" && <rect x="7" y="7" width="26" height="26" {...s} />}
      {shape === "triangle" && <polygon points="20,5 35,33 5,33" {...s} />}
      {shape === "star" && <polygon points="20,4 24,15 36,15 26,22 30,34 20,27 10,34 14,22 4,15 16,15" {...s} />}
      {shape === "heart" && <path d="M20 34 6 20a7.5 7.5 0 0 1 14-9 7.5 7.5 0 0 1 14 9Z" {...s} />}
    </svg>
  );
}

export const TOKEN_NAMES: Record<string, string> = {
  "red-circle": "עיגול אדום",
  "blue-square": "ריבוע כחול",
  "yellow-triangle": "משולש צהוב",
  "green-star": "כוכב ירוק",
  "purple-heart": "לב סגול",
};
