import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { EnglishExample } from "../src/components/learning/EnglishExample";
import { allResources } from "../src/lib/learning/catalog";
import { englishExplanations } from "../src/lib/learning/english-explanations";
import { explanations } from "../src/lib/learning/explanations";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";

const grammarAnswers = {
  "en-can-for-ability": "Amir can dive.",
  "en-can-i-can-you-requests": "Can you hold the map?",
  "en-verb-es-spelling": "studies",
  "en-ing-form-spelling": "swimming",
  "en-frequency-words": "The gates are often open.",
  "en-object-pronouns": "us",
  "en-some-or-any": "any",
  "en-at-in-on-places-addresses": "on",
};

const workshopAnswers = {
  ...grammarAnswers,
  "english-workshop-lost": "E",
  "english-workshop-people": "Tom",
  "english-workshop-place": "box",
  "english-workshop-contrast": "blue",
  "english-workshop-choice": "Drama",
  "english-workshop-missing": "What time do we meet?",
  "english-workshop-time": "three",
  "english-workshop-evidence": "The grass is wet.",
};

const middleSchoolAnswers = {
  "en-should-advice": "shouldn't",
  "en-say-or-tell": "said",
  "english-experience-finished-time": "painted",
  "oral-history-event-before-reference": "had written",
  "english-stative-verbs-no-ing": "know",
  "en-present-passive-is-are": "is",
  "en-get-on-get-in-transport": "get on",
  "en-possessive-s-or-noun-noun": "bus stop",
  "en-main-idea-not-too-broad": "Saving water in the class garden",
  "en-email-subject-line": "Choir shirts – send sizes by Monday",
  "en-the-more-the-better": "The longer",
  "en-very-much-better-comparatives": "much",
  "en-future-time-clause-present": "opens",
  "en-unless-first-conditional": "press",
  "en-a-few-or-a-little": "a few",
  "en-zero-article-generalisations": "Pianos",
  "en-used-to-past-habits": "use to",
  "en-next-last-no-preposition": "last Friday",
};

const answers = {
  ...middleSchoolAnswers,
  ...workshopAnswers,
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
  expect(lesson).toMatchObject({ band: Object.hasOwn(workshopAnswers, slug) ? "ד׳–ו׳" : "ז׳–ט׳", subject: "אנגלית" });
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
  expect(key).toContain('<p dir="ltr" lang="en"><strong>' + renderToStaticMarkup(answer) + "</strong>");
  expect(key).toContain("<summary>");
  expect(key).toContain(example.reason.split("״")[0]);
});

it("gives each English lesson an independent problem and transfer question", () => {
  const items = Object.values(englishExplanations);
  const tasks = items.flatMap(item => [item.problem, item.check]);
  expect(new Set(tasks).size).toBe(tasks.length);
});

it.each([...Object.keys(workshopAnswers), ...Object.keys(middleSchoolAnswers)])("links %s to reciprocal practice in the same age band", slug => {
  const peers = Object.hasOwn(middleSchoolAnswers, slug) ? middleSchoolAnswers : workshopAnswers;
  const example = englishExplanations[slug];
  const next = example.companion!;
  expect(next.slug).not.toBe(slug);
  expect(Object.hasOwn(peers, next.slug)).toBe(true);
  expect(englishExplanations[next.slug].companion?.slug).toBe(slug);
  const html = renderToStaticMarkup(createElement(EnglishExample, { example }));
  expect(html).toContain('href="/learn/' + next.slug + '#worked-explanation"');
  expect(html).toContain(next.label);
});

it.each(Object.entries({ ...grammarAnswers, ...middleSchoolAnswers }))("offers two distinct choices and a retry hint for %s", (slug, answer) => {
  const example = englishExplanations[slug];
  const choice = example.choice!;
  expect(choice.alternative).not.toEqual(answer);
  expect(choice.hint).toMatch(/[א-ת]/);
  const html = renderToStaticMarkup(createElement(EnglishExample, { example }));
  const options = html.split('role="group"')[1].split('role="status"')[0];
  expect(options.match(/aria-pressed="false"/g)).toHaveLength(2);
  expect(options).toContain(">" + renderToStaticMarkup(choice.alternative) + "<");
  expect(options).toContain(">" + renderToStaticMarkup(answer) + "<");
  expect(options.indexOf(">" + renderToStaticMarkup(answer) + "<") < options.indexOf(">" + renderToStaticMarkup(choice.alternative) + "<")).toBe(choice.answerFirst);
});
