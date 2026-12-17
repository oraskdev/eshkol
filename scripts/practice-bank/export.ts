// Writes every generated practice-bank exercise as JSON lines for the independent checker.
// Usage: npx tsx scripts/practice-bank/export.ts <out.jsonl>
import { writeFileSync } from "node:fs";
import { allBankItems } from "../../src/lib/learning/practice-bank/index";

const out = process.argv[2];
if (!out) throw new Error("usage: export.ts <out.jsonl>");
const items = allBankItems();
writeFileSync(out, items.map((i) => JSON.stringify(i)).join("\n") + "\n");
console.log(`exported ${items.length} exercises to ${out}`);
