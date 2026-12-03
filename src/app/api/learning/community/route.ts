import { learner, json, sameSiteJSON } from "@/lib/learning/access";
import { submitContribution } from "@/lib/learning/contributions";
import { rateLimit } from "@/lib/rate-limit";
export async function POST(req: Request) {
  if (!sameSiteJSON(req)) return json({}, 403);
  const account = await learner();
  if (!account) return json({}, 401);
  if (!rateLimit("learning-community:" + account.id, 12, 60000))
    return json({}, 429);
  const input = await req.json().catch(() => null);
  const status = await submitContribution(
    account,
    input,
    input?.permission === true,
  );
  return json({ ok: status === 201 }, status);
}
