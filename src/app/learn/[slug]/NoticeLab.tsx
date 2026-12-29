"use client";

import { useState } from "react";
import { revealControl } from "../../../components/learning/reveal-control";
import styles from "./notice-lab.module.css";

const outcomes = ["יש תמיכה בטקסט", "יש סתירה לטקסט", "חסר מידע"] as const;
type Claim = [statement: string, verdict: 0 | 1 | 2, evidence: string, explanation: string];

// Public worked examples. No graded attempt or student identity is recorded.
const notices: { title: string; text: string; claims: Claim[] }[] = [
  {
    title: "הרשמה לסיור",
    text: "River walk update. The Friday walk is full. Saturday still has places. You may bring a camera, but every walker must wear closed shoes.",
    claims: [
      ["אפשר עדיין להירשם לסיור בשבת.", 0, "Saturday still has places", "נשארו מקומות בשבת. המילה full מתייחסת לסיור ביום שישי."],
      ["אפשר לצאת לסיור בסנדלים פתוחים.", 1, "every walker must wear closed shoes", "החובה לנעול נעליים סגורות חלה על כל מי שיוצא לסיור."],
      ["מי שלא יביא מצלמה יוכל לשאול אחת מהמדריכה.", 2, "You may bring a camera", "מותר להביא מצלמה. לא נאמר אם יש מצלמות להשאלה."],
    ],
  },
  {
    title: "שינוי במועד ההקלטה",
    text: "The podcast interview has moved from Tuesday to Thursday. The studio is still booked for 3 pm. Guests joining by phone do not need a visitor badge.",
    claims: [
      ["הריאיון יימשך שעה.", 2, "booked for 3 pm", "נמסרה שעת ההתחלה בלבד. כדי לחשב משך צריך לדעת גם מתי יסיימו."],
      ["הריאיון נקבע ליום חמישי בשעה שלוש אחר הצהריים.", 0, "from Tuesday to Thursday", "המילה to מציגה את היום החדש. המילה still במשפט הבא מראה שהשעה נשארה כפי שהייתה."],
      ["גם אורח שמתראיין בטלפון חייב בתג מבקר.", 1, "do not need a visitor badge", "האורחים שמצטרפים בטלפון פטורים במפורש מהצורך בתג."],
    ],
  },
  {
    title: "בחירת סרטים לפסטיבל",
    text: "Each student voted for one film. Of the 30 students who voted, 18 chose the comedy. The final programme will be announced next week. Entry is free for students who show a school ID.",
    claims: [
      ["רוב המצביעים בחרו בסרט אחר.", 1, "18 chose the comedy", "מחצית מ־30 היא 15. הקומדיה קיבלה יותר ממחצית הקולות, ולכן לכל שאר האפשרויות יחד נותרו רק 12."],
      ["הקומדיה תוקרן בפסטיבל.", 2, "will be announced next week", "ההצבעה מלמדת מה העדיפו המשתתפים בה. אין הבטחה שהמארגנים יקרינו את הסרט המוביל."],
      ["תלמידה שתציג תעודת תלמיד תוכל להיכנס בחינם.", 0, "free for students who show a school ID", "התלמידה עומדת בתנאי שנכתב. אין צורך לנחש מה מחיר הכניסה למבקר אחר."],
    ],
  },
];

function EvidenceCheck({ claim, number }: { claim: Claim; number: number }) {
  const [choice, setChoice] = useState<number>();
  const [statement, verdict, evidence, explanation] = claim;
  return <fieldset className={styles.claim}>
    <legend>{number}. {statement}</legend>
    <div className={styles.options}>
      {outcomes.map((label, i) => <button type="button" key={label}
        aria-pressed={choice === i} onClick={() => setChoice(i)}>{label}</button>)}
    </div>
    <div role="status" aria-atomic="true">
      {choice !== undefined && <p className={styles.feedback}>
        <strong>{choice === verdict ? "נכון" : "נבדוק שוב"} · {outcomes[verdict]}</strong>
        <q lang="en" dir="ltr">{evidence}</q>
        {explanation}
      </p>}
    </div>
  </fieldset>;
}

export function NoticeLab() {
  return <section onFocus={revealControl} id="notice-lab" aria-labelledby="notice-heading">
    <h2 id="notice-heading">מה כתוב ומה רק נדמה לנו?</h2>
    <p>בכל הודעה דמיונית נסו למצוא מילים שמוכיחות או סותרות כל טענה. אם שתי האפשרויות עדיין פתוחות, בחרו ״חסר מידע״. אחרי כל בחירה יופיע הסבר.</p>
    {notices.map(({ title, text, claims }) => <div key={title}>
      <h3>{title}</h3>
      <p lang="en" dir="ltr" className={styles.passage}>{text}</p>
      {claims.map((claim, i) => <EvidenceCheck key={claim[0]} claim={claim} number={i+1} />)}
    </div>)}
  </section>;
}
