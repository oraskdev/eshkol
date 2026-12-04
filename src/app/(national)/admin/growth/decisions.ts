"use server";
import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireZone } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { allResources } from "@/lib/learning/catalog";
import { matchWorksheet, worksheetEntries, worksheetOptions, worksheetSourcesForBand } from "@/lib/learning/worksheet-filters";
export async function decideGap(form:FormData){
  const auth=await requireZone("admin");
  if(!auth.isSuperAdmin)throw Error("Forbidden");
  const [band,subject,level,state]=["band","subject","level","state"].map(k=>String(form.get(k)??""));
  if(!["APPROVED","PRIORITY","REJECTED"].includes(state))return;
  const lessons=allResources(),rows=worksheetEntries(undefined,lessons);
  const options=worksheetOptions(rows);
  if(!band||!subject||!options.levels.includes(level)||!worksheetSourcesForBand(rows,lessons,band).has(subject))return;
  const count=rows.filter(r=>matchWorksheet(r,{band,subject,level})).length;
  if(count>=10)return;
  const key="growth-gap-"+createHash("sha256").update([band,subject,level].join("|")).digest("hex").slice(0,18);
  const data={cluster:"growth-decisions",query:[band,subject,level].join(" · "),state,canonical:"/worksheets?"+new URLSearchParams({band,subject,level}),reason:count+" / 10",source:"age-matched-source-v1",assessedAt:new Date()};
  await prisma.editorialOpportunity.upsert({where:{key},update:data,create:{key,...data}});
  revalidatePath("/admin/growth");
}
