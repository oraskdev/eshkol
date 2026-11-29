import Link from "next/link";

export default function NotFound() {
  return (
    <main className="bg-world flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <span className="animate-float text-7xl">🧭</span>
      <h1 className="text-3xl font-bold text-grape-800">אופס, הלכנו לאיבוד!</h1>
      <p className="text-ink/70">הדף הזה לא נמצא על המפה שלנו.</p>
      <Link href="/" className="btn3d">חוזרים הביתה</Link>
    </main>
  );
}
