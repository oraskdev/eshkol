"use client";
import { useEffect, useRef, useState } from "react";
import { actions, labels, personas, type Action } from "@/lib/learning/catalog";
import { supportsSheet, findResource } from "@/lib/learning/catalog";
import { accountRequest } from "./AccountPrivacy";
import { useRouter } from "next/navigation";
import { libraryVersion } from "@/lib/learning/versions";
import type { Intent } from "@/lib/learning/intent";

type Result = {
  text?: string;
  url?: string;
  qr?: string;
  file?: string;
  cards?: string[];
  disabled?: number[];
  complete?: boolean;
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
export function ResourceActions({
  slug,
  title,
  version = libraryVersion,
  available = actions,
}: {
  slug: string;
  title: string;
  version?: string;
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
  const [format, setFormat] = useState("pdf");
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
      version: i.version,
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
      a.download = "";
      document.body.append(a);
      a.click();
      a.remove();
    }
  }
  const [confirmSend, setConfirmSend] = useState<Intent | null>(null);
  async function resume(intent: Intent) {
    if (intent.action === "send") {
      setConfirmSend(intent);
      return;
    }
    await perform(intent);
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
      version,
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
      if (i.action === "download" && i.value) setFormat(i.value);
      if (i.action === "calculate" && i.value) setGrades(i.value.split(","));
      if (i.action === "rate" && i.value) setRating(i.value);
      if (i.action === "generate" && i.value) setRecipe(i.value);
      if (i.action === "send" && i.value) setCode(i.value);
      await document.fonts.ready;
      window.scrollTo({ top: i.scroll, behavior: "instant" });
      if (back.success) await resume(i);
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
    await resume(i);
  }
  function option(action: Action) {
    if (action === "download" && findResource(slug))
      return (
        <label>
          פורמט
          <select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="pdf">דף PDF</option>
            <option value="pptx">מצגת לשיעור</option>
            <option value="png">כרזה כתמונה</option>
            {slug === "school-year" && <option value="ics">הוספה ליומן</option>}
          </select>
        </label>
      );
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
    if (action === "generate" && supportsSheet(slug))
      return (
        <label>
          סוג פעילות
          <select value={recipe} onChange={(e) => setRecipe(e.target.value)}>
            {["דף תרגול", "כרטיסי חזרה", "מערך שיעור"].map((m) => (
              <option key={m}>{m}</option>
            ))}
            {[1, 2, 3].map((level) =>
              [3, 5, 8].map((count) =>
                ["A", "B"].map((v) => (
                  <option
                    key={[level, count, v].join()}
                    value={["math", level, count, v].join(":")}
                  >
                    רמה {level} · {count} שאלות · גרסה {v}
                  </option>
                )),
              ),
            )}
          </select>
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
                  action === "download"
                    ? format
                    : action === "calculate"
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
        {confirmSend && (
          <div>
            <p>
              לשלוח את {title} למקבל עם הקוד {confirmSend.value}?
            </p>
            <button
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await perform(confirmSend);
                  setConfirmSend(null);
                })
              }
            >
              אישור שליחת המשאב
            </button>
            <button onClick={() => setConfirmSend(null)}>ביטול</button>
          </div>
        )}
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
          <div className="learn-buttons">
            {result.cards.map((card, i) => (
              <button
                key={i}
                aria-label={card || "הפיכת קלף " + (i + 1)}
                disabled={
                  busy || result.complete || result.disabled?.includes(i)
                }
                onClick={() => request("play", String(i), result.challenge)}
              >
                {card || "?"}
              </button>
            ))}
          </div>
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
            {result.qr && (
              <img
                src={result.qr}
                alt="קוד QR לקישור הציבורי"
                width="112"
                height="112"
              />
            )}
            <a
              href={
                "mailto:?subject=" +
                encodeURIComponent(title) +
                "&body=" +
                encodeURIComponent(result.url)
              }
            >
              שיתוף באימייל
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
          {mode === "login" && (
            <button
              type="button"
              onClick={async (e) => {
                const email = (
                  e.currentTarget.form?.elements.namedItem(
                    "email",
                  ) as HTMLInputElement
                )?.value;
                if (!email) {
                  setError("יש להזין אימייל לאיפוס הסיסמה.");
                  return;
                }
                try {
                  const r = await accountRequest({
                    mode: "request-reset",
                    email,
                  });
                  setError(r.text || r.error);
                } catch {
                  setError("נסו שוב מאוחר יותר.");
                }
              }}
            >
              שכחתי סיסמה
            </button>
          )}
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
