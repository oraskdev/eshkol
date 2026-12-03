"use client";
import { useEffect, useRef, useState } from "react";
import { actions, labels, personas, type Action } from "@/lib/learning/catalog";
import { useRouter } from "next/navigation";
import type { Intent } from "@/lib/learning/intent";

type Result = {
  text?: string;
  url?: string;
  file?: string;
  cards?: string[];
  prompt?: string;
  options?: string[];
  challenge?: string;
  error?: string;
};
async function post(path: string, data: unknown) {
  const response = await fetch("/api/learning/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    cache: "no-store",
  });
  return { status: response.status, data: await response.json() };
}
function Memory({ cards }: { cards: string[] }) {
  const [open, setOpen] = useState<number[]>([]),
    [matched, setMatched] = useState<number[]>([]);
  const done = matched.length === cards.length;
  function flip(i: number) {
    const next = [...open, i];
    if (next.length === 2 && cards[next[0]] === cards[i]) {
      setMatched([...matched, ...next]);
      setOpen([]);
    } else setOpen(next);
  }
  return (
    <div>
      <div className="learn-buttons">
        {cards.map((card, i) => (
          <button
            key={i}
            aria-label={
              open.includes(i) || matched.includes(i)
                ? card
                : "הפיכת קלף " + (i + 1)
            }
            disabled={
              done ||
              open.length === 2 ||
              open.includes(i) ||
              matched.includes(i)
            }
            onClick={() => flip(i)}
          >
            {matched.includes(i) || open.includes(i) ? card : "?"}
          </button>
        ))}
      </div>
      {open.length === 2 && (
        <button onClick={() => setOpen([])}>כיסוי הקלפים</button>
      )}
      <p role="status">{done ? "נמצאו כל הזוגות!" : ""}</p>
    </div>
  );
}
export function ResourceActions({
  slug,
  title,
  available = actions,
}: {
  slug: string;
  title: string;
  available?: readonly Action[];
}) {
  const router = useRouter();
  const modal = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState<Intent | null>(null),
    [mode, setMode] = useState<"register" | "login">("register");
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [result, setResult] = useState<Result>({});
  const [active, setActive] = useState<Action>("save"),
    [rating, setRating] = useState("5"),
    [code, setCode] = useState(""),
    [recipe, setRecipe] = useState("דף תרגול"),
    [adult, setAdult] = useState(false),
    [google, setGoogle] = useState(false);
  const [grades, setGrades] = useState(["80", "90", "60"]);
  const processing = useRef(false),
    resumed = useRef(false);
  function dismiss() {
    modal.current?.close();
    setPending(null);
    setError("");
  }
  async function perform(i: Intent) {
    setError("");
    setActive(i.action);
    const response = await post("action", {
      slug: i.slug,
      action: i.action,
      value: i.value,
      challenge: i.challenge,
    });
    if (response.status === 401) {
      setPending(i);
      setMode("register");
      modal.current?.showModal();
      void post("auth", { mode: "prompt", action: i.action }).catch(() => {});
      void fetch("/api/learning/auth")
        .then((r) => r.json())
        .then((r) => setGoogle(r.google))
        .catch(() => {});
      return;
    }
    if (response.status !== 200)
      throw new Error(response.data.error || "הפעולה לא הושלמה. נסו שוב.");
    if (response.data.dashboard) {
      location.reload();
      return;
    }
    const next = response.data as Result;
    setResult(next);
    if (i.action === "rate" && !resumed.current) router.refresh();
    if (next.file && i.action === "download") {
      const a = document.createElement("a");
      a.href = next.file;
      a.download = "KitaAlef-" + i.slug + ".pdf";
      document.body.append(a);
      a.click();
      a.remove();
    }
  }
  async function run(fn: () => Promise<void>) {
    if (processing.current) return;
    processing.current = true;
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "החיבור נכשל. נסו שוב.");
    } finally {
      processing.current = false;
      setBusy(false);
    }
  }
  function request(action: Action, value?: string, challenge?: string) {
    const i = {
      action,
      slug,
      value,
      challenge,
      url: location.pathname + location.search + location.hash,
      scroll: window.scrollY,
    };
    void run(() => perform(i));
  }
  useEffect(() => {
    const url = new URL(location.href);
    if (!url.searchParams.has("ka_return") || resumed.current) return;
    resumed.current = true;
    void run(async () => {
      const back = await fetch(
        "/api/learning/oauth?key=" +
          encodeURIComponent(url.searchParams.get("ka_return") || ""),
        { cache: "no-store" },
      ).then((r) => r.json());
      url.searchParams.delete("ka_return");
      const i = back.intent as Intent | undefined;
      history.replaceState(
        null,
        "",
        i?.url ?? url.pathname + url.search + url.hash,
      );
      if (!i || i.slug !== slug) return;
      if (i.action === "calculate" && i.value) setGrades(i.value.split(","));
      if (i.action === "rate" && i.value) setRating(i.value);
      if (i.action === "generate" && i.value) setRecipe(i.value);
      if (i.action === "send" && i.value) setCode(i.value);
      await document.fonts.ready;
      window.scrollTo({ top: i.scroll, behavior: "instant" });
      if (back.success) await perform(i);
      else {
        setPending(i);
        setGoogle(true);
        setError("הכניסה ב־Google לא הושלמה. אפשר להמשיך באימייל או לסגור.");
        modal.current?.showModal();
      }
    });
  }, [slug]);
  async function submit(form: HTMLFormElement) {
    if (!pending) return;
    const data = Object.fromEntries(new FormData(form));
    const response = await post("auth", {
      ...data,
      mode,
      adult,
      action: pending.action,
    });
    if (response.status !== 200) throw new Error(response.data.error);
    if (!modal.current?.open) return;
    const i = pending;
    dismiss();
    await perform(i);
  }
  function option(action: Action) {
    if (action === "calculate")
      return (
        <div className="learn-buttons">
          {["ציון מבחן", "ציון עבודה", "משקל המבחן באחוזים"].map(
            (name, index) => (
              <label key={name}>
                {name}
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={grades[index]}
                  onChange={(e) =>
                    setGrades(
                      grades.map((old, j) =>
                        j === index ? e.target.value : old,
                      ),
                    )
                  }
                />
              </label>
            ),
          )}
        </div>
      );
    if (action === "rate")
      return (
        <label>
          כוכבים
          <select value={rating} onChange={(e) => setRating(e.target.value)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      );
    if (action === "send")
      return (
        <label>
          קוד קבלה
          <input
            maxLength={60}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </label>
      );
    if (action === "generate")
      return (
        <label>
          סוג פעילות
          <select value={recipe} onChange={(e) => setRecipe(e.target.value)}>
            {[
              "דף תרגול",
              "כרטיסי חזרה",
              "מערך שיעור",
              ...(slug.startsWith("garden-") ||
              [
                "texture-pairs",
                "movement-patterns",
                "name-sounds",
                "line-trails",
                "feeling-cards",
              ].includes(slug)
                ? ["הזמנה למשפחות", "פתיחה לסיפור", "שיר למפגש"]
                : []),
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      );
    return null;
  }
  return (
    <section className="learn-actions" aria-label={"פעולות עבור " + title}>
      <div className="learn-buttons">
        {available.map((action) => (
          <div key={action}>
            {option(action)}
            <button
              disabled={busy || (action === "send" && !code.trim())}
              onClick={() =>
                request(
                  action,
                  action === "calculate"
                    ? grades.join(",")
                    : action === "rate"
                      ? rating
                      : action === "generate"
                        ? recipe
                        : action === "send"
                          ? code.trim()
                          : undefined,
                )
              }
            >
              {labels[action]}
            </button>
          </div>
        ))}
      </div>
      <div className="learn-result" aria-live="polite">
        {error && !pending && <p role="alert">{error}</p>}
        {result.text && <p style={{ whiteSpace: "pre-line" }}>{result.text}</p>}
        {result.prompt && (
          <fieldset>
            <legend>{result.prompt}</legend>
            {result.options?.map((o) => (
              <button
                key={o}
                disabled={busy}
                onClick={() => request(active, o, result.challenge)}
              >
                {o}
              </button>
            ))}
          </fieldset>
        )}
        {result.cards && (
          <Memory key={result.cards.join()} cards={result.cards} />
        )}
        {result.file && (
          <a href={result.file} target="_blank" rel="noopener">
            {active === "print" ? "פתיחת הדף להדפסה" : "הורדה חוזרת של הקובץ"}
          </a>
        )}
        {result.url && (
          <div className="learn-buttons">
            <button
              onClick={async () => {
                try {
                  if (navigator.share)
                    await navigator.share({ title, url: result.url });
                  else await navigator.clipboard.writeText(result.url!);
                  setResult({ ...result, text: "הקישור מוכן לשיתוף." });
                } catch {
                  setResult({ ...result, text: result.url });
                }
              }}
            >
              שיתוף או העתקה
            </button>
            <a
              href={"https://wa.me/?text=" + encodeURIComponent(result.url)}
              target="_blank"
              rel="noopener"
            >
              WhatsApp
            </a>
            <input
              aria-label="קישור ציבורי"
              readOnly
              value={result.url}
              onFocus={(e) => e.target.select()}
            />
          </div>
        )}
      </div>
      <dialog
        ref={modal}
        className="learn-auth"
        onCancel={dismiss}
        aria-labelledby="learn-auth-title"
      >
        <button
          className="learn-close"
          type="button"
          aria-label="סגירה והמשך גלישה"
          onClick={dismiss}
        >
          ×
        </button>
        <img src="/icons/icon.svg" width="46" height="46" alt="KitaAlef" />
        <h2 id="learn-auth-title">
          {pending ? labels[pending.action] : "כניסה"} · {title}
        </h2>
        <p>
          חשבון למידה חינמי מאפשר להמשיך בדיוק מכאן. אפשר לסגור ולחזור לקריאה
          בכל רגע.
        </p>
        <div className="learn-buttons">
          {(["register", "login"] as const).map((m) => (
            <button
              type="button"
              key={m}
              aria-pressed={mode === m}
              onClick={() => {
                setMode(m);
                setError("");
              }}
            >
              {m === "register" ? "הרשמה חינם" : "כבר יש לי חשבון"}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            void run(() => submit(form));
          }}
        >
          <label>
            אימייל
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              dir="ltr"
              maxLength={200}
            />
          </label>
          <label>
            סיסמה · לפחות 8 תווים
            <input
              name="password"
              type="password"
              minLength={8}
              maxLength={72}
              autoComplete={
                mode === "register" ? "new-password" : "current-password"
              }
              required
              dir="ltr"
            />
          </label>
          {mode === "register" && (
            <label>
              למי מיועדים החומרים? (רשות)
              <select name="persona">
                <option value="">בחירה בהמשך</option>
                {personas.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
          )}
          {(mode === "register" || google) && (
            <label className="agree">
              <input
                type="checkbox"
                checked={adult}
                required={mode === "register"}
                onChange={(e) => setAdult(e.target.checked)}
              />
              אני בגיר/ה ופותח/ת חשבון לעצמי או למשפחתי.
            </label>
          )}
          <small>
            פרטי הכניסה משמשים את כיתה אלף קום לניהול חשבון הלמידה.{" "}
            <a href="/privacy" target="_blank" rel="noopener">
              פרטיות
            </a>{" "}
            ·{" "}
            <a href="/terms" target="_blank" rel="noopener">
              תנאים
            </a>
          </small>
          <button disabled={busy} className="market-button">
            {mode === "register" ? "הרשמה והמשך" : "כניסה והמשך"}
          </button>
          {google && (
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  const r = await post("oauth", { intent: pending, adult });
                  if (!r.data.url) throw new Error(r.data.error);
                  location.assign(r.data.url);
                })
              }
            >
              המשך עם Google
            </button>
          )}
        </form>
        {error && <p role="alert">{error}</p>}
      </dialog>
    </section>
  );
}
