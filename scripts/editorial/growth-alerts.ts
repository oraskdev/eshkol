import type { PrismaClient } from "@prisma/client";
export const defaultGrowthThresholds:Record<string,number>={"preview-errors":5,"ledger-usd":6,"traffic-drop-pct":50,"failed-sources":5};
export async function growthAlerts(db:PrismaClient,now=new Date()){
  const end=new Date(now.toISOString().slice(0,10)+"T00:00:00Z"),start=new Date(+end-864e5);
  const key=start.toISOString().slice(0,10),yesterday=new Date(+start-864e5).toISOString().slice(0,10);
  const [settings,errors,cost,sources,views]=await Promise.all([
    db.editorialOpportunity.findMany({where:{cluster:"growth-alert-settings"}}),
    db.growthSignal.aggregate({where:{day:key,kind:"preview-error"},_sum:{count:true}}),
    db.editorialCharge.aggregate({where:{createdAt:{gte:start,lt:end}},_sum:{billedMicros:true}}),
    db.newsSource.count({where:{failures:{gte:3}}}),
    db.growthSignal.groupBy({by:["day"],where:{day:{in:[key,yesterday]},kind:"view"},_sum:{count:true}})
  ]);
  const dayViews=Object.fromEntries(views.map(v=>[v.day,v._sum.count??0]));
  const observed:Record<string,number|null>={"preview-errors":errors._sum.count??0,"ledger-usd":(cost._sum.billedMicros??0)/1e6,"failed-sources":sources,
    "traffic-drop-pct":dayViews[yesterday]>=20&&Object.hasOwn(dayViews,key)?100*(1-dayViews[key]/dayViews[yesterday]):null};
  for(const [rule,defaultValue] of Object.entries(defaultGrowthThresholds)){
    const config=settings.find(s=>s.query===rule),limit=config?Number(config.reason):defaultValue,value=observed[rule];
    if(config?.state==="DISABLED"||!Number.isFinite(limit)||value===null||value<limit)continue;
    const id="growth-alert-"+(rule==="failed-sources"?now.toISOString().slice(0,10):key)+"-"+rule;
    await db.editorialOpportunity.upsert({where:{key:id},update:{},create:{key:id,cluster:"growth-alerts",state:"OPEN",query:rule,reason:JSON.stringify({observed:value,threshold:limit,measuredAt:now.toISOString(),period:rule==="failed-sources"?"current":key}),source:"growth-aggregate"}});
  }
}
