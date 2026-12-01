"use client";

import { useEffect, useRef, useState } from "react";

const chapters = [
  { label: "פרופיל אישי", title: "פותחים ורואים שם מוכר.", text: "לכל ילד וילדה יש פרופיל אישי על שמם. המשפחה נכנסת בהזמנה, בוחרת שם פרטי או כינוי, והילדים חוזרים בכל פעם למקום שבו עצרו." },
  { label: "התקדמות אישית", title: "עוד משחק. עוד מדליה.", text: "כוכבים, משימות ומדליות נאספים בפרופיל של מי שהשיג אותם. הילד יכול לחזור לרגע שבו הצליח, וההורה יכול לראות את הדרך שעשה." },
  { label: "שיתוף עם הכיתה", title: "את הרגע הזה בא לי לשתף.", text: "כל מדליה מתחילה כפרטית. הילד בוחר אם להציג אותה לצד שמו בלוח הכיתה. אפשר להסיר אותה מתי שרוצים. נסו זאת עם המדליה של נועם בהדגמה." },
];

export function ProfileStory() {
  const container = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(0);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    const steps = Array.from(container.current?.querySelectorAll<HTMLElement>(".profile-chapter") ?? []);
    if (!steps.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * (window.innerWidth <= 700 ? 0.65 : 0.55);
      let current = 0;
      for (let i = 1; i < steps.length; i++) {
        if (steps[i].getBoundingClientRect().top <= line) current = i;
      }
      setStage(current);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <section id="personal" className="profile-story" ref={container} aria-labelledby="profile-heading">
    <header className="story-heading"><p className="folio-label">הפרופיל האישי</p>
      <h2 id="profile-heading">איך זה נראה <em>מהצד של הילד?</em></h2>
    </header>
    <div className="story-spread">
      <div className="story-display" data-stage={stage}>
        <div className="demo-shell">
          <div className="demo-heading"><b dir="ltr">KitaAlef</b><span>פרופיל לדוגמה</span></div>
          <div className="demo-content" key={stage}>
            {stage === 0 && <><span className="demo-initial" aria-hidden>נ</span><strong>היי, נועם</strong><span>ברוכים הבאים לעולם שלך</span></>}
            {stage === 1 && <><span className="demo-star" aria-hidden>✦</span><strong>המדליה הראשונה שלי</strong><span>השלמתי את המשחק הראשון</span></>}
            {stage === 2 && <><span className="demo-star" aria-hidden>✦</span><strong>המדליה של נועם</strong>
              <span>{shared ? "המדליה מופיעה בלוח הכיתה" : "המדליה נשארת בפרופיל האישי"}</span></>}
          </div>
          <div className="demo-track" aria-hidden>{chapters.map((c, i) => <i key={c.label} data-on={i === stage} />)}</div>
        </div>
      </div>
      <div className="chapter-list">{chapters.map((c, i) => <article key={c.label} className="profile-chapter" data-current={stage === i}>
        <p className="folio-label">{c.label}</p><h3>{c.title}</h3><p className="chapter-copy">{c.text}</p>
        {i === 2 && <div className="demo-choice"><button type="button" className="demo-toggle" aria-pressed={shared} onClick={() => setShared(!shared)}>שיתוף עם הכיתה <i aria-hidden /></button>
          <span role="status">{shared ? "משותפת עם הכיתה בדוגמה" : "אישית בדוגמה"}</span>
        </div>}
      </article>)}</div>
    </div>
  </section>;
}
