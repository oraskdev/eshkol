import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const topic = "graphs-grade-two";
const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const bank: Record<string, {prompt:string; answer:string; why:string}[]> = read("worksheet-answers");
const sheets: {slug:string; topic:string; title:string; method:string; stages:{level:string; prompt:string}[]}[] = read("worksheet-index");
import { worksheetTable } from "../src/lib/learning/worksheet-tables";

// Reconstruct the chart rows independently of the answer bank. Each list of
// numbers below follows the order requested by the corresponding prompt.
const kites = 4 + (6 - 1) + 1;
const clouds = 7 - 3 - 2;
const tickets = 6 + 4 + 2;
const delivery = 4 * 3;
const start = 2 + 5;
const visit = [6 - 1, 2 + 1, 4];
const games = [4 + 6 + 2, 5 + 3 + 2];
const lanterns = sheets.find(x => x.slug === "chart-lanterns")!.method
  .split(".")[0].split("הוא ")[1].split(", ");
const count = (color: string) => lanterns.filter(x => x === color).length;
const red = count("אדום"), blue = count("כחול"), green = count("ירוק");
const cases: Record<string, [string,number[][],RegExp]> = {
  bakery: ["שיפון חיטה כוסמין", [[3],[5-2],[6-2-3],[5-2,2+2+3]],/נותרו/],
  kites: ["ירח דג כוכב", [[1],[4+2],[kites],[kites/2]],/לא/],
  rain: ["שמש גשם מעונן", [[3+2],[clouds],[clouds+2],[clouds+1+2-1]],/לא/],
  boats: ["נחל ברק גל", [[6],[4-2],[4+2],[tickets+1,2*6]],/לא/],
  mural: ["כחול צהוב לבן", [[4],[3+4],[5-4,4-3],[delivery]],/לא/],
  sprouts: ["ראשון שני שלישי", [[5],[5-3],[start],[12-start-3]],/טרם|זרעים/],
  museum: ["חלל ים קול", [[4],[6-2],[visit[0],visit[1],visit[0]-visit[1]],[visit[0]-4,4]],/נוסף|עוד/],
  bookshelf: ["טבע חידות אגדות", [[0],[5-0],[3,3+5+3],[]],/אי אפשר/],
  relay: ["קליעות מסירות דילוגים", [[6],[2],[6-3],[...games,games[0]-games[1]]],/נועה/],
  lanterns: ["ירוק כחול אדום", [[green],[blue+2],[red+1,blue,green+1],[]],/לא/],
};
it("publishes just the ten exact grade two statistics sheets with full scales and level-specific prompts",()=>{
  const items=worksheetEntries().filter(x=>x.topic===topic);
  expect(items.map(x=>x.slug).sort()).toEqual(Object.keys(cases).map(s=>"chart-"+s).sort());
  const prompts=new Set<string>();
  for(const item of items){
    expect(item.band).toBe("ב");
    expect([...item.subjects]).toEqual(["סטטיסטיקה"]);
    expect(findTeachingSource(item.slug)).toMatchObject({lesson:topic,printLabel:"CCSS · Grade 2 · 2.MD.10"});
    const [labels,numbers,claim]=cases[item.slug.slice(6)];
    const grid=worksheetTable(item.slug)!;
    expect(grid.headers).toEqual(["קבוצה","1","2","3","4","5","6"]);
    expect(grid.rows).toEqual(labels.split(" ").map(label=>[label,...Array(6).fill("")]));
    const row=sheets.find(x=>x.slug===item.slug)!;
    expect(row.stages.map(s=>s.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    const answers=bank[item.slug];
    expect(row.stages.map(s=>s.prompt)).toEqual(answers.map(a=>a.prompt));
    for(const [i,a] of answers.entries()){
      prompts.add(a.prompt);
      expect((a.answer.match(/\d+/g)??[]).map(Number),item.slug+" "+a.prompt).toEqual(numbers[i]);
      expect(a.why.length).toBeGreaterThan(25);
    }
    expect(answers[3].answer).toMatch(claim);
  }
  expect(prompts.size).toBe(40);
});
it("checks the two conservation problems and reconstructs the missing lanterns",()=>{
  expect([5+3+4, ...visit]).toEqual([delivery,5,3,4]);
  expect([visit[0]-1,visit[1]+1,visit[2]]).toEqual([4,4,4]);
  const pattern=["אדום","כחול","אדום","ירוק"];
  expect([...lanterns,"אדום","ירוק"]).toEqual([...pattern,...pattern,...pattern]);
  expect(bank["chart-lanterns"][2].answer).toContain("אדום ואז ירוק");
});
