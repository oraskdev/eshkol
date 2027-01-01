import { expect, it } from "vitest";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";

it("offers the exterior-height exercise in the six mixed Hebrew collections for grades 4–6", () => {
  const entries = worksheetEntries();
  const paths = [];
  for (const { grade, subject, path } of gradeSubjectPages()) {
    const sheets = gradeSubjectSheets(grade.band, subject.label, entries);
    const triangle = sheets.find(sheet => sheet.slug === "triangle-altitudes");
    if (!triangle) continue;
    expect(triangle.topic).toBe("triangle-area-half-rectangle");
    expect(triangle.levels).toEqual(["העמקה"]);
    expect(sheets.some(sheet => sheet.levels.length === 4)).toBe(true);
    expect(sheets.every(sheet => !sheet.lang && [1, 4].includes(sheet.levels.length))).toBe(true);
    expect(measurementRevisions[path]).toBeTruthy();
    paths.push(path);
  }
  expect(paths.sort()).toEqual([4, 5, 6].flatMap(grade =>
    ["geometry", "math"].map(subject => `/worksheets/grades/${grade}/${subject}`),
  ));
});
