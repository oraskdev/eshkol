"use client";
import {useActionState} from "react";
import {askGrowth,type Advice} from "./assistant-action";
export function GrowthAssistant(){
  const [result,ask,busy]=useActionState(askGrowth,{mode:"",cards:[] as Advice[]});
  return <section className="growth-panel"><h2>עוזר הצמיחה של KitaAlef</h2>
    <form className="growth-period" action={ask}><label>מה תרצו לבדוק?<input name="question" required maxLength={160} placeholder="אילו דפי עבודה ליצור עכשיו?"/></label><button disabled={busy}>{busy?"בודקים נתונים…":"בדיקת העדיפויות"}</button></form>
    <div aria-live="polite"><p>{result.mode}</p>{result.cards.map((c,i)=><article key={c.action}><h3>{i+1}. {c.action}</h3><p>{c.evidence}</p><p>{c.benefit} · {c.effort}</p><small>{c.limit}</small> <a href={c.url}>פתיחת הדוח</a></article>)}</div></section>;
}
