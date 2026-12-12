import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import reviews from "../content/completion/place-practice-answers.json";

const answers = (slug: string) => measurementPractice(slug).map(t=>t.answer);
const tens = (n:number) => Math.round(n/10)*10;
const hundreds = (n:number) => Math.round(n/100)*100;

it("checks estimates against exact totals and enumerates the inverse rounding ranges", ()=>{
  const range = Array.from({length:1000},(_,i)=>i);
  const sum = 347+352;
  const diff = tens(347)+tens(352)-sum;
  expect(hundreds(347)+hundreds(352)-sum).toBe(diff);
  expect(hundreds(946)).not.toEqual(hundreds(tens(946)));
  expect(hundreds(481)+hundreds(324)+hundreds(1193-481-324)).toBe(1200);
  expect(answers("rounding-estimate-sum")).toEqual([
    263-tens(263)===3 ? tens(263)+" כיסאות, שלושה פחות" : "",
    hundreds(750)+" צופים", hundreds(946)+" ביצים",
    "האומדן גבוה ב־"+(tens(376)+tens(218)-376-218)+" ספרים",
    "קטן ב־"+(1240+1680-hundreds(1240)-hundreds(1680))+" צעדים",
    "כן, יישארו "+(10*50-498)+" מקומות",
    range.find(n=>hundreds(n)===600)+" בקבוקים", Math.max(...range.filter(n=>tens(n)===340))+" מטרים",
    diff===1 ? "שניהם רחוקים בכרטיס אחד" : "", "חסרים "+(302+299+305-900)+" שקלים",
    range.filter(n=>tens(n)===470&&hundreds(n)===500).length+" מספרים", (1193-481-324)+" פריטים",
  ]);
});

it("checks powers of ten using integer thousandths and independent unit conversions", ()=>{
  const scaled = (n:number,factor:number)=>n*factor/1000;
  const resultTenths=407*100/100+1;
  expect(answers("decimal-times-ten-hundred-thousand")).toEqual([
    scaled(340,10)+" קילוגרמים",scaled(2080,100)+" סנטימטרים",scaled(75,1000)+" מילימטרים",
    "המכפלה היא "+scaled(4060,10),scaled(9,100)+" ליטר","גורם הכפל הוא "+520000/520,
    "המספר הוא "+37.5/100,scaled(26,10*100)+" ליטרים",
    "השנייה ב־"+(scaled(125,100)-scaled(1200,10))+" מטר",(803-80)+" גרם",
    "התוצאה היא "+resultTenths/10+" וספרת העשיריות היא "+(resultTenths%10),325/10+" סנטימטרים",
  ]);
});

it("matches unique published problems to complete answer reviews", ()=>{
  const prompts=new Set<string>();
  for(const [slug,review] of Object.entries(reviews)){
    const tasks=measurementPractice(slug);
    expect(tasks).toHaveLength(12);
    tasks.forEach(t=>prompts.add(t.prompt));
    expect(tasks.map(t=>({sha256:workedTaskDigest(t),answer:t.answer}))).toEqual(review);
  }
  expect(prompts.size).toBe(24);
});
