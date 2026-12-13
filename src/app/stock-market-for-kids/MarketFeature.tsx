import Link from "next/link";
import { arrowOf, localePath, type Locale } from "@/lib/i18n/config";
import { lessons, marketPath } from "@/lib/learning/lemonade";
import s from "./lesson.module.css";

export function MarketFeature({ locale }: { locale: Locale }) {
  const t = lessons[locale];
  return (
    <Link href={localePath(locale, marketPath)} className={s.feature}>
      <img src="/lemonade/kidwave01.svg" alt="" width="112" height="128" />
      <div><h2>{t.title}</h2><p>{t.blurb}</p></div>
      <span>{t.start} {arrowOf(locale)}</span>
    </Link>
  );
}
