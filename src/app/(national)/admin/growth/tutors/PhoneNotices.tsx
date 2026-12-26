"use client";
import { useState } from "react";
import { whatsappAction } from "./actions";

/** One tap per tutor: WhatsApp opens with the message, and the tutor counts as told. */
export function PhoneNotices({ rows }: { rows: { id: string; name: string; about: string }[] }) {
  const [state, setState] = useState<Record<string, "busy" | "done" | "error">>({});
  async function open(id: string) {
    // The tab opens during the tap; browsers block one that opens after the server answers.
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    setState((s) => ({ ...s, [id]: "busy" }));
    const url = await whatsappAction(id).catch(() => null);
    if (url && tab) tab.location.href = url;
    else if (url) location.href = url;
    else tab?.close();
    setState((s) => ({ ...s, [id]: url ? "done" : "error" }));
  }
  return (
    <ul style={{ listStyle: "none", padding: 0 }}>
      {rows.map((r) => (
        <li key={r.id} className="growth-period" style={{ borderTop: "1px solid var(--line,#d5e2e7)", paddingBlock: ".5rem", alignItems: "center" }}>
          <button type="button" disabled={state[r.id] === "busy"} onClick={() => void open(r.id)}>{state[r.id] === "done" ? "פתיחה שוב" : "שליחה בוואטסאפ"}</button>
          <span><bdi>{r.name}</bdi> · {r.about}{state[r.id] === "done" && " · נפתח בוואטסאפ"}{state[r.id] === "error" && " · לא נפתח, נסו שוב"}</span>
        </li>
      ))}
    </ul>
  );
}
