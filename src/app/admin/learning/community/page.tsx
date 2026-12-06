import Link from "next/link";
import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import {
  communityMaterial,
  decideContribution,
} from "@/lib/learning/contributions";
async function decide(form: FormData) {
  "use server";
  const actor = await requireZone("admin");
  if (!actor.isSuperAdmin) notFound();
  const choice = form.get("decision");
  if (choice !== "reject" && choice !== "approve") return;
  await decideContribution(
    String(form.get("id")),
    actor.userId,
    choice,
    form.get("reviewed") === "on",
  );
  revalidatePath("/admin/learning/community");
  revalidatePath("/magazine");
}
export default async function Page() {
  const actor = await requireZone("admin");
  if (!actor.isSuperAdmin) notFound();
  const rows = await prisma.learningContribution.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    take: 30,
    select: { id: true, material: true },
  });
  return (
    <section>
      <h1>הצעות מהקהילה לבדיקה</h1>
      {!rows.length && <p>אין הצעות הממתינות לבדיקה.</p>}
      {rows.map((c) => {
        const m = communityMaterial.parse(c.material);
        return (
          <article key={c.id}>
            <h2>{m.title}</h2>
            <p>קרדיט מבוקש · {m.credit}</p>
            <p>{m.intro}</p>
            <p>{m.method}</p>
            <p>{m.example}</p>
            <p>{m.check}</p>
            <Link prefetch={false} href={"/learn/" + m.resource}>משאב מקושר</Link>
            <form action={decide}>
              <input type="hidden" name="id" value={c.id} />
              <label>
                <input type="checkbox" name="reviewed" required />
                בדקתי את זכויות השימוש והקרדיט, התאמה לגיל, נכונות הדוגמה והיעדר
                פרטים מזהים של ילדים.
              </label>
              <button name="decision" value="approve">
                פרסום במגזין
              </button>
              <button formNoValidate name="decision" value="reject">
                דחייה
              </button>
            </form>
          </article>
        );
      })}
    </section>
  );
}
