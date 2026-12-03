import "server-only";
import type { Resource } from "./catalog";
import { aiModel } from "../ai/client";
import { sanitizeChildText } from "../ai/safety";
import { prisma } from "../db";
import { Prisma } from "@prisma/client";
export async function explain(accountId: string, r: Resource) {
  const since = new Date(Date.now() - 864e5);
  try {
    await prisma.$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT id FROM "LearningAccount" WHERE id=${accountId} FOR UPDATE`;
        if (
          (await tx.learningEvent.count({
            where: { accountId, kind: "ai", at: { gte: since } },
          })) >= 5
        )
          throw new Error("quota");
        await tx.learningEvent.create({
          data: { accountId, slug: r.slug, kind: "ai" },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
    );
  } catch (e) {
    if (e instanceof Error && e.message === "quota")
      return "מכסת חמש הבקשות ליממה הסתיימה. אפשר להמשיך בתרגול הרגיל.";
    throw e;
  }
  const fallback =
    "רמז מהמערכת: " + r.intro + " נסו להסביר את הדוגמה בקול ולבדוק אותה שוב.";
  if (!process.env.OPENAI_API_KEY) return fallback;
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(12000),
      headers: {
        Authorization: "Bearer " + process.env.OPENAI_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: aiModel(),
        max_completion_tokens: 350,
        messages: [
          {
            role: "system",
            content:
              "תן הסבר לימודי קצר ובטוח בעברית, מותאם לגיל. ללא פרטים אישיים וקישורים.",
          },
          {
            role: "user",
            content: r.band + " · " + r.title + " · " + r.example,
          },
        ],
      }),
    });
    if (!res.ok) return fallback;
    const clean = sanitizeChildText(
      (await res.json()).choices?.[0]?.message?.content || "",
      1100,
    );
    return clean.ok ? "הסבר בעזרת AI: " + clean.text : fallback;
  } catch {
    return fallback;
  }
}
