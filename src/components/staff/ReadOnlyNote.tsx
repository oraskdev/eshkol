export function ReadOnlyNote({ what }: { what: string }) {
  return (
    <p className="rounded-2xl border border-grape-100 bg-grape-50 px-4 py-3 text-sm text-ink/70">
      🔒 {what} מנוהל על ידי מנהל/ת הכיתה. כאן אפשר לצפות בלבד — לשינויים פנו למנהל/ת.
    </p>
  );
}
