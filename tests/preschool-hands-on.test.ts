import { it, expect } from "vitest";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";

function check(slug:keyof typeof answers, values:(string|number)[]){
  expect(answers[slug].map(t=>t.answer)).toEqual(values.map(String));
}
const yes=(ok:boolean)=>ok?"כן":"לא";

it("models seating and covered objects against the boards children actually see",()=>{
  const seat=worksheetTable("kindergarten-seats-two-empty-ends")!.rows[0];
  const empty=seat.filter(v=>v==="פנוי").length, waiting=["חתול","ינשוף"];
  check("kindergarten-seats-two-empty-ends",[empty,Math.max(0,waiting.length-empty),yes(empty>=waiting.length+1)]);
  const plates=worksheetTable("kindergarten-plate-spacing")!;
  const napkins=plates.rows[0].filter(x=>x==="מפית").length;
  check("kindergarten-plate-spacing",[plates.headers.length-napkins,napkins,plates.headers.length-(napkins-1)]);
  const bus=[...worksheetTable("kindergarten-bus-swap-seats")!.rows[0]];
  const free=()=>bus.filter(x=>x==="פנוי").length;
  [bus[1],bus[2]]=[bus[2],bus[1]];
  const afterSwap=free();bus[bus.indexOf("נטע")]="אמיר";
  check("kindergarten-bus-swap-seats",[afterSwap,bus.length-free(),Math.min(2,free())]);
});

it("measures complete paper units independently of page position or label",()=>{
  const rows=worksheetTable("kindergarten-strip-start-line")!.rows;
  const lengths=rows.map(row=>row.filter(cell=>cell==="■").length);
  check("kindergarten-strip-start-line",[lengths[0],rows[lengths.indexOf(Math.max(...lengths))][0],lengths[0]]);
  const cards=worksheetTable("kindergarten-between-two-strips")!.rows.map(([id,marks])=>({id,n:marks.split("■").length-1}));
  check("kindergarten-between-two-strips",[cards.find(x=>x.n===2)!.id,cards.find(x=>x.n>2&&x.n<5)!.id,yes(cards[2].n<5)]);
  const relations={ענן:1,כוכב:1,ירח:2};
  check("kindergarten-tied-ribbons",[Object.keys(relations).slice(0,2).join(" ו"),"ירח",yes(relations.ענן!==relations.כוכב)]);
});

it("uses the action and situation as evidence for a preschool verb",()=>{
  check("kindergarten-listen-hesitate",["א","בשמש","לא"]);
  check("kindergarten-whisper-or-call",["א","לחבר","לא"]);
  check("kindergarten-peek-or-watch",["השועל","בפרח","התבונן"]);
});
