"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useT } from "@/lib/i18n/client";
import type { Intent } from "@/lib/learning/intent";
import { AuthForm, type AuthMode } from "./AuthForm";

/** The sign-up form on a page of its own. Afterwards the visitor goes back to where they came from. */
export function JoinPanel({ next, google, startMode }: { next: string; google: boolean; startMode: AuthMode }) {
  const t = useT(), here = usePathname(), read = useRef(false);
  const [error, setError] = useState("");
  const back = new URL(next, "https://kitaalef.com").pathname;
  const intent: Intent = { action: "account", slug: "dashboard", url: here + "?next=" + encodeURIComponent(next), scroll: 0 };
  useEffect(() => {
    const url = new URL(location.href), key = url.searchParams.get("ka_return");
    if (!key || read.current) return;
    read.current = true;
    url.searchParams.delete("ka_return");
    history.replaceState(null, "", url.pathname + url.search);
    // One-time answer from Google sign-in: go on, or explain that it was not completed.
    void fetch("/api/learning/oauth?key=" + encodeURIComponent(key), { cache: "no-store" })
      .then((r) => r.json())
      .then((r) => (r.success ? location.replace(next) : setError(t("הכניסה ב־Google לא הושלמה. אפשר לנסות שוב או להמשיך עם אימייל."))))
      .catch(() => setError(t("החיבור נכשל. נסו שוב.")));
  }, [next, t]);
  return <AuthForm key={error} t={t} action="account" path={back === "/dashboard" ? "/" : back} intent={intent} google={google}
    startMode={startMode} startError={error} onDone={() => location.assign(next)} />;
}
