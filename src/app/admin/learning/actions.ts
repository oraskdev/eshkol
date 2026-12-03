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
