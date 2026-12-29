import { it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resources } from "../src/lib/learning/catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import questions from "../src/lib/learning/additional-questions.json";
import { FairBudget } from "../src/app/learn/[slug]/FairBudget";
import { available, checkBasket } from "../src/lib/learning/fair-budget";

it("links the fair activity to a grade four source and keeps the travel reserve separate", () => {
  const slug = "class-fair-budget";
  expect(resources.filter(row => row.slug === slug)).toMatchObject([{band: "ד", subject: "אוריינות פיננסית"}]);
  expect(findTeachingSource(slug)?.url).toBe("https://curriculum.gov.bc.ca/curriculum/mathematics/4/core");
  expect(measurementRevisions["/learn/"+slug]).toBe("2026-12-29");
  expect(available + 14 + 16 + 12).toBe(64);
  expect(questions[slug][1]).toBe((64 - 14 - 16 - 20) + " שקלים");
  const markup = renderToStaticMarkup(createElement(FairBudget));
  expect(markup.match(/aria-label="הוספת /g)).toHaveLength(3);
  expect(markup).toContain('aria-pressed="true">10');
  expect(markup).toContain('role="status"');
});

it("checks 240 baskets per group, including spare tickets, against the posted prices", () => {
  for (const [needed, minimum] of [[9, 21], [10, 22], [11, 25]]) {
    let best = Infinity;
    for (let a=0; a<=11; a++) for (let b=0; b<=4; b++) for (let c=0; c<=3; c++) {
      const tickets = a + 3*b + 5*c;
      const cost = 3*a + 7*b + 11*c;
      if (tickets >= needed) best = Math.min(best, cost);
      expect(checkBasket(needed, [a,b,c])).toEqual({
        tickets, cost, remaining: 22-cost, affordable: cost<=22, enough: tickets>=needed,
      });
    }
    expect(best).toBe(minimum);
  }
});
