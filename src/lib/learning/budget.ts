import "server-only";
import { prisma } from "@/lib/db";
export function helperPrices() {
  const input = Number(process.env.KITA_AI_INPUT_USD_PER_MILLION),
    output = Number(process.env.KITA_AI_OUTPUT_USD_PER_MILLION);
  if (
    !Number.isFinite(input) ||
    !Number.isFinite(output) ||
    input <= 0 ||
    output <= 0 ||
    process.env.KITA_AI_PRICED_MODEL !==
      (process.env.OPENAI_MODEL || "gpt-4o-mini")
  )
    return null;
  return { input, output };
}
export async function reserveHelper(
  inputBytes: number,
  prices: { input: number; output: number },
) {
  const month = new Date().toISOString().slice(0, 7),
    cap = Math.min(25, Number(process.env.KITA_AI_MONTHLY_USD || 25)) * 1e6;
  const amount = Math.ceil(
    (inputBytes + 600) * prices.input + 350 * prices.output,
  );
  if (
    !Number.isSafeInteger(amount) ||
    !Number.isFinite(cap) ||
    cap <= 0 ||
    amount > cap
  )
    return null;
  await prisma.learningBudget.upsert({
    where: { month },
    create: { month },
    update: {},
  });
  const row = await prisma.learningBudget.updateMany({
    where: { month, reservedMicros: { lte: Math.floor(cap) - amount } },
    data: { reservedMicros: { increment: amount } },
  });
  return row.count ? { month, amount } : null;
}
