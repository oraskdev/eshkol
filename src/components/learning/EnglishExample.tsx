import { practiceLabels } from "./english-practice-labels";
import Link from "next/link";
import { EnglishChoice } from "./EnglishChoice";
import type { EnglishExample as Example } from "@/lib/learning/english-explanations";
import styles from "./EnglishExample.module.css";

// The quoted English runs include their own punctuation and fill-in blanks.
function bilingual(text: string) {
  return text.split(/(״[^״]+״)/u).map((part, index) => index % 2
    ? <bdi lang="en" dir="ltr" key={index}>{part.slice(1, -1)}</bdi>
    : part);
}

export function EnglishExample({ example }: { example: Example }) {
  const lang = example.lang ?? "he";
  const labels = practiceLabels[lang];
  return (
    <section id="worked-explanation" tabIndex={-1} lang={lang} dir={lang === "ru" ? "ltr" : "rtl"}
      className={`resource-preview ${styles.example}`} aria-labelledby="worked-title">
      <h2 id="worked-title">{bilingual(example.title)}</h2>
      <p>{bilingual(example.problem)}</p>
      <ol>{example.steps.map(step => <li key={step}>{bilingual(step)}</li>)}</ol>
      <h3>{labels.check}</h3>
      <p>{bilingual(example.check)}</p>
      {example.choice && <EnglishChoice lang={lang} key={example.check} answer={example.answer} choice={example.choice} />}
      <details>
        <summary>{labels.reveal}</summary>
        <p dir="ltr" lang="en"><strong>{example.answer}</strong></p>
        <p>{bilingual(example.reason)}</p>
      </details>
      {example.companion && (
        <p className={styles.companion}>
          {labels.more} –{" "}
          <Link href={"/learn/" + example.companion.slug + "#worked-explanation"} prefetch={false}>
            {example.companion.label}
          </Link>
        </p>
      )}
    </section>
  );
}
