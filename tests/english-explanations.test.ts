import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { EnglishExample } from "../src/components/learning/EnglishExample";
import { allResources } from "../src/lib/learning/catalog";
import { englishExplanations } from "../src/lib/learning/english-explanations";
import { explanations } from "../src/lib/learning/explanations";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";

const answers = {
  "english-phrasal-verb-particle": "Please pick it up.",
  "english-subject-object-questions": "Who did Rami thank?",
  "english-past-continuous-interrupted": "Maya was drawing when the phone rang.",
  "en-will-or-going-to": "We are going to make a sign.",
  "en-adjective-order": "a large blue wooden chair",
  "en-email-sign-off": "Best regards,",
  "en-scanning-details": "Room 21",
  "en-its-or-it-is": "It’s just finished its lunch.",
};

it.each(Object.entries(answers))("keeps %s age-matched with a separate answer and readable English", (slug, answer) => {
  const lesson = allResources().find(item => item.slug === slug);
  expect(lesson).toMatchObject({ band: "ז׳–ט׳", subject: "אנגלית" });
  expect(lesson?.lang ?? "he").toBe("he");
  const example = englishExplanations[slug];
  expect(explanations[slug]).toBe(example);
  expect(example.steps).toHaveLength(3);
  expect(example.answer).toBe(answer);
  expect(Date.parse(measurementRevisions["/learn/" + slug]!)).toBeGreaterThanOrEqual(Date.parse("2026-12-31"));
  const html = renderToStaticMarkup(createElement(EnglishExample, {example}));
  const [prompt, key] = html.split("<details>");
  expect(prompt).toContain('id="worked-explanation"');
  expect(prompt).toContain('aria-labelledby="worked-title"');
  expect(prompt.match(/<li>/g)).toHaveLength(3);
  expect(prompt).not.toContain("״");
  expect(prompt).toContain('<bdi lang="en" dir="ltr">');
  expect(key).toContain('<p dir="ltr" lang="en"><strong>' + answer + "</strong>");
  expect(key).toContain("<summary>");
  expect(key).toContain(example.reason.split("״")[0]);
});

it("gives each English lesson an independent problem and transfer question", () => {
  const items = Object.values(englishExplanations);
  const tasks = items.flatMap(item => [item.problem, item.check]);
  expect(new Set(tasks).size).toBe(tasks.length);
});
