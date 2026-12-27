"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import choices from "./AudienceLab.module.css";
import styles from "./ComparisonLab.module.css";

const copy = {
  he: {
    title: "האם כל צפייה היא קורא חדש?",
    intro: "בדוגמה דמיונית נועה פתחה שני דפים באתר הכיתה. סמי פתח דף אחד. נועה חזרה למחרת ופתחה שלושה דפים בביקור חדש. כל פתיחת דף נספרת, גם כשקוראים אותו שוב. כל קורא נספר פעם אחת בשני הימים יחד.",
    label: "מה קרה אחר כך?", choices: ["ללא שינוי", "נועה פתחה עוד דף באותו ביקור", "סמי חזר לביקור חדש ופתח דף", "יעל נכנסה לראשונה ופתחה דף"],
    views: "צפיות בדפים", sessions: "ביקורים", users: "משתמשים שונים",
    notes: ["לנועה שני ביקורים ולסמי ביקור אחד.", "רק מספר הצפיות גדל. נועה עדיין באותו ביקור.", "נוסף ביקור. סמי כבר נכלל בספירת המשתמשים.", "יעל מוסיפה צפייה, ביקור ומשתמשת חדשה."],
    task: "האם שבע צפיות וארבעה ביקורים מספיקים כדי לדעת כמה קוראים היו?",
    answer: "לא. גם כשסמי חוזר וגם כשיעל מצטרפת מתקבלים אותם מספרי צפיות וביקורים. רק במקרה השני מספר הקוראים גדל משניים לשלושה.",
    link: "חזרו לדיווח של מרקט. מספר המשתמשים צמח ב־57.2% ומספר הצפיות ב־27.2%. לכל אחוז יש בסיס אחר. בלי נתוני השנה הקודמת אי אפשר לדעת איזה מספר גדל יותר ביחידות.",
  },
  en: {
    title: "Does every view mean a new reader?",
    intro: "Imagine Noa opens two pages on a class website. Sami opens one. The next day Noa returns for a new session and opens three pages. Count every page opening, including repeats. Count each reader once across both days.",
    label: "What happens next?", choices: ["No change", "Noa opens another page in the same session", "Sami returns for a new session and opens one page", "Yael visits for the first time and opens one page"],
    views: "Page views", sessions: "Sessions", users: "Distinct users",
    notes: ["Noa has two sessions and Sami has one.", "Only views increase. Noa is still in the same session.", "One more session. Sami was already counted as a user.", "Yael adds one view, one session and one new user."],
    task: "Do seven views and four sessions tell us how many readers visited?",
    answer: "No. Sami returning and Yael joining give the same views and sessions. Only Yael changes the reader count from two to three.",
    link: "Back at Marquette, users grew by 57.2% and views by 27.2%. Each rate has its own starting count. Without last year’s counts we cannot tell which increased by more in absolute numbers.",
  },
  ar: {
    title: "هل تعني كل مشاهدة وجود قارئ جديد؟",
    intro: "لنتخيّل أن نوا فتحت صفحتين في موقع الصف وفتح سامي صفحة واحدة. في اليوم التالي عادت نوا في زيارة جديدة وفتحت ثلاث صفحات. نحسب كل فتح لصفحة حتى لو تكرّر، ونحسب كل قارئ مرة واحدة خلال اليومين معًا.",
    label: "ماذا حدث بعد ذلك؟", choices: ["لا تغيير", "فتحت نوا صفحة أخرى في الزيارة نفسها", "عاد سامي في زيارة جديدة وفتح صفحة", "زارت ياعيل الموقع لأول مرة وفتحت صفحة"],
    views: "مشاهدات الصفحات", sessions: "الزيارات", users: "المستخدمون المختلفون",
    notes: ["لنوا زيارتان ولسامي زيارة واحدة.", "زاد عدد المشاهدات فقط. ما زالت نوا في الزيارة نفسها.", "أُضيفت زيارة واحدة. سبق أن حسبنا سامي ضمن المستخدمين.", "أضافت ياعيل مشاهدة وزيارة ومستخدمة جديدة."],
    task: "هل تكفي سبع مشاهدات وأربع زيارات لمعرفة عدد القراء؟",
    answer: "لا. عودة سامي وانضمام ياعيل تعطيان العدد نفسه من المشاهدات والزيارات. يرتفع عدد القراء من اثنين إلى ثلاثة في حالة ياعيل وحدها.",
    link: "في تقرير ماركيت زاد عدد المستخدمين بنسبة 57.2% وعدد المشاهدات بنسبة 27.2%. لكل نسبة قيمة أساس مختلفة. من دون أعداد السنة الماضية لا نعرف أي الزيادتين أكبر بالعدد.",
  },
  ru: {
    title: "Каждый просмотр означает нового читателя?",
    intro: "Представьте, что Ноа открыла две страницы сайта класса, а Сами одну. На следующий день Ноа вернулась и за новый сеанс открыла три страницы. Считайте каждое открытие страницы, включая повторы. Каждого читателя за оба дня учитывайте один раз.",
    label: "Что произошло дальше?", choices: ["Без изменений", "Ноа открыла ещё страницу в том же сеансе", "Сами вернулся и открыл страницу в новом сеансе", "Яэль впервые зашла на сайт и открыла страницу"],
    views: "Просмотры страниц", sessions: "Сеансы", users: "Разные пользователи",
    notes: ["У Ноа два сеанса, у Сами один.", "Выросло только число просмотров. Сеанс Ноа продолжается.", "Добавился сеанс. Сами уже учтён среди пользователей.", "Яэль добавила один просмотр, один сеанс и одного пользователя."],
    task: "Можно ли по семи просмотрам и четырём сеансам определить число читателей?",
    answer: "Нет. Возвращение Сами и первый визит Яэль дают одинаковые числа просмотров и сеансов. Только при появлении Яэль число читателей растёт с двух до трёх.",
    link: "В отчёте Маркетт число пользователей выросло на 57,2%, а просмотров на 27,2%. У каждого процента своя база. Без чисел за прошлый год нельзя определить, какой прирост больше в абсолютных единицах.",
  },
};

export function AudienceLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [choice, setChoice] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  // Each alternative extends the same three fictional sessions independently.
  const sessions = [
    { reader: "Noa", views: 2 },
    { reader: "Sami", views: 1 },
    { reader: "Noa", views: choice === 1 ? 4 : 3 },
  ];
  if (choice >= 2) sessions.push({ reader: choice === 2 ? "Sami" : "Yael", views: 1 });
  return (
    <section className={styles.lab} id="audience-lab">
      <h2>{t.title}</h2>
      <p>{t.intro}</p>
      <fieldset className={choices.scenarios} disabled={!ready}>
        <legend>{t.label}</legend>
        {t.choices.map((label, i) => (
          <label key={i}>
            <input type="radio" checked={choice === i} name="audience-scenario"
              value={i} onChange={() => setChoice(i)} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <output aria-live="polite" aria-atomic="true">
        <span>{t.views}<bdi>{sessions.reduce((sum, row) => sum + row.views, 0)}</bdi></span>
        <span>{t.sessions}<bdi>{sessions.length}</bdi></span>
        <span>{t.users}<bdi>{new Set(sessions.map(row => row.reader)).size}</bdi></span>
        <span>{t.notes[choice]}</span>
      </output>
      <details><summary>{t.task}</summary><p>{t.answer}</p><p>{t.link}</p></details>
    </section>
  );
}
