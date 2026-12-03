import { learner, json, sameSiteJSON } from "@/lib/learning/access";
import { changePlan, planOperation } from "@/lib/learning/plan";
import { rateLimit } from "@/lib/rate-limit";
export async function POST(req: Request) {
  if (!sameSiteJSON(req)) return json({}, 403);
  const account = await learner();
  if (!account) return json({}, 401);
  if (!rateLimit("learning-plan:" + account.id, 80, 60000))
    return json({}, 429);
  const op = planOperation.safeParse(await req.json().catch(() => null));
  if (!op.success) return json({}, 400);
  const status = await changePlan(account.id, op.data);
  return json({ ok: status === 200 }, status);
}
