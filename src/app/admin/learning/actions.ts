"use server";

import { notFound } from "next/navigation";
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
