import { localePath, type Locale } from "@/lib/i18n/config";
import type { activities } from "@/lib/editorial/news-activities";
import { newsSkills } from "@/lib/editorial/news-skills";
import styles from "./NewsEvidence.module.css";

const labels = {
  he: ["פעילויות לפי מיומנות", "בחרו מיומנות, נסו לפתור דוגמה דמיונית והמשיכו לכתבה.", "פתרון והסבר"],
  en: ["Activities by skill", "Choose a skill, try a fictional example, then explore a story.", "Show the reasoning"],
  ar: ["أنشطة حسب المهارة", "اختر مهارة وحاول حلّ مثال افتراضي ثم انتقل إلى أحد الأخبار.", "الحلّ والتفسير"],
  ru: ["Задания по навыкам", "Выберите навык, разберите вымышленный пример и перейдите к статье.", "Решение с пояснением"],
};

type Activity = (typeof activities)[number];

export function SkillJump({ locale }: { locale: Locale }) {
  return <a className={styles.jump} href="#news-skills">{labels[locale][0]}</a>;
}

export function NewsSkills({ locale, available }: { locale: Locale; available: Activity[] }) {
  if (!available.length) return null;
  const [heading, intro, solution] = labels[locale];
  const links = (items: Activity[]) => <ul className={styles.matches}>
    {items.map(({slug, anchor, title}) => (
      <li key={slug}><a href={localePath(locale, "/news/" + slug) + "#" + anchor}>{title[locale]}</a></li>
    ))}
  </ul>;
  const other = available.filter(item => !newsSkills.some(skill => skill.anchors.includes(item.anchor)));
  return <section aria-labelledby="news-skills" className={styles.skills}>
    <h3 id="news-skills" tabIndex={-1}>{heading}</h3>
    <p>{intro}</p>
    {newsSkills.map(({ anchors, copy }) => {
      const items = available.filter(item => anchors.includes(item.anchor));
      if (!items.length) return null;
      const [skill, problem, answer] = copy[locale];
      return <details key={anchors[0]}>
        <summary>{skill} <bdi>({items.length})</bdi></summary>
        <p>{problem}</p>
        <details>
          <summary>{solution} · {skill}</summary>
          <p>{answer}</p>
        </details>
        {links(items)}
      </details>;
    })}
    {other.length > 0 && links(other)}
  </section>;
}
