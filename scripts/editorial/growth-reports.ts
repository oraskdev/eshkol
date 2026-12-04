import type { PrismaClient } from "@prisma/client";
const DAY=86_400_000;
// Closed UTC periods only. Stable primary keys make overlapping or retried runs idempotent.
export async function growthReports(db:PrismaClient,now=new Date()){
  const midnight=new Date(now.toISOString().slice(0,10)+"T00:00:00Z");
  const monday=new Date(+midnight-((midnight.getUTCDay()+6)%7)*DAY);
  for(const [period,end,length] of [["daily",midnight,1],["weekly",monday,7]] as const){
    const start=new Date(+end-length*DAY),key=period+"-"+start.toISOString().slice(0,10);
    if(await db.growthReport.findUnique({where:{key},select:{key:true}}))continue;
    const datetime={gte:start,lt:end},day={gte:start.toISOString().slice(0,10),lt:end.toISOString().slice(0,10)};
    const [signals,registrations,news,published,charges,conversions,queued]=await Promise.all([
      db.growthSignal.groupBy({by:["kind"],where:{day},_sum:{count:true}}),
      db.learningAccount.count({where:{createdAt:datetime}}),
      db.radarRun.count({where:{finishedAt:datetime}}),
      db.publication.groupBy({by:["channel"],where:{publishedAt:datetime,status:"PUBLISHED"},_count:true}),
      db.editorialCharge.aggregate({where:{createdAt:datetime},_sum:{billedMicros:true}}),
      db.learningConversion.groupBy({by:["stage"],where:{day},_sum:{count:true}}),
      db.editorialOpportunity.groupBy({by:["state"],where:{assessedAt:datetime},_count:true})
    ]);
    const metrics={signals:Object.fromEntries(signals.map(s=>[s.kind,s._sum.count])),registrations,completedNewsCycles:news,
      published:Object.fromEntries(published.map(p=>[p.channel,p._count])),editorialLedgerUsd:(charges._sum.billedMicros??0)/1e6,
      conversionEvents:Object.fromEntries(conversions.map(c=>[c.stage,c._sum.count])),workerUpdates:Object.fromEntries(queued.map(j=>[j.state,j._count]))};
    await db.growthReport.upsert({where:{key},update:{},create:{key,period,start,end,metrics}});
  }
  await db.growthSignal.deleteMany({where:{day:{lt:new Date(+midnight-400*DAY).toISOString().slice(0,10)}}});
}
