"use client";
import { useT } from "@/lib/i18n/client";
import { useState } from "react";
import { personas } from "@/lib/learning/catalog";
export function AccountControls({ current }: { current: string | null }) {
  const t = useT();
  const [note, setNote] = useState("");
  return (
    <div className="learn-buttons">
      <label>
        {t("התפקיד שלי")}{" "}
        <select
          defaultValue={current || ""}
          onChange={async (e) => {
            const r = await fetch("/api/learning/auth", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                mode: "persona",
                persona: e.target.value,
              }),
            });
            if (r.ok) location.reload();
            else setNote(t("ההעדפה לא נשמרה."));
          }}
        >
          <option value="">{t("ללא העדפה")}</option>
          {personas.map((x) => (
            <option key={x} value={x}>{t(x)}</option>
          ))}
        </select>
      </label>
      <button
        onClick={async () => {
          const r = await fetch("/api/learning/auth", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "logout" }),
          });
          if (r.ok) location.assign("/");
        }}
      >
        {t("יציאה מחשבון הלמידה")}
      </button>
      <span role="status">{note}</span>
    </div>
  );
}
