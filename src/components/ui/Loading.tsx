import { GrapeMark } from "@/components/brand/Logo";

const LINES = ["מכינים את ההרפתקה…", "אוספים ענבים…", "מעירים את חיית המחמד…", "פותחים את שער העולם…"];

export function LoadingGrapes({ line = 0 }: { line?: number }) {
  return (
    <div className="flex min-h-[55dvh] flex-col items-center justify-center gap-4" role="status">
      <GrapeMark size={110} animated />
      <p className="font-display text-xl font-semibold text-grape-700">{LINES[line % LINES.length]}</p>
      <div className="h-3 w-44 overflow-hidden rounded-full bg-grape-100">
        <div className="animate-shine h-full w-full rounded-full" style={{ background: "linear-gradient(90deg,#7c3aed,#ff5fa2,#ffc531,#7c3aed)", backgroundSize: "200% 100%" }} />
      </div>
    </div>
  );
}
