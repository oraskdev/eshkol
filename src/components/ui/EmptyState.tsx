export function EmptyState({ emoji, title, text, children }: { emoji: string; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="card3d flex flex-col items-center gap-2 px-6 py-10 text-center">
      <span className="animate-float text-6xl">{emoji}</span>
      <h3 className="text-2xl font-semibold text-grape-800">{title}</h3>
      {text && <p className="max-w-sm text-ink/70">{text}</p>}
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}
