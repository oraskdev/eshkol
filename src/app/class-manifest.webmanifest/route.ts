import manifest from "@/app/manifest";

export const dynamic = "force-static";
export function GET() {
  return Response.json(
    {
      ...manifest(),
      id: "/world",
      scope: "/world",
      icons: manifest()
        .icons!.filter((i) => !i.src.includes("maskable-192"))
        .map((i) => ({ ...i, src: i.src.replace("/icons/", "/icons/class-") })),
      start_url: "/world",
      description: "המרחב הפרטי של הכיתה שלכם",
    },
    {
      headers: { "Content-Type": "application/manifest+json" },
    },
  );
}
