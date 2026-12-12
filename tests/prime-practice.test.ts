import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import reviews from "../content/completion/prime-practice-answers.json";

const answers = (slug: string) => measurementPractice(slug).map(t=>t.answer);
const range = (a:number,b:number) => Array.from({length:b-a+1},(_,i)=>a+i);
const divisors = (n:number) => range(1,n).filter(d=>n%d===0);
const prime = (n:number) => divisors(n).length===2;
const primes = range(1,50).filter(prime);
const first = (n:number) => divisors(n)[1];
const factors = (n:number):number[] => n===1 ? [] : [first(n),...factors(n/first(n))];

it("checks the sieve with exhaustive divisor counts and enumeration",()=>{
  const composite = range(2,50).filter(n=>!prime(n));
  expect(answers("sieve-primes-to-fifty")).toEqual([
    divisors(1).length===1 && prime(2) ? "למספר 1 יש מחלק אחד בלבד" : "",
    "נמחקו "+composite.filter(n=>first(n)===2).length+" מספרים",
    "נשאר רק "+range(14,17).filter(prime).join(),
    composite.filter(n=>n<=30 && first(n)===3).length===4 ? "ארבע מחיקות חדשות" : "",
    "בצעד של "+first(35),
    "המספר הוא "+composite.filter(n=>first(n)>5).join(),
    "הדוגמה היא "+composite.find(n=>n%10===1),
    "הסכום הוא "+primes.filter(n=>n>10 && n<20).reduce((a,b)=>a+b),
    primes.filter(n=>n>20 && n+2<40 && prime(n+2)).length===1 ? "זוג אחד בלבד" : "",
    primes.some(p=>p<27 && prime(27-p)) ? "" : "אין זוג מתאים",
    "שני מספרים, "+composite.filter(n=>first(n)===5).join(" ו־"),
    28-Math.max(...primes.filter(n=>n<29))===5 ? "חמישה מספרים רצופים" : "",
  ]);
});

it("checks factor trees using multiplicity, inverse products and divisors",()=>{
  const pairs = (n:number)=>divisors(n).filter(d=>d*d<=n);
  const matches = range(1,99).filter(n=>n%15===0 && factors(n).length===3 && new Set(factors(n)).size===3);
  expect(answers("prime-factor-tree")).toEqual([
    pairs(18).length===3 ? "שלושה זוגות" : "",
    "מפצלים את "+[4,7].filter(n=>!prime(n)).join()+" ומקבלים "+factors(28).length+" עלים",
    factors(45).filter(x=>x===3).length===2 ? "שלוש מופיע פעמיים" : "",
    "העלה החסר הוא "+60/(2*3*5),
    prime(37) ? "עלה אחד" : "",
    "בשורש היה "+3**4,
    pairs(36).filter(d=>prime(d)||prime(36/d)).length===2 ? "שני זוגות" : "",
    factors(8).length-factors(9).length===1 ? "בעלה אחד" : "",
    42/6===7 && 42%9!==0 ? "שבעה כרטיסים בכל אחת משש הקבוצות" : "",
    "הערך המרבי הוא "+Math.max(...matches),
    "צריך להכפיל ב־"+range(1,24).find(n=>Number.isInteger(Math.sqrt(n*24))),
    "המכפלה היא "+Math.max(...divisors(48).filter(d=>80%d===0)),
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
