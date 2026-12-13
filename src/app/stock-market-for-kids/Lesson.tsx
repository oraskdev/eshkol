import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { arrowOf, localePath, OG_LOCALE } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";
import { candle, chartPath, lessons, marketPath, prices } from "@/lib/learning/lemonade";
import { publicMetadata, SITE } from "@/lib/public-site";
import { Quiz } from "./Quiz";
import s from "./lesson.module.css";

export async function lessonMetadata(charts: boolean) {
  const locale = await getLocale();
  const t = lessons[locale];
  const path = localePath(locale, charts ? chartPath : marketPath);
  const meta = publicMetadata(path, (charts ? t.charts : t.title) + " | KitaAlef", charts ? t.intro : t.blurb);
  return { ...meta, openGraph: { ...meta.openGraph, locale: OG_LOCALE[locale] } };
}

function Chart({ labels }: { labels: string[] }) {
  // Keep time left-to-right in every language. The list carries the same prices for screen readers.
  const coords = prices.map((v,i) => [36 + 116*i, 192 - 22*v]);
  return (
    <figure className={s.graph}>
      <svg viewBox="0 0 420 218" aria-hidden="true" direction="ltr">
        {[2, 4, 5, 7].map(v => <path key={v} d={`M16 ${192-22*v}h388`} stroke="#c1d9e5" strokeDasharray="4 4" />)}
        <path d="M18 191H402l-8 -6m8 6 -8 6" fill="none" stroke="#425677" strokeWidth="2.5" />
        <polyline points={coords.map(c => c.join(",")).join(" ")} fill="none" stroke="#3053b0" strokeWidth="6" strokeLinejoin="round"/>
        {coords.map(([x,y],i) => <g key={x}>
          <circle cx={x} cy={y} r="20" fill="#ffdf69" stroke="#142746" strokeWidth="2.5"/>
          <text x={x} y={y+8} fill="#142746" textAnchor="middle" fontSize="23" fontWeight="800">{prices[i]}</text>
        </g>)}
      </svg>
      <ol>{labels.map(label => <li key={label}>{label}</li>)}</ol>
    </figure>
  );
}

export async function Lesson({ charts }: { charts: boolean }) {
  const locale = await getLocale();
  const t = lessons[locale];
  const title = charts ? t.charts : t.title;
  const schema = {
    "@context": "https://schema.org", "@type": "LearningResource", name: title,
    description: charts ? t.intro : t.blurb, inLanguage: locale, typicalAgeRange: "6-9",
    url: SITE + localePath(locale, charts ? chartPath : marketPath),
  };
  return (
    <SiteFrame>
      <article className={s.lesson}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g,"\\u003c") }} />
        <header className={s.hero}>
          <div>
            {charts && <Link href={localePath(locale,marketPath)}>{t.title}</Link>}
            <h1>{title}</h1><p>{charts ? t.intro : t.stand}</p>
          </div>
          <div className={s.art} aria-hidden="true">
            <img src="/lemonade/stand.svg" alt="" />
            <img src="/lemonade/kidshow01.svg" alt="" />
            <img src="/lemonade/lemon.svg" alt="" />
          </div>
        </header>
        {charts ? <>
          <Chart labels={t.points} />
          <p>{t.trace}</p>
          <section className={s.candle}>
            <div>
              <h2>{t.candle}</h2><p>{t.body}</p>
              <dl>{Object.values(candle).map((v,i) => <div key={v}><dt>{t.labels[i]}</dt><dd>{v}</dd></div>)}</dl>
            </div>
            <svg aria-hidden="true" direction="ltr" viewBox="0 0 104 200">
              <path d="M34 25V175" strokeWidth="5" stroke="#154641" strokeLinecap="round"/>
              <rect x="11" y="85" width="46" height="30" rx="4" fill="#27b98b" stroke="#154641" strokeWidth="3"/>
              {Object.values(candle).map(v => <g key={v}><path d={`M58 ${235-30*v}h10`} stroke="#264563" /><text x="74" y={242-30*v} fontSize="21" fontWeight="700" fill="#142746">{v}</text></g>)}
            </svg>
          </section>
        </> : <>
          <section>
            <h2>{t.share}</h2><p>{t.split}</p>
            <figure className={s.cards}>
              {[1,2,3,4].map(v => <img key={v} alt="" src="/lemonade/lemon.svg" width="96" height="84" />)}
              <figcaption>{t.cards}</figcaption>
            </figure>
          </section>
          <section className={s.story}>
            <div><h2>{t.trade}</h2><p>{t.deal}</p></div>
            <div><h2>{t.change}</h2><p>{t.risk}</p></div>
          </section>
        </>}
        <Quiz task={charts ? t.puzzle : t.exercise} yes={t.yes} retry={t.retry} />
        <p>{t.note}</p>
        <Link className={s.next} href={localePath(locale,charts ? marketPath : chartPath)}>{charts ? t.back : t.more} {arrowOf(locale)}</Link>
        <details><summary>{t.sources}</summary>
          <a href="https://www.investor.gov/introduction-investing/investing-basics/investment-products/stocks" lang="en">Investor.gov · Stocks</a>
          {charts && <a href="https://developers.google.com/chart/interactive/docs/gallery/candlestickchart" lang="en">Google Charts · Candlestick charts</a>}
        </details>
      </article>
    </SiteFrame>
  );
}
