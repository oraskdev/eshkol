import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import { divisionSteps, additionSteps } from "../src/lib/learning/binary-steps";
import reviews from "../content/completion/binary-practice-answers.json";
import quizzes from "../src/lib/learning/additional-questions.json";
import lessons from "../src/lib/learning/additional-lessons.json";

const bits = (n: number) => n.toString(2);
const read = (s: string) => parseInt(s, 2);

it("checks inverse conversions and every unsigned sum in the switch range", () => {
  for (let n = 0; n <= 63; n++) {
    const rows = divisionSteps(n);
    expect(rows.at(-1)?.digits).toBe(bits(n));
    rows.forEach((r,i) => expect(r.quotient * 2**(i+1) + read(r.digits)).toBe(n));
    for (let m = 0; m < 64; m++) {
      const sum = additionSteps(n, m);
      expect(sum.at(-1)?.digits).toBe(bits(n+m));
      for (const r of sum) {
        const modulus = r.place * 2;
        expect(read(r.digits) + modulus*r.next).toBe(n%modulus + m%modulus);
      }
    }
  }
});

it("checks the exercises independently with positional values, remainders and bit operations", () => {
  const answers = (slug: string) => measurementPractice(slug).map(t=>t.answer);
  const range = Array.from({length:128},(_,i)=>i);
  const board = range.slice(0,64);
  const five = range.slice(0,32).map(n=>bits(n).padStart(5,"0"));
  expect(answers("decimal-to-binary")).toEqual([
    46%2, 53>>2, bits(19), read("10110"), bits(9).padStart(6,"0"), bits(26),
    range.find(n=>(n>>3)===5 && (n&7)===5), (1<<5)-1, bits(64).length,
    read("10101")|8, bits(0), range.filter(n=>n>=16 && n<=31 && bits(n).endsWith("01")).length,
    bits(40-1),read("101101") & ~3,
    five.find(s=>s.endsWith("0") && s.split("1").length===4)?.padStart(6,"0"),
    read("11010")>>1,read("10101"),bits(58).length,
    board.filter(n=>(n>>4)===2 && n%4===3).length,50-(read("100110")^4),
    board.find(n=>n>35 && bits(n).endsWith("000")),63^read("010011"),
    five.filter(s=>s.includes("00") && s.split("0").length===3).length,
    board.find(n=>/^1.011$/.test(bits(n)) && n%3===0),
  ].map(String));
  const carries = [2,4,8,16].filter(base=>7%base+1%base>=base);
  expect(answers("binary-add-carry")).toEqual([
    (1+1)%2, bits(3), bits(9+6), bits(23+1), bits(13+5), carries.length,
    bits(12-5),bits((14+5)&15).padStart(4,"0"),bits(11*2),10+6-12,
    bits(range.find(n=>bits(n+25).length===6)!),bits(3+5+6),
    bits(21+7),2**(bits(19+13).length-1),
    [2,4,8,16,32].filter(m=>22%m+9%m>=m).length,
    bits((61+5)%64).padStart(6,"0"),bits(42/2),
    [2,4,8,16,32].find(w=>27%w+1>=w && 27%(2*w)+1<2*w),
    ((13+7)>>3)&1,[1,2,4,8].filter(w=>2*(10%(2*w))>=2*w).reduce((a,b)=>a+b,0),
    [0,1].find(n=>read("1"+n+"01")+3===16),bits(31-22),
    range.slice(3,12).filter(n=>bits(n+1).endsWith("0")).length,
    bits(((14+3)&3)+((14&~3)+(3&~3))),
  ].map(String));
  expect(quizzes["decimal-to-binary"][1]).toBe(bits(37));
  expect(quizzes["binary-add-carry"][1]).toBe(bits(11+6));
});

it("binds 48 distinct prompts, solutions and answers to the two middle school lessons", () => {
  const prompts = new Set<string>();
  for (const [slug,review] of Object.entries(reviews)) {
    expect(lessons.find(l=>l.slug===slug)).toMatchObject({ subject:"מדעי המחשב", band:"ז׳–ט׳" });
    const tasks = measurementPractice(slug);
    expect(tasks).toHaveLength(24);
    tasks.forEach(t=>prompts.add(t.prompt));
    expect(tasks.map(t=>({sha256:workedTaskDigest(t),answer:t.answer}))).toEqual(review);
  }
  expect(prompts.size).toBe(48);
});
