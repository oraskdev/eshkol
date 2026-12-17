import { checkResponse, lessonBank } from "@/lib/learning/practice-bank";
import { findResource } from "@/lib/learning/catalog";

export const runtime = "nodejs";

const headers = { "X-Robots-Tag": "noindex", "X-Content-Type-Options": "nosniff" };

function load(slug: string) {
  if (!/^[a-z0-9-]{1,120}$/.test(slug) || !findResource(slug)) return null;
  const bank = lessonBank(slug);
  return bank.items.length ? bank : null;
}

function indexOf(raw: unknown, total: number) {
  const i = typeof raw === "number" ? raw : Number(raw);
  return Number.isInteger(i) && i >= 0 && i < total ? i : null;
}

// One exercise at a time. The worked solution is sent only after a response is submitted.
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const bank = load((await params).slug);
  if (!bank) return Response.json({}, { status: 404, headers });
  const i = indexOf(new URL(request.url).searchParams.get("i"), bank.items.length);
  if (i === null) return Response.json({}, { status: 400, headers });
  const item = bank.items[i];
  return Response.json(
    { index: i, total: bank.items.length, skill: item.skill, prompt: item.prompt },
    { headers: { ...headers, "Cache-Control": "public, max-age=86400" } },
  );
}

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const bank = load((await params).slug);
  if (!bank) return Response.json({}, { status: 404, headers });
  const body = (await request.json().catch(() => null)) as { i?: unknown; response?: unknown } | null;
  const i = indexOf(body?.i, bank.items.length);
  const response = typeof body?.response === "string" ? body.response.slice(0, 80) : "";
  if (i === null || !response.trim()) return Response.json({}, { status: 400, headers });
  const item = bank.items[i];
  return Response.json(
    { correct: checkResponse(item, response), answer: item.answer, why: item.why },
    { headers: { ...headers, "Cache-Control": "no-store" } },
  );
}
