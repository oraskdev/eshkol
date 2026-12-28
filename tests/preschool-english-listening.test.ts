import { expect, it } from "vitest";
import { resources } from "../src/lib/learning/catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { matchWorksheet, worksheetEntries, worksheetSourcesForBand } from "../src/lib/learning/worksheet-filters";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import answers from "../src/lib/learning/worksheet-answers.json";
import questions from "../src/lib/learning/additional-questions.json";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";

// Expected outcomes derived from the spoken cues, in order of presentation.
const outcomes = {
  "en-entrance-door": [/כחולה/, /מחכים.*מעבירים.*כחולה/, /מחוץ.*אדומה/, /מחוץ.*כחולה.*Come in/],
  "en-orders-clap": [/מחיאת כף אחת/, /שתי מחיאות.*קפיצת.*אחת/, /למחוא.*אחת/, /אחת ושתי קפיצות/],
  "en-people-bear": [/דוב יושב.*שועל.*זקוף/, /שניהם.*שטוחים/, /שועל עומד.*דוב יושב/, /Bear, stand.*רק את הדוב/],
  "en-place-toy": [/על מושב הכיסא/, /מתחת לכיסא/, /אל מתחת לשולחן/, /לכיסא.*on the table/],
  "en-time-song": [/מיאו/, /חתול.*כלב/, /ציור החתול/, /Now, a duck song/],
  "en-lost-hat": [/שני האדומים/, /אדום.*כוכב.*כחול.*נשאר/, /אדום עם הלב/, /אין.*כחול עם לב/],
  "en-contrast-balls": [/בקטן.*שני/, /גדול.*פסים.*קטן.*פסים/, /גדול עם הפסים.*בגודל.*בדוגמה/, /שני הקטנים.*בלי פסים/],
  "en-choice-fruit": [/תפוח האדום.*תפוח הירוק/, /תפוח הירוק.*נשאיר.*אגס/, /מוציאים.*תפוח.*מכניסים.*אגס הירוק/, /תפוח האדום.*green apple/],
  "en-missing-picnic": [/לא יודעים.*Where/, /בגן.*בחוף.*שני/, /לעץ שבגן/, /By the swing/],
  "en-evidence-pet": [/אוזן.*כלב/, /עין.*חתול/, /^לא.*לחקות/, /בילד.*לשאול.*מי נבח/],
};
const band = "גן 5–6";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const slugs = Object.keys(outcomes) as (keyof typeof outcomes)[];
const topics = resources.filter(r => r.slug.startsWith("preschool-english-"));
const papers = worksheets.filter(w => w.topic.startsWith("preschool-english-"));

it("preserves all ten English URLs at every level only for ages five to six", () => {
  expect(papers.map(p => p.slug).sort()).toEqual([...slugs].sort());
  const rows = worksheetEntries(papers, topics);
  for (const age of [band, "גן 4–5", "א"]) {
    for (const level of ["", ...levels]) {
      const selected = rows.filter(r => matchWorksheet(r, { band: age, level, subject: "אנגלית" }));
      expect(selected.map(r => r.slug).sort()).toEqual(age === band ? [...slugs].sort() : []);
    }
  }
  expect([...worksheetSourcesForBand(rows, topics, band).keys()]).toEqual(["אנגלית"]);
  expect(rows.every(r => r.band === band && r.lang === undefined && /[א-ת]/u.test(r.title))).toBe(true);
});

it("checks each cue against the response and keeps age-specific lesson sources and revision dates", () => {
  const prompts = new Set<string>();
  expect(topics).toHaveLength(2);
  for (const topic of topics) {
    expect(topic).toMatchObject({ band, subject: "אנגלית" });
    expect(papers.filter(w => w.topic === topic.slug)).toHaveLength(5);
    expect(measurementRevisions["/learn/" + topic.slug]).toBeTruthy();
  }
  expect(questions["preschool-english-actions"][1]).toBe("פותחים את הספר");
  expect(questions["preschool-english-clues"][1]).toBe("שניים");
  for (const slug of slugs) {
    const paper = papers.find(w => w.slug === slug)!;
    expect(paper.subjects).toEqual(["אנגלית"]);
    expect(findTeachingSource(slug)).toMatchObject({ lesson: paper.topic, issuer: "British Council Singapore" });
    expect(measurementRevisions["/worksheets/" + slug]).toBeTruthy();
    expect(paper.stages?.map(t => t.level)).toEqual(levels);
    expect(paper.stages?.map(t => t.prompt)).toEqual(answers[slug].map(t => t.prompt));
    answers[slug].forEach((a, i) => {
      prompts.add(a.prompt);
      expect(a.answer).toMatch(outcomes[slug][i]);
      expect(a.why.trim().length).toBeGreaterThan(15);
    });
  }
  expect(prompts.size).toBe(40);
});
