import { readFile } from "node:fs/promises";
import path from "node:path";
import { getAuth } from "@/lib/auth/session";

const shots = new Set(["map.webp", "games.webp", "memory.webp", "racing.webp", "pet.webp"]);

export async function GET(_: Request, { params }: { params: Promise<{ shot: string }> }) {
  const { shot } = await params;
  if (!shots.has(shot) || !(await getAuth())) return new Response(null, { status: 404 });
  const image = await readFile(path.join(process.cwd(), "assets", "tour", shot));
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/webp", "Cache-Control": "private, no-store" } });
}
