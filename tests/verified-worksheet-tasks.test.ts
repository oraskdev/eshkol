import { expect, it } from "vitest";
import { hasVerifiedWorksheetTask } from "../src/lib/editorial/verified-worksheet-tasks";
import answers from "../src/lib/learning/worksheet-answers.json";

const slug = "puppet-door-words";
const first = answers[slug][0];

it("binds each print review to the exact worksheet, prompt, solution and reasoning", () => {
  expect(hasVerifiedWorksheetTask(slug, first)).toBe(true);
  expect(hasVerifiedWorksheetTask("unreviewed-copy", first)).toBe(false);
  for (const field of ["prompt", "answer", "why"] as const) {
    expect(hasVerifiedWorksheetTask(slug, { ...first, [field]: first[field] + " תיקון" })).toBe(false);
  }
});

it("matches the seven newer reviews to 70 distinct print receipts and their current tasks", async()=>{
  const {readFileSync}=await import("node:fs");
  const {default:reviews}=await import("../content/completion/verified-worksheet-tasks.json");
  const files=["one-length-measurement","two-length-measurement","three-length-measurement","four-holidays","four-pictograms","four-budget","five-area"];
  const seen=new Set<string>();
  for(const name of files){
    const file="grade-"+name+"-live.json";
    const review=reviews.find(r=>r.receipt===file)!;
    const receipt=JSON.parse(readFileSync("content/completion/"+file,"utf8"));
    expect(receipt.render.release).toBe(review.release);
    expect(receipt.render.status).toBe("live");
    for(const {slug,pages,watermarks} of receipt.signedPDFs){
      expect(watermarks).toBe(pages);
      expect(receipt.qrFooters.filter((f:{url:string})=>f.url.endsWith("/worksheets/"+slug))).toHaveLength(pages);
      const tasks=answers[slug as keyof typeof answers];
      expect(tasks).toHaveLength(4);
      expect(tasks.every(task=>hasVerifiedWorksheetTask(slug,task))).toBe(true);
      seen.add(slug);
    }
  }
  expect(seen.size).toBe(70);
});
