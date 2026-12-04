"use client";
export default function ErrorState({reset}:{error:Error;reset:()=>void}){return <section role="alert"><h1>טעינת הדוח נכשלה</h1><p>אפשר לנסות שוב. הנתונים השמורים זמינים בבקשה הבאה שתצליח.</p><button onClick={reset}>טעינה מחדש</button></section>}
