"use client";
import { isolateMath } from "@/lib/learning/math-direction";
import { useEffect, useId, useRef, useState } from "react";
import { actions, labels, personas, type Action } from "@/lib/learning/catalog";
import { supportsSheet, findResource } from "@/lib/learning/catalog";
import { findStudio, studioThemes } from "@/lib/learning/studio";
import { findTool } from "@/lib/learning/tool-catalog";
import { accountRequest } from "./AccountPrivacy";
import { useRouter } from "next/navigation";
import { libraryVersion } from "@/lib/learning/versions";
import type { Intent } from "@/lib/learning/intent";
import { useLocale, useT } from "@/lib/i18n/client";
import { dirOf, dirOfLang, translate, type ContentLang } from "@/lib/i18n/config";
import { CONTENT_CHROME } from "@/lib/i18n/dict/chrome";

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
  available,
  openingBoard,
  lang,
}: {
  slug: string;
  title: string;
  version?: string;
  available: readonly Action[];
  openingBoard?: string;
  /** Keeps the labels in the lesson's or sheet's own language (Arabic, Russian), whatever the reader's site language. */
  lang?: ContentLang;
}) {
  const siteT = useT(),
    siteLocale = useLocale();
  const t = lang ? (he: string) => translate(CONTENT_CHROME[lang], he) : siteT;
  const arrow = (lang ? dirOfLang(lang) : dirOf(siteLocale)) === "ltr" ? "→" : "←";
  const router = useRouter();
  const componentId = useId(),
    sheet = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<Action | null>(null);
  const actionScroll = useRef<number | null>(null);
  const openPanel = (a: Action) => {
    actionScroll.current = window.scrollY;
    setPanel(a);
    setError("");
    sheet.current?.showModal();
  };
  const closePanel = () => {
    sheet.current?.close();
    setPanel(null);
  };
  const primary = available.includes("calculate")
    ? "calculate"
    : available.includes("play")
      ? "play"
      : available.includes("download")
        ? "download"
        : available[0];
  const modal = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState<Intent | null>(null),
    [mode, setMode] = useState<"register" | "login">("register");
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [result, setResult] = useState<Result>({});
  const [round, setRound] = useState<Result | null>(null);
  const [active, setActive] = useState<Action>("save"),
    [rating, setRating] = useState(""),
    [code, setCode] = useState(""),
    [recipe, setRecipe] = useState(findStudio(slug) ? "garden" : "דף תרגול"),
    [adult, setAdult] = useState(false),
    [google, setGoogle] = useState(false);
  const [format, setFormat] = useState("pdf");
  const tool = findTool(slug);
  function actionLabel(action: Action) {
    return tool && action === "calculate" ? t("חישוב עם הנתונים שלי") : t(labels[action]);
  }
  const [grades, setGrades] = useState(
    tool ? tool.fields.map((f) => f[1]) : ["80", "90", "60"],
  );
  const processing = useRef(false),
    resumed = useRef(false);
  function dismiss() {
    modal.current?.close();
    if (pending) window.scrollTo({ top: pending.scroll, behavior: "instant" });
    setPending(null);
    setError("");
  }
  async function perform(i: Intent) {
    setError("");
    setActive(i.action);
    setResult({});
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
      throw new Error(response.data.error || t("הפעולה לא הושלמה. נסו שוב."));
    if (response.data.dashboard) {
      location.reload();
      return;
    }
    const next = response.data as Result;
    if (i.action === "play") setRound(next);
    else setResult(next);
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
      setError(e instanceof Error ? e.message : t("החיבור נכשל. נסו שוב."));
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
      scroll: actionScroll.current ?? window.scrollY,
    };
    actionScroll.current = null;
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
      if (back.success) {
        await resume(i);
        // Rendering the resumed result can move the scroll anchor under the old hash.
        requestAnimationFrame(() =>
          window.scrollTo({ top: i.scroll, behavior: "instant" }),
        );
      } else {
        setPending(i);
        setGoogle(true);
        setError(t("הכניסה ב־Google לא הושלמה. אפשר להמשיך באימייל או לסגור."));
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
      // Public pathname only (no query/fragment); the server re-validates it.
      path: location.pathname,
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
          {t("פורמט")}
          <select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="pdf">{t("דף PDF")}</option>
            <option value="pptx">{t("מצגת לשיעור")}</option>
            <option value="png">{t("כרזה כתמונה")}</option>
            {slug === "school-year" && <option value="ics">{t("הוספה ליומן")}</option>}
          </select>
        </label>
      );
    if (action === "calculate")
      return (
        <div className="learn-buttons">
          {(tool
            ? tool.fields.map((f) => f[0])
            : [t("ציון מבחן"), t("ציון עבודה"), t("משקל המבחן באחוזים")]
          ).map((name, index) => (
            <label key={name}>
              {name}
              <input
                type="number"
                min={tool ? undefined : 0}
                max={tool ? undefined : 100}
                step="any"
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
          ))}
        </div>
      );
    if (action === "rate")
      return (
        <fieldset className="rating-stars">
          <legend>{t("עד כמה הפעילות עזרה לכם?")}</legend>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n}>
              <input
                type="radio"
                name={componentId + "-stars"}
                checked={rating === String(n)}
                onChange={() => setRating(String(n))}
                value={n}
                aria-label={n + " " + t("מתוך 5")}
              />
              <span aria-hidden>{n <= Number(rating) ? "★" : "☆"}</span>
            </label>
          ))}
        </fieldset>
      );
    if (action === "send")
      return (
        <label>
          {t("קוד קבלה")}
          <input
            maxLength={60}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </label>
      );
    if (action === "generate" && findStudio(slug))
      return (
        <label>
          {t("נושא הערכה")}
          <select value={recipe} onChange={(e) => setRecipe(e.target.value)}>
            {Object.entries(studioThemes).map(([id, name]) => (
              <option key={id} value={id}>
                {t(name)}
              </option>
            ))}
          </select>
        </label>
      );
    if (action === "generate" && supportsSheet(slug))
      return (
        <label>
          {t("סוג פעילות")}
          <select value={recipe} onChange={(e) => setRecipe(e.target.value)}>
            {["דף תרגול", "כרטיסי חזרה", "מערך שיעור"].map((m) => (
              <option key={m} value={m}>{t(m)}</option>
            ))}
            {[1, 2, 3].map((level) =>
              [3, 5, 8].map((count) =>
                ["A", "B"].map((v) => (
                  <option
                    key={[level, count, v].join()}
                    value={["math", level, count, v].join(":")}
                  >
                    {t("רמה")} {level} · {count} {t("שאלות")} · {t("גרסה")} {v}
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
          {t("סוג פעילות")}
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
              <option key={x} value={x}>{t(x)}</option>
            ))}
          </select>
        </label>
      );
    return null;
  }
  function activate(action: Action) {
    actionScroll.current = window.scrollY;
    if (
      [
        "download",
        "rate",
        "generate",
        "calculate",
        "send",
        "share",
        "ai",
        "report",
      ].includes(action)
    )
      openPanel(action);
    else request(action);
  }
  function confirm(action: Action) {
    const value =
      action === "download"
        ? format
        : action === "rate"
          ? rating
          : action === "generate"
            ? recipe
            : action === "calculate"
              ? grades.join(",")
              : action === "send"
                ? code.trim()
                : undefined;
    closePanel();
    request(action, value);
  }
  const direct = available.filter(
    (a) => a !== primary && ["print", "share", "save", "rate"].includes(a),
  );
  const extra = available.filter(
    (a) => a !== primary && !direct.includes(a) && a !== "send",
  );
  const glyph: Partial<Record<Action, string>> = {
    print: "▤",
    share: "↗",
    save: "♧",
    rate: "☆",
  };
  return (
    <section className="learn-actions" aria-label={t("פעולות עבור") + " " + title}>
      {available.includes("play") && (
        <section className={"game-arena" + (round ? "" : " public-sample")} aria-label={t("לוח המשחק")} aria-busy={busy}>
          <h2>{t(round ? round.complete ? "המשחק הושלם" : "לוח המשחק" : "מצב הפתיחה")}</h2>
          <div className="game-position" aria-live="polite">
            {(round?.text ?? openingBoard)?.trim().split("\n").filter(Boolean).map((line, i) => <p key={i}>{line}</p>)}
          </div>
          {round?.cards && <div className="game-memory">
            {round.cards.map((card, i) => <button type="button" key={i}
              disabled={busy || round.complete || round.disabled?.includes(i)}
              aria-label={card || t("הפיכת קלף") + " " + (i + 1)}
              onClick={() => request("play", String(i), round.challenge)}>{card || "?"}</button>)}
          </div>}
          {round?.prompt && <fieldset className="game-moves">
            <legend>{round.prompt}</legend>
            {round.options?.map(move => <button type="button" disabled={busy} key={move}
              onClick={() => request("play", move, round.challenge)}>{move}</button>)}
          </fieldset>}
          {active === "play" && error && !pending && <p role="alert">{error}</p>}
          <button type="button" className={round ? "game-restart" : "primary-action"} disabled={busy}
            onClick={() => activate("play")}>{round ? t("התחלת סיבוב חדש") : t("התחלת משחק")}</button>
        </section>
      )}
      <div className="resource-tools">
        {primary !== "play" && (<button
          className="primary-action"
          disabled={busy}
          onClick={() => activate(primary)}
        >
          {actionLabel(primary)}{" "}
          <span aria-hidden>{arrow}</span>
        </button>)}
        <div className="quick-actions">
          {direct.map((a) => (
            <button key={a} disabled={busy} onClick={() => activate(a)}>
              <span aria-hidden>{glyph[a]}</span>
              {t(labels[a])}
            </button>
          ))}
          {extra.length > 0 && (
            <details className="extra-actions">
              <summary>{t("עוד פעולות")}</summary>
              <div>
                {extra.map((a) => (
                  <button
                    key={a}
                    disabled={busy}
                    onClick={(e) => {
                      e.currentTarget
                        .closest("details")
                        ?.removeAttribute("open");
                      activate(a);
                    }}
                  >
                    {t(labels[a])}
                  </button>
                ))}
              </div>
            </details>
          )}
        </div>
      </div>
      <dialog
        ref={sheet}
        className="portal-dialog action-sheet"
        onClose={() => setPanel(null)}
        aria-labelledby={componentId + "-sheet"}
      >
        <button
          className="sheet-close"
          onClick={closePanel}
          aria-label={t("סגירת אפשרויות")}
        >
          ×
        </button>
        {panel && (
          <>
            <h2 id={componentId + "-sheet"}>
              {tool && panel === "calculate" ? tool.title : t(labels[panel])}
            </h2>
            <p>{title}</p>
            {option(panel)}
            {panel === "ai" && (
              <p>
                {t("קבלו הסבר על הדוגמה שבפעילות. אם שירות הבינה המלאכותית אינו זמין, יוצג רמז מהספרייה.")}
              </p>
            )}
            {panel === "report" && (
              <p>{t("אפשר להעביר לעיון המערכת דיווח על הפעילות הזו.")}</p>
            )}
            {panel === "share" && (
              <p>{t("אפשר לשתף קישור ציבורי בהודעה, באימייל או בהעתקה.")}</p>
            )}
            <button
              className="primary-action"
              disabled={
                busy ||
                (panel === "rate" && !rating) ||
                (panel === "send" && !code.trim())
              }
              onClick={() => confirm(panel)}
            >
              {t(panel === "download"
                ? "המשך להורדה"
                : panel === "share"
                  ? "הכנת קישור"
                  : panel === "send"
                    ? "אישור ושליחה"
                    : panel === "rate"
                      ? "שמירת הדירוג"
                      : tool && panel === "calculate"
                        ? "חישוב"
                        : labels[panel])}
            </button>
            {panel === "share" && available.includes("send") && (
              <button onClick={() => setPanel("send")}>
                {t("שליחה ללומד עם קוד קבלה")}
              </button>
            )}
          </>
        )}
      </dialog>
      <div className="learn-result" aria-live="polite">
        {confirmSend && (
          <div>
            <p>
              {t("לשלוח את {title} למקבל עם הקוד {code}?")
                .replace("{title}", title)
                .replace("{code}", confirmSend.value ?? "")}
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
              {t("אישור שליחת המשאב")}
            </button>
            <button onClick={() => setConfirmSend(null)}>{t("ביטול")}</button>
          </div>
        )}
        {active !== "play" && error && !pending && <p role="alert">{error}</p>}
        {result.text && <p style={{ whiteSpace: "pre-line" }}>{isolateMath(result.text)}</p>}
        {result.prompt && (
          <fieldset>
            <legend>{isolateMath(result.prompt)}</legend>
            {result.options?.map((o) => (
              <button
                key={o}
                disabled={busy}
                onClick={() => request(active, o, result.challenge)}
              >
                {isolateMath(o)}
              </button>
            ))}
          </fieldset>
        )}
        {result.file && (
          <a href={result.file} target="_blank" rel="noopener">
            {active === "print" ? t("פתיחת הדף להדפסה") : t("הורדה חוזרת של הקובץ")}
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
                  setResult({ ...result, text: t("הקישור מוכן לשיתוף.") });
                } catch {
                  setResult({ ...result, text: result.url });
                }
              }}
            >
              {t("שיתוף או העתקה")}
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
                alt={t("קוד QR לקישור הציבורי")}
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
              {t("שיתוף באימייל")}
            </a>
            <input
              aria-label={t("קישור ציבורי")}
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
        aria-labelledby={componentId + "-auth"}
      >
        <button
          className="learn-close"
          type="button"
          aria-label={t("סגירה והמשך גלישה")}
          onClick={dismiss}
        >
          ×
        </button>
        <img src="/icons/icon.svg" width="46" height="46" alt="KitaAlef" />
        <h2 id={componentId + "-auth"}>
          {pending ? actionLabel(pending.action) : t("כניסה")} · {title}
        </h2>
        <p>
          {t("חשבון למידה חינמי מאפשר להמשיך בדיוק מכאן. אפשר לסגור ולחזור לקריאה בכל רגע.")}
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
              {m === "register" ? t("הרשמה חינם") : t("כבר יש לי חשבון")}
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
            {t("אימייל")}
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
            {t("סיסמה · לפחות 8 תווים")}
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
              {t("למי מיועדים החומרים? (רשות)")}
              <select name="persona">
                <option value="">{t("בחירה בהמשך")}</option>
                {personas.map((p) => (
                  <option key={p} value={p}>{t(p)}</option>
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
              {t("אני בגיר/ה ופותח/ת חשבון לעצמי או למשפחתי.")}
            </label>
          )}
          <small>
            {t("פרטי הכניסה משמשים את כיתה אלף קום לניהול חשבון הלמידה.")}{" "}
            <a href="/privacy" target="_blank" rel="noopener">
              {t("פרטיות")}
            </a>{" "}
            ·{" "}
            <a href="/terms" target="_blank" rel="noopener">
              {t("תנאים")}
            </a>
          </small>
          <button disabled={busy} className="market-button">
            {mode === "register" ? t("הרשמה והמשך") : t("כניסה והמשך")}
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
                  setError(t("יש להזין אימייל לאיפוס הסיסמה."));
                  return;
                }
                try {
                  const r = await accountRequest({
                    mode: "request-reset",
                    email,
                  });
                  setError(r.text || r.error);
                } catch {
                  setError(t("נסו שוב מאוחר יותר."));
                }
              }}
            >
              {t("שכחתי סיסמה")}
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
              {t("המשך עם Google")}
            </button>
          )}
        </form>
        {error && <p role="alert">{error}</p>}
      </dialog>
    </section>
  );
}
