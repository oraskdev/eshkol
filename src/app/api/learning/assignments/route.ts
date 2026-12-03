import { learner, json, sameSiteJSON } from "@/lib/learning/access";
import {
  assignmentOperation,
  performAssignment,
} from "@/lib/learning/assignments";
import { rateLimit } from "@/lib/rate-limit";
export async function POST(req: Request) {
  if (!sameSiteJSON(req)) return json({}, 403);
  const a = await learner();
  if (!a) return json({}, 401);
  if (!rateLimit("learning-assignment:" + a.id, 50, 60000))
    return json({}, 429);
  const op = assignmentOperation.safeParse(await req.json().catch(() => null));
  if (!op.success)
    return json({ error: "בדקו את הקוד ואת בחירת השאלות." }, 400);
  const r = await performAssignment(a, op.data);
  return json(r.body, r.status);
}
