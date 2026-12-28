"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { importAction, previewAction, type PreviewRow } from "./actions";

/** Excel in Hebrew often saves CSV in the old Windows encoding; try UTF-8 first. */
async function readFile(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1255").decode(bytes);
  }
}

export function ImportForm() {
  const router = useRouter();
  const [text, setText] = useState(""),
    [rows, setRows] = useState<PreviewRow[] | null>(null),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false),
    [publish, setPublish] = useState(false),
    [confirmed, setConfirmed] = useState(false);
  const ready = rows?.filter((r) => !r.problems.length && !r.known) ?? [];
  const byPhone = ready.filter((r) => r.byPhone).length, ask = ready.some((r) => r.unconfirmed);
  const other = rows?.filter((r) => r.problems.length || r.known) ?? [];
  async function choose(file?: File) {
    setRows(null);
    setPublish(false);
    setConfirmed(false);
    setNote("");
    if (!file) return;
    if (/\.xlsx?$/i.test(file.name)) return setNote("זה קובץ אקסל. שמרו אותו כ־CSV UTF-8 ובחרו שוב.");
    setBusy(true);
    try {
      const content = await readFile(file), r = await previewAction(content);
      setText(content);
      setRows(r.error ? null : r.rows);
      setNote(r.error ?? "");
    } catch {
      setNote("קריאת הקובץ נכשלה. נסו שוב.");
    }
    setBusy(false);
  }
  async function run() {
    setBusy(true);
    try {
      const r = await importAction(text, publish, confirmed);
      setNote(r.error ?? `נוספו ${r.added} מורים, מהם ${r.approved} מאושרים. הודעות האימייל נשלחות עכשיו. למורים עם טלפון בלבד שולחים מהרשימה למטה.`);
      if (!r.error) { setRows(null); setText(""); router.refresh(); }
    } catch {
      setNote("הייבוא לא הושלם. אפשר לבחור את הקובץ שוב; מי שכבר נוסף לא יוכפל.");
    }
    setBusy(false);
  }
  return (
    <div className="growth-period" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)" }}>
      <label style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>קובץ CSV של מורים שאישרו פרסום<input style={{ width: "100%", minWidth: 0 }} type="file" accept=".csv,.tsv,.txt,text/csv" disabled={busy} onChange={(e) => void choose(e.target.files?.[0])} /></label>
      <p role="status">{busy ? "רגע…" : note}</p>
      {rows && (
        <>
          <p><strong>{ready.length}</strong> מוכנים להוספה · <strong>{other.length}</strong> לא יתווספו{byPhone > 0 && <> · <strong>{byPhone}</strong> עם טלפון בלבד</>}</p>
          {other.length > 0 && (
            <ul>{other.map((r) => <li key={r.line}>שורה {r.line} · <bdi>{r.name || "בלי שם"}</bdi>: {r.known ?? r.problems.join("; ")}</li>)}</ul>
          )}
          {ready.length > 0 && (
            <>
              <details><summary>מי יתווסף</summary><ul>{ready.map((r) => <li key={r.line}><bdi>{r.name}</bdi>{r.foreign && " · לא בעברית, ימתין לאישור"}</li>)}</ul></details>
              <label style={{ display: "flex", gap: ".5rem" }}><input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} />קראתי את המודעות בעברית ואפשר לאשר אותן מיד</label>
              {ask && <label style={{ display: "flex", gap: ".5rem" }}><input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />כל המורים בקובץ אישרו לי לפרסם אותם ב־KitaAlef, ומלאו להם 18</label>}
              <button type="button" disabled={busy || (ask && !confirmed)} onClick={() => void run()}>הוספת {ready.length} מורים ושליחת הודעה לכל אחד</button>
            </>
          )}
        </>
      )}
    </div>
  );
}
