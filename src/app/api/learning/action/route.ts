import { findColoring } from "@/lib/learning/coloring";
import { findStudio, validTheme } from "@/lib/learning/studio";
import { findTool, evaluateTool } from "@/lib/learning/tool-catalog";
import { gameEntry, hasStepPuzzle } from "@/lib/learning/game-index";
import { puzzleRound } from "@/lib/learning/puzzle-round";
import { protectedLink } from "@/lib/learning/file-tickets";
import { findWorksheet } from "@/lib/learning/worksheet-catalog";
import { libraryVersion } from "@/lib/learning/versions";
import QRCode from "qrcode";
import { randomInt } from "node:crypto";
import { supportsSheet } from "@/lib/learning/catalog";
import { buildSheet } from "@/lib/learning/math-sheet";
import { memoryRound } from "@/lib/learning/memory";
import { publicationAction } from "@/lib/editorial/read";
import { prisma } from "@/lib/db";
import { json, learner, sameSiteJSON } from "@/lib/learning/access";
import { googleEnabled } from "@/lib/auth/google";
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

const GUEST_PLAY = ["first-grade-app", "sixth-grade-graduation-quiz"];
const clientKey = (req: Request) =>
  (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";

export async function POST(req: Request) {
  if (!sameSiteJSON(req)) return json({}, 403);
  const signedIn = await learner();
  const mustSignIn = () => json({ error: "authentication_required", google: googleEnabled() }, 401);
  const b = await req.json().catch(() => null);
  if (!b || typeof b.slug !== "string" || !actions.includes(b.action))
    return signedIn ? json({}, 400) : mustSignIn();
  // The two public activity games can be played without an account: rounds are signed tokens,
  // nothing is stored for guests, and guests share one per-IP rate bucket.
  // A public link is public: anyone may share it, and nothing is stored for guests.
  const guest = !signedIn && (b.action === "share" || (b.action === "play" && GUEST_PLAY.includes(b.slug)));
  if (!signedIn && !guest) return mustSignIn();
  const account = signedIn || { id: "guest", verifiedAt: null };
  const bucket = signedIn ? signedIn.id : "guest:" + clientKey(req);
  if (!rateLimit("learning-action:" + bucket, guest ? 60 : 150, 60000))
    return json({ error: "יותר מדי פעולות. נסו שוב בעוד דקה." }, 429);
  const { slug, action } = b,
    game = slug.startsWith("game-") ? gameEntry(slug.slice(5)) : undefined,
    color = findColoring(slug),
    studio = findStudio(slug),
    tool = findTool(slug),
    sheet = findWorksheet(slug),
    r = findResource(slug),
    guide = findGuide(slug);
  const article = await publicationAction(slug);
  if (b.version && b.version !== (article?.version || libraryVersion))
    return json(
      { error: "המשאב עודכן. רעננו ובחרו שוב את הפעולה בגרסה החדשה." },
      409,
    );
  if (
    article &&
    !["share", "save", "rate", "print", "download", "report"].includes(action)
  )
    return json({}, 400);
  if (
    sheet &&
    !["download", "print", "rate", "save", "share", "send", "report"].includes(
      action,
    )
  )
    return json({}, 400);
  if (game && !["play", "share", "save", "report"].includes(action))
    return json({}, 400);
  if (tool && !["calculate", "share", "save", "report"].includes(action))
    return json({}, 400);
  if (studio && !["generate", "share", "save", "report"].includes(action))
    return json({}, 400);
  if (color && !["download","print","share","save"].includes(action)) return json({},400);
  if (!color && !studio && !tool && !game && !sheet && !article && !contentTitle(slug))
    return json({}, 404);
  const id = { accountId: account.id, slug };
  const log = async (kind: string) => {
    if (!guest) await prisma.learningEvent.create({ data: { ...id, kind } });
  };
  const complete = async () => {
    if (!guest)
      await prisma.learningItem.upsert({
        where: { accountId_slug: id },
        create: { ...id, completed: true },
        update: { completed: true },
      });
  };
  if (studio && action === "generate") {
    if (!validTheme(b.value))
      return json({ error: "בחרו נושא מתוך הרשימה." }, 400);
    await log("generate");
    return json({
      text: "הערכה מוכנה להדפסה.",
      file: protectedLink(account.id, { slug, theme: b.value }),
    });
  }
  if (action === "share") {
    await log(action);
    const url = color ? SITE + "/coloring/" + color.slug : studio
      ? SITE + "/studio/" + studio.slug
      : article
        ? SITE + "/" + article.channel + "/" + article.slug
        : tool
          ? SITE + "/tools/" + tool.slug
          : game
            ? SITE + "/games/" + game[0]
            : sheet
              ? SITE + "/worksheets/" + sheet.slug
              : SITE + (r ? "/learn/" : "/activities/") + slug;
    return json({
      url,
      qr: await QRCode.toDataURL(url, { width: 144, margin: 3 }),
    });
  }
  if (game && action === "play" && !hasStepPuzzle(game[0])) {
    // Arcade-only games run entirely in the browser: record that the learner played.
    await log("play");
    return json({ ok: true });
  }
  if (game && action === "play") {
    const next = puzzleRound(game[0], account.id, b.challenge, b.value);
    if (!next) return json({ error: "הסיבוב פג. התחילו סיבוב חדש." }, 400);
    if (!b.challenge) await log("play");
    if (next.complete)
      await prisma.learningItem.upsert({
        where: { accountId_slug: id },
        create: { ...id, completed: true },
        update: { completed: true },
      });
    return json(next);
  }
  if (action === "play" || action === "solve") {
    const memory = slug === "first-grade-app",
      quiz = slug === "sixth-grade-graduation-quiz";
    if ((action === "play" && !memory && !quiz) || (action === "solve" && !r))
      return json({}, 400);
    if (memory) {
      const next = memoryRound(account.id, b.challenge, b.value);
      if (!next) return json({ error: "סיבוב לא תקין. התחילו משחק חדש." }, 400);
      if (!b.challenge) await log("play");
      if (next.complete)
        await complete();
      return json(next);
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
        await complete();
        return json({
          complete: true,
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
  if (!r && !article && !sheet && !game && !tool && !color) return json({}, 400);
  if (tool && action === "calculate") {
    try {
      return json({ text: evaluateTool(tool, b.value) });
    } catch (e) {
      return json(
        { error: e instanceof Error ? e.message : "נתונים לא תקינים" },
        400,
      );
    }
  }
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
    if (!account.verifiedAt)
      return json(
        { error: "כדי לשלוח חומר יש לאמת את כתובת האימייל באזור האישי." },
        403,
      );
    if (!rateLimit("learn-deliver:" + account.id, 20, 3600000))
      return json({ error: "מכסת השיתופים לשעה הסתיימה." }, 429);
    if (typeof b.value !== "string" || b.value.length > 60)
      return json({}, 400);
    const recipient = await prisma.learningAccount.findUnique({
      where: {
        shareCode: b.value,
        receiveResources: true,
        verifiedAt: { not: null },
      },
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
      file: protectedLink(account.id, {
        slug,
        mode: action,
        ...(action === "download" &&
        r &&
        ["pptx", "png", ...(slug === "school-year" ? ["ics"] : [])].includes(
          b.value,
        )
          ? { format: b.value }
          : {}),
      }),
    });
  if (
    action === "generate" &&
    supportsSheet(slug) &&
    String(b.value).startsWith("math:")
  ) {
    const [, level, count, variant] = String(b.value).split(":");
    if (!["A", "B"].includes(variant)) return json({}, 400);
    const seed = randomInt(0, 0x7fffffff);
    let rows;
    try {
      rows = buildSheet(slug, seed, Number(count), Number(level));
    } catch {
      return json({}, 400);
    }
    return json({
      text: "גרסה " + variant + " · " + rows.length + " תרגילים ועמוד פתרונות",
      file: protectedLink(account.id, {
        slug,
        mode: "download",
        seed: String(seed),
        count,
        level,
      }),
    });
  }
  if (action === "generate")
    return json({ text: recipe(r!, String(b.value)).join("\n\n") });
  return json({
    text: action === "send" ? "המשאב נשלח." : "הדיווח התקבל לבדיקת הצוות.",
  });
}
