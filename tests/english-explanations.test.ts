import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { EnglishExample } from "../src/components/learning/EnglishExample";
import { allResources, findResource } from "../src/lib/learning/catalog";
import { englishExplanations } from "../src/lib/learning/english-explanations";
import { explanations } from "../src/lib/learning/explanations";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";

const editorialAnswers = {
  "english-a-an": "an",
  "some-any-context": "any",
  "english-demonstratives": "These",
  "there-is-are": "is",
  "english-prepositions-place": "in",
  "imperative-recipe": "Shuffle",
  "irregular-past-timeline": "gave",
  "present-progressive-now": "is",
  "possessive-pronouns": "mine",
  "whose-vs-who": "Whose",
};

const grammarAnswers = {
  ...editorialAnswers,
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
  "english-time-invitations": "on",
  "compare-partitive-measures": "two slices of bread",
  "english-workshop-entrance": "a pencil",
  "english-workshop-orders": "Wash the brush.",
  "english-plural-s-es-ies-spelling": "trays",
  "english-articles-a-an-the": "the",
  "english-possessive-apostrophe": "the girls’ boat",
  "en-much-or-many": "many",
  "en-there-was-there-were": "were",
  "english-directions": "Turn left.",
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
  "past-english": "Did Dan take a video?",
  "en-ed-endings": "needed",
  "english-first-second-conditional": "had",
  "en-will-or-going-to": "We are going to make a sign.",
  "english-phrasal-verb-particle": "Please pick it up.",
  "en-its-or-it-is": "It’s just finished its lunch.",
  "english-subject-object-questions": "Who did Rami thank?",
  "en-question-tags-auxiliary": "didn’t she?",
  "english-past-continuous-interrupted": "Maya was drawing when the phone rang.",
  "en-for-or-since-duration": "for",
  "en-adjective-order": "a large blue wooden chair",
  "en-relative-who-which-that": "who",
  "en-scanning-details": "Room 21",
  "en-email-sign-off": "Best regards,",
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

const soundChecks = {
  "en-ch-digraph": "peach",
  "en-th-two-sounds": "then",
  "en-silent-letters": "knee",
};

const answers = {
  ...soundChecks,
  ...middleSchoolAnswers,
  ...workshopAnswers,
};

it.each(Object.entries(answers))("keeps %s age-matched with a separate answer and readable English", (slug, answer) => {
  const editorial = Object.hasOwn(editorialAnswers, slug);
  const lesson = editorial ? findResource(slug) : allResources().find(item => item.slug === slug);
  if (editorial) expect(measurementRevisions["/learn/" + slug]).toMatch(/^2027-01-01T/);
  expect(lesson).toMatchObject({ band: Object.hasOwn(middleSchoolAnswers, slug) ? "ז׳–ט׳" : "ד׳–ו׳", subject: "אנגלית" });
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

it.each(Object.entries(answers))("offers two distinct choices and a retry hint for %s", (slug, answer) => {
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

it("links all three pronunciation checks in a cycle", () => {
  const sounds = Object.keys(soundChecks);
  sounds.forEach((slug, index) => {
    expect(englishExplanations[slug].companion?.slug).toBe(sounds[(index + 1) % sounds.length]);
  });
});

const elementaryLocalized = [
  ["ar-en-wh-question-words", "ar", "When", "Where"],
  ["ru-eng-present-simple-he-she-it", "ru", "watches", "watch"],
  ["ru-eng-articles-a-and-the", "ru", "the", "a"],
] as const;

const localizedChecks = [
  ...elementaryLocalized,
  ["ar-en-passive-voice", "ar", "was designed", "were designed"],
  ["ru-eng-past-simple-ed-did", "ru", "help", "helped"],
  ["ru-eng-irregular-verbs-three-forms", "ru", "written", "wrote"],
  ["ru-eng-present-perfect-or-past-simple", "ru", "published", "has published"],
  ["ru-eng-opinion-paragraph-reasons", "ru", "We could collect rainwater for the trees.", "The trees would give us more shade."],
  ["ru-eng-false-friends-russian", "ru", "magazine", "shop"],
  ["ru-eng-bilingual-dictionary-reverse", "ru", "light", "bright"],
  ["ru-eng-phrasal-verbs-whole-meaning", "ru", "turn it down", "turn down it"],
] as const;

it.each(localizedChecks)("keeps the worked check in the lesson language for %s", (slug, lang, answer, alternative) => {
  const lesson = allResources().find(r => r.slug === slug);
  expect(lesson).toMatchObject({ subject: "אנגלית", band: elementaryLocalized.some(([id]) => id === slug) ? "ד׳–ו׳" : "ז׳–ט׳", lang });
  const example = englishExplanations[slug];
  expect(example).toMatchObject({ lang, answer, choice: { alternative } });
  expect(explanations[slug]).toBe(example);
  expect(example.steps).toHaveLength(3);
  expect(example.choice?.hint).toMatch(lang === "ru" ? /[а-я]/i : /[ء-ي]/);
  expect(measurementRevisions["/learn/" + slug]).toMatch(/^2027-01-01T/);
  const markup = renderToStaticMarkup(createElement(EnglishExample, { example }));
  expect(markup).toContain(lang === "ru" ? 'lang="ru" dir="ltr"' : 'lang="ar" dir="rtl"');
  expect(markup).toContain(lang === "ru" ? 'aria-label="Выбор ответа"' : 'aria-label="اختر إجابة"');
  expect(markup).not.toMatch(/[א-ת״]/u);
  expect(markup.match(/aria-pressed="false"/g)).toHaveLength(2);
  expect(markup).toContain('<bdi lang="en" dir="ltr">' + answer + '</bdi>');
  expect(markup.split("<details>")[1]).toContain("<strong>" + answer + "</strong>");
  if (example.companion) {
    expect(englishExplanations[example.companion.slug].lang).toBe(lang);
    expect(example.companion.slug).not.toBe(slug);
  }
});

const transferChecks = [
  ["english-present-simple-vs-continuous", "ה׳–ז׳", "he", "is taking", "takes"],
  ["english-irregular-past-vowel-groups", "ה׳–ז׳", "he", "swam", "swum"],
  ["english-as-as-equal-comparison", "ה׳–ז׳", "he", "as heavy as", "heavier than"],
  ["ru-eng-bagrut-sq3r-reading", "ט׳–י״ב", "ru", "How is rain collected?", "Who bought the barrel?"],
  ["ru-eng-reading-reference-questions", "ט׳–י״ב", "ru", "the visitors", "the tickets"],
  ["ru-eng-summary-own-words", "ט׳–י״ב", "ru", "A short tablet loan let pupils work on films at home.", "The lab gave every pupil a tablet to keep."],
  ["english-listen-and-act", "א׳–ג׳", "he", "Touch your ears.", "Clap."],
  ["english-listen-for-clues", "א׳–ג׳", "he", "The green kite.", "The blue kite."],
  ["english-comparative-superlative", "ב׳–ו׳", "he", "shortest", "shorter"],
  ["english-silent-e-long-vowel", "ב׳–ו׳", "he", "bike", "bit"],
  ["ru-eng-plural-nouns-s-es", "ג׳–ה׳", "ru", "three buses", "three buss"],
  ["ru-eng-question-words-wh", "ג׳–ה׳", "ru", "Who", "When"],
  ["preschool-english-actions", "גן 5–6", "he", "Nod.", "Wave."],
  ["preschool-english-clues", "גן 5–6", "he", "A white dog.", "A white cat."],
  ["english-reported-speech-backshift", "י׳–י״ב", "he", "Dan said he needed a lift.", "Dan said I needed a lift."],
  ["english-notice-inference", "י׳–י״ב", "he", "It applied before the deadline.", "It will get an interview."],
  ["ru-eng-bagrut-modules-a-to-g", "י׳–י״ב", "ru", "Module E reading", "Five reading tasks"],
  ["ru-eng-oral-bagrut-project", "י׳–י״ב", "ru", "I wanted to check the exact words later.", "I recorded them on Monday."],
  ["grade-three-english-read-short-notices", "ג׳", "he", "In the bag.", "On the desk."],
  ["english-there-is-first-mention", "ג׳–ה׳", "he", "There are", "There is"],
  ["play-english-23", "גן 2–3", "he", "Close.", "Open."],
  ["play-english-34", "גן 3–4", "he", "Down.", "Up."],
  ["play-english-45", "גן 4–5", "he", "The red square.", "The red circle."],
  ["ar-en-capital-small-letters", "גן 5–6", "ar", "m", "n"],
  ["grade-four-english-read-for-evidence", "ד׳", "he", "She finds the key under a scarf.", "She opens a drawer."],
  ["english-skimming-for-main-idea", "ו׳–ח׳", "he", "Welcoming new classmates", "Drawing a classroom map"],
  ["colors-in-context-grade-1", "א׳–ג׳", "he", "The red bag.", "The green bag."],
] as const;

it.each(transferChecks)("checks %s against its reviewed subject, audience and answer", (slug, band, lang, answer, alternative) => {
  const lesson = findResource(slug);
  expect(lesson).toMatchObject({ band, subject: "אנגלית" });
  expect(lesson?.lang ?? "he").toBe(lang);
  const example = englishExplanations[slug];
  expect(explanations[slug]).toBe(example);
  expect(example.lang ?? "he").toBe(lang);
  expect(example).toMatchObject({ answer, choice: { alternative } });
  expect(example.choice?.hint).toBeTruthy();
  expect(example.steps).toHaveLength(3);
  expect(measurementRevisions["/learn/" + slug]).toBeTruthy();
  const html = renderToStaticMarkup(createElement(EnglishExample, { example }));
  expect(html).not.toContain("״");
  expect(html).toContain('<bdi lang="en" dir="ltr">');
  if (example.companion) {
    const next = findResource(example.companion.slug);
    expect(next).toMatchObject({ band, subject: "אנגלית" });
    expect(next?.lang ?? "he").toBe(lang);
    expect(example.companion.slug).not.toBe(slug);
    expect(englishExplanations[example.companion.slug].choice).toBeDefined();
  }
});
