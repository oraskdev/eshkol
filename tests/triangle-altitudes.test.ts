import { expect, it } from "vitest";
import sheets from "../src/lib/learning/worksheet-index.json";
import answers from "../src/lib/learning/worksheet-answers.json";
import lessons from "../src/lib/learning/additional-lessons.json";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";

const slug = "triangle-altitudes";
const sheet = sheets.find(row => row.slug === slug)!;
const tasks = answers[slug];

it("keeps the exterior altitude exercise attached to its own age band and geometry lesson", () => {
  expect(sheet.topic).toBe("triangle-area-half-rectangle");
  expect(sheet.level).toBe("העמקה");
  const lesson = lessons.find(row => row.slug === sheet.topic)!;
  expect(sheet.band).toBe("ד׳–ו׳");
  expect(lesson.band).toBe(sheet.band);
  expect(lesson.subject).toBe("גאומטריה");
  expect(findTeachingSource(slug, sheet.topic)?.issuer).toBe("OpenStax");
  expect(measurementRevisions["/worksheets/" + slug]).toBeTruthy();
  expect(measurementRevisions["/learn/" + sheet.topic]).toBeTruthy();
  expect(sheet.preview).toBe(tasks[0].prompt);
  expect(new Set(tasks.map(t => t.prompt)).size).toBe(3);
});

it("checks the four answers from coordinates and the perpendicular distance to the sloping line", () => {
  const [width, extra, y] = sheet.method.match(/\d+/g)!.map(Number);
  const x = width + extra;
  const side = Math.hypot(extra, y);
  expect(tasks[0].prompt).toContain(side + " ס״מ");
  expect(tasks[0].answer).toContain(y + " ס״מ");
  const area = x * y / 2 - extra * y / 2;
  expect(tasks[1].answer).toContain(area + " סמ״ר בשתי הדרכים.");
  // Line BC has equation y·X − extra·Y − y·width = 0.
  const distance = Math.abs(y * width) / side;
  expect(tasks[1].answer).toContain("ב. " + distance + " ס״מ.");
  expect(tasks[2].prompt).toContain("שש משבצות שמאלה");
  expect(tasks[2].answer).toContain((x - 6) + " ס״מ");
  expect(tasks[2].answer).toContain((width * y / 2) + " סמ״ר");
});
