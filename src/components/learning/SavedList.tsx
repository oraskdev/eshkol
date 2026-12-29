"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/client";

export type SavedRow = { slug: string; title: string; href: string; kind: string; note: string; saved: boolean };

/** The learner's own collection, with a way to take something out again. */
export function SavedList({ rows }: { rows: SavedRow[] }) {
  const t = useT(), router = useRouter();
  const [busy, setBusy] = useState(""), [error, setError] = useState("");
  async function remove(slug: string) {
    setBusy(slug);
    setError("");
    const ok = await fetch("/api/learning/action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, action: "save", value: "remove" }),
    }).then((r) => r.ok, () => false);
    setBusy("");
    if (ok) router.refresh();
    else setError(t("ההסרה לא הושלמה. נסו שוב."));
  }
  return (
    <>
      <ul className="my-cards">
        {rows.map((r) => (
          <li key={r.slug}>
            <Link href={r.href}><small>{t(r.kind)}{r.note && " · " + r.note}</small><strong dir="auto">{r.title}</strong></Link>
            {r.saved && <button type="button" disabled={busy === r.slug} onClick={() => void remove(r.slug)} aria-label={t("הסרה מהאוסף") + ": " + r.title}>{t("הסרה מהאוסף")}</button>}
          </li>
        ))}
      </ul>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
