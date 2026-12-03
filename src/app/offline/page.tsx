import { GrapeMark } from "@/components/brand/Logo";

export const metadata = { title: "אין חיבור" };

export default function Offline() {
  return (
    <main className="bg-night flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center text-white">
      <GrapeMark size={120} animated />
      <h1 className="text-3xl font-bold">אין אינטרנט כרגע</h1>
      <p className="max-w-xs text-white/80">העולם שלנו מחכה לך! ברגע שהחיבור יחזור — נמשיך בהרפתקה.</p>
      <a href="/" className="btn3d btn-sun">חזרה לספריית הלמידה</a>
      <a href="/world" className="btn3d btn-sun">חזרה לכיתה הפרטית</a>
    </main>
  );
}
