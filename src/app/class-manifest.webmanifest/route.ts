import manifest from "@/app/manifest";

export const dynamic = "force-static";
export function GET() {
  return Response.json(
    {
      ...manifest(),
      id: "/world",
      start_url: "/world",
      description: "המרחב הפרטי של הכיתה שלכם",
    },
    {
      headers: { "Content-Type": "application/manifest+json" },
    },
  );
}
