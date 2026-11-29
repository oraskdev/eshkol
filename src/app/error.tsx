"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="bg-world flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <span className="animate-wiggle text-7xl">🛠️</span>
      <h1 className="text-3xl font-bold text-grape-800">משהו השתבש לרגע</h1>
      <p className="text-ink/70">לא נורא! מנסים שוב והכול יסתדר.</p>
      <button className="btn3d" onClick={reset}>לנסות שוב</button>
    </main>
  );
}
