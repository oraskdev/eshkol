"use server";

import { notFound } from "next/navigation";
import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireZone } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { institutions, periodKinds } from "@/lib/learning/academic";

export async function publishPeriod(form: FormData) {
  if (!(await requireZone("admin")).isSuperAdmin) notFound();
  const field = (key: string) => String(form.get(key) || "").trim();
  const institution = field("institution"),
    kind = field("kind"),
    title = field("title");
  const startsOn = field("startsOn"),
    endsOn = field("endsOn"),
    source = field("source");
  const date = (s: string) =>
    /^\d{4}-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().startsWith(s);
  const school = institutions.find((u) => u.id === institution);
  if (
    !school ||
    !periodKinds.some((k) => k === kind) ||
    !title ||
    title.length > 140 ||
    !date(startsOn) ||
    !date(endsOn) ||
    endsOn < startsOn
  )
    throw new Error("פרטי המועד אינם תקינים.");
  const url = new URL(source);
  if (
    url.protocol !== "https:" ||
    (!url.hostname.endsWith("." + school.id + ".ac.il") &&
      url.hostname !== school.id + ".ac.il") ||
    url.username ||
    url.password
  )
    throw new Error("נדרש מקור רשמי מאתר המוסד.");
  const data = { institution, kind, title, startsOn, endsOn, source: url.href };
  const id = field("id");
  if (id) await prisma.academicPeriod.update({ where: { id }, data });
  else await prisma.academicPeriod.create({ data });
  revalidatePath("/calendars");
  revalidatePath("/admin/learning");
}

export async function changePublishing(form: FormData) {
  if (!(await requireZone("admin")).isSuperAdmin) notFound();
  const enabled = form.get("enabled") === "yes";
  await prisma.editorialSetting.upsert({
    where: { key: "auto-publish" },
    create: { key: "auto-publish", enabled },
    update: { enabled },
  });
  revalidatePath("/admin/learning");
}
export async function reviewPublication(form: FormData) {
  if (!(await requireZone("admin")).isSuperAdmin) notFound();
  const slug = String(form.get("slug") || ""),
    operation = String(form.get("operation") || ""),
    note = String(form.get("note") || "")
      .trim()
      .slice(0, 500);
  if (!["hold", "correct", "restore"].includes(operation) || !note)
    throw new Error("נדרש נימוק לשינוי.");
  await prisma.$transaction(async (tx) => {
    const original = await tx.publication.findUniqueOrThrow({
      where: { slug },
    });
    const previous = {
      status: original.status,
      intro: original.intro,
      version: original.version,
    };
    await tx.editorialRevision.create({
      data: { slug, operation, note, previous },
    });
    const intro = String(form.get("intro") || "")
      .trim()
      .slice(0, 700);
    if (operation === "correct" && !intro)
      throw new Error("יש להזין פתיח מתוקן.");
    await tx.publication.update({
      where: { slug },
      data:
        operation === "correct"
          ? {
              intro,
              version: createHash("sha256")
                .update(original.version + "\n" + intro)
                .digest("hex")
                .slice(0, 16),
            }
          : { status: operation === "hold" ? "REVIEW_REQUIRED" : "PUBLISHED" },
    });
  });
  revalidatePath("/admin/learning");
}

export async function decideDiscovery(form: FormData) {
  const actor = await requireZone("admin");
  if (!actor.isSuperAdmin) notFound();
  const field = (name: string) => String(form.get(name) || "").trim();
  const key = field("key"),
    decision = field("decision");
  if (!/^[a-f0-9]{64}$/.test(key) || !["publish", "reject"].includes(decision))
    throw new Error("בחירת פריט לא תקינה.");
  const now = new Date();
  await prisma.$transaction(async (tx) => {
    const item = await tx.newsRecord.findUniqueOrThrow({ where: { key } });
    if (item.status !== "REVIEW_REQUIRED") return;
    // Only a discovery item from an official RSS channel can enter the manual writing flow.
    // Software-release evidence conflicts are handled by their separate correction workflow.
    const registry = await tx.newsSource.findUniqueOrThrow({
      where: { key: item.source },
    });
    if (
      new URL(registry.url).origin !== new URL(item.url).origin ||
      registry.url === item.url
    )
      throw new Error("ההפניה אינה פריט RSS שניתן לעריכה.");
    const status = decision === "publish" ? "PUBLISHED" : "REJECTED";
    const claimed = await tx.newsRecord.updateMany({
      where: { key, status: "REVIEW_REQUIRED" },
      data: { status, stages: ["FETCHED", "HUMAN_REVIEW", status] },
    });
    if (!claimed.count) return;
    if (decision === "publish") {
      const getText = (name: string, min: number, max: number) => {
        const text = field(name);
        if (text.length < min || text.length > max || !/[א-ת]/.test(text))
          throw new Error("נדרש טקסט מקורי בעברית בכל שדות הכתבה.");
        return text;
      };
      if (form.get("verified") !== "on") throw new Error("נדרש אימות העורך.");
      const title = getText("title", 8, 150),
        intro = getText("intro", 30, 550),
        facts = getText("facts", 70, 2400),
        application = getText("application", 40, 1800);
      const supporting = field("supporting");
      if (!URL.canParse(supporting) || supporting.length > 1500)
        throw new Error("נדרש קישור נוסף לאימות.");
      const other = new URL(supporting),
        original = new URL(item.url);
      if (
        other.protocol !== "https:" ||
        other.username ||
        other.password ||
        other.origin === original.origin ||
        !/[a-z]\.[a-z]{2,}$/i.test(other.hostname)
      )
        throw new Error("יש לספק אסמכתה נוספת מגוף אחר.");
      const slug = "brief-" + key.slice(0, 24),
        stamp = now.toISOString();
      const evidence = [
        {
          url: item.url,
          retrieved: item.fetchedAt.toISOString(),
          published: item.eventAt.toISOString(),
        },
        { url: other.href, retrieved: stamp },
      ];
      await tx.publication.create({
        data: {
          slug,
          channel: "news",
          category: "enrichment",
          title,
          intro,
          sections: [
            { heading: "מה ידוע", text: facts },
            { heading: "איך זה קשור ללמידה", text: application },
          ],
          resource: "digital-source",
          origin: "מערכת KitaNews",
          evidence,
          status,
          publishedAt: now,
          version: createHash("sha256")
            .update([title, intro, facts, application, supporting].join("\n"))
            .digest("hex")
            .slice(0, 16),
        },
      });
    }
    await tx.auditLog.create({
      data: {
        userId: actor.userId,
        action: "editorial.discovery." + decision,
        target: key,
      },
    });
  });
  for (const path of ["/admin/learning", "/news", "/"]) revalidatePath(path);
}
