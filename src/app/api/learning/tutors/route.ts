import { learner, json, sameSiteJSON } from "@/lib/learning/access";
import { requestLocale } from "@/lib/learning/account-links";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { contactTutor, reportTutor, tutorPhone } from "@/lib/tutors/contact";
import { adByToken, claimByToken, precheck, removeByToken, removeMyAd, submitAd } from "@/lib/tutors/ads";

export async function POST(req: Request) {
  if (!sameSiteJSON(req)) return json({}, 403);
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") return json({}, 400);
  // The private link of an imported ad works without an account.
  if (b.mode === "view-link" || b.mode === "remove-link") {
    if (!rateLimit("tutor-link:" + (await clientIp()), 30, 60000)) return json({ error: "rate" }, 429);
    if (b.mode === "remove-link") return (await removeByToken(b.token)) ? json({ ok: true }) : json({ error: "link" }, 404);
    const ad = await adByToken(b.token);
    return ad ? json(ad) : json({ error: "link" }, 404);
  }
  const account = await learner();
  if (!account) {
    const error = b.mode === "submit" && precheck(b).error;
    return error ? json({ error }, 400) : json({ error: "account" }, 401);
  }
  if (!rateLimit("tutor-ad:" + account.id, 12, 60000)) return json({ error: "rate" }, 429);
  if (b.mode === "remove") return (await removeMyAd(account, b.id)) ? json({ ok: true }) : json({}, 404);
  if (b.mode === "claim-link") return (await claimByToken(account, b.token)) ? json({ ok: true }) : json({ error: account.verifiedAt ? "link" : "verify" }, account.verifiedAt ? 404 : 403);
  if (b.mode === "phone") {
    const { status, ...rest } = await tutorPhone(account, b);
    return json(rest, status);
  }
  if (b.mode === "contact" || b.mode === "report") {
    const { status, error } = await (b.mode === "contact" ? contactTutor : reportTutor)(account, b);
    return json(error ? { error } : { ok: true }, status);
  }
  if (b.mode !== "submit") return json({}, 400);
  const { status, error } = await submitAd(account, { ...b, locale: b.locale ?? requestLocale(req) });
  return json(status === 201 ? { ok: true, verified: !!account.verifiedAt } : { error }, status);
}
