import {publicationAction} from "@/lib/editorial/read";
import { prisma } from "@/lib/db";
import { json, learner, sameSiteJSON } from "@/lib/learning/access";
import { actions, findResource } from "@/lib/learning/catalog";
import {
  contentTitle,
  question,
  recipe,
  shuffle,
  trip,
} from "@/lib/learning/practice";
import { explain } from "@/lib/learning/helper";
import { findGuide } from "@/lib/activity-guides";
import { rateLimit } from "@/lib/rate-limit";
import { SITE } from "@/lib/public-site";
import { sign, unsign } from "@/lib/auth/tokens";

export async function POST(req: Request) {
  if (!sameSiteJSON(req)) return json({}, 403);
  const account = await learner();
  if (!account) return json({ error: "authentication_required" }, 401);
  if (!rateLimit("learning-action:" + account.id, 150, 60000))
    return json({ error: "יותר מדי פעולות. נסו שוב בעוד דקה." }, 429);
  const b = await req.json().catch(() => null);
  if (!b || typeof b.slug !== "string" || !actions.includes(b.action))
    return json({}, 400);
  if (b.action === "account" && b.slug === "dashboard")
    return json({ dashboard: true });
  const { slug, action } = b,
    r = findResource(slug),
    guide = findGuide(slug);
  const article=await publicationAction(slug);
  if(article&&!["share","save","rate","print","download","report"].includes(action))return json({},400);
  if (!article&&!contentTitle(slug)) return json({}, 404);
  const id = { accountId: account.id, slug };
  const log = (kind: string) =>
    prisma.learningEvent.create({ data: { ...id, kind } });
  if (action === "share") {
    await log(action);
    return json({ url: article?SITE+"/"+article.channel+"/"+article.slug:SITE + (r ? "/learn/" : "/activities/") + slug });
  }
  if (action === "play" || action === "solve") {
    const memory = slug === "first-grade-app",
      quiz = slug === "sixth-grade-graduation-quiz";
    if ((action === "play" && !memory && !quiz) || (action === "solve" && !r))
      return json({}, 400);
    if (memory) {
      await log("play");
      return json({
        cards: shuffle(["🌙", "🌙", "☀️", "☀️"]),
        text: "מצאו את שני הזוגות.",
      });
    }
    let round = 0,
      score = 0;
    if (b.challenge) {
      const raw = unsign(String(b.challenge));
      if (!raw) return json({}, 400);
      const c = JSON.parse(raw);
      if (
        c.account !== account.id ||
        c.slug !== slug ||
        c.expires < Date.now() ||
        !Number.isInteger(c.round) ||
        c.round < 0 ||
        c.round >= (quiz ? trip.length : 1)
      )
        return json({ error: "הסיבוב פג. התחילו שוב." }, 400);
      const q = question(slug, c.round),
        correct = b.value === q.correct;
      if (![q.correct, ...q.other].includes(b.value)) return json({}, 400);
      round = c.round + 1;
      score = c.score + Number(correct);
      if (round === (quiz ? trip.length : 1)) {
        await prisma.learningItem.upsert({
          where: { accountId_slug: id },
          create: { ...id, completed: true },
          update: { completed: true },
        });
        return json({
          text:
            (correct ? "נכון! " : "התשובה היא " + q.correct + ". ") +
            q.why +
            (quiz ? " · תוצאה: " + score + " מתוך " + trip.length : ""),
        });
      }
    } else await log(action);
    const q = question(slug, round);
    return json({
      prompt: q.prompt,
      options: shuffle([q.correct, ...q.other]),
      challenge: sign(
        JSON.stringify({
          account: account.id,
          slug,
          round,
          score,
          expires: Date.now() + 3600000,
        }),
      ),
    });
  }
  if (!r&&!article) return json({}, 400);
  if (action === "calculate") {
    if (slug !== "weighted-grade" || typeof b.value !== "string")
      return json({}, 400);
    const parts = b.value.split(",");
    if (
      parts.length !== 3 ||
      parts.some(
        (s: string) =>
          !s.trim() ||
          !Number.isFinite(Number(s)) ||
          Number(s) < 0 ||
          Number(s) > 100,
      )
    )
      return json({ error: "יש להזין שלושה מספרים בין 0 ל־100." }, 400);
    const [exam, work, percent] = parts.map(Number);
    return json({
      text:
        "הציון המשוקלל הוא " +
        Number(((exam * percent + work * (100 - percent)) / 100).toFixed(2)) +
        ".",
    });
  }
  if (action === "ai") return json({ text: await explain(account.id, r!) });
  if (action === "save" || action === "rate") {
    const rating = Number(b.value);
    if (
      action === "rate" &&
      (!Number.isInteger(rating) || rating < 1 || rating > 5)
    )
      return json({}, 400);
    const data =
      action === "save" ? { saved: b.value !== "remove" } : { rating };
    await prisma.learningItem.upsert({
      where: { accountId_slug: id },
      create: { ...id, ...data },
      update: data,
    });
    return json({
      text:
        action === "save"
          ? data.saved
            ? "נשמר באוסף שלך."
            : "הוסר מהאוסף."
          : "הדירוג נשמר.",
    });
  }
  if (action === "send") {
    if (typeof b.value !== "string" || b.value.length > 60)
      return json({}, 400);
    const recipient = await prisma.learningAccount.findUnique({
      where: { shareCode: b.value },
      select: { id: true },
    });
    if (!recipient) return json({ error: "קוד הקבלה לא נמצא." }, 400);
    await prisma.learningDelivery.upsert({
      where: { recipientId_slug: { recipientId: recipient.id, slug } },
      create: { recipientId: recipient.id, slug },
      update: { at: new Date() },
    });
  }
  if (!["send", "report", "download", "print", "generate"].includes(action))
    return json({}, 400);
  await log(action);
  if (action === "download" || action === "print")
    return json({
      file: "/api/learning/file?slug=" + slug + "&mode=" + action,
    });
  if (action === "generate")
    return json({ text: recipe(r!, String(b.value)).join("\n\n") });
  return json({
    text: action === "send" ? "המשאב נשלח." : "הדיווח התקבל לבדיקת הצוות.",
  });
}
