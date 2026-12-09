"use server";
import { requireZone } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { gscConfigured } from "@/lib/gsc/config";
import { writeJson } from "../../../../../scripts/editorial/model";
export type Advice={action:string;evidence:string;url:string;benefit:string;limit:string;effort:string};
export async function askGrowth(_previous:{mode:string;cards:Advice[]},form:FormData){
  const auth=await requireZone("admin");
  if(!auth.isSuperAdmin)throw Error("Forbidden");
  const question=String(form.get("question")??"").slice(0,160);
  const day=new Date(Date.now()-7*864e5).toISOString().slice(0,10);
  const [coverage,errors,campaigns,stages,report]=await Promise.all([
    prisma.editorialOpportunity.findMany({where:{cluster:"growth-decisions",state:{in:["PRIORITY","APPROVED"]}},orderBy:{assessedAt:"desc"},select:{canonical:true,query:true},take:1}),
    prisma.growthSignal.groupBy({by:["path"],where:{day:{gte:day},kind:"preview-error"},_sum:{count:true},orderBy:{_sum:{count:"desc"}},take:1}),
    prisma.growthSignal.aggregate({where:{day:{gte:day},kind:"entry",bucket:"paid"},_sum:{count:true}}),
    prisma.learningConversion.groupBy({by:["stage"],where:{day:{gte:day}},_sum:{count:true}}),
    prisma.growthReport.findFirst({where:{period:"daily"},orderBy:{end:"desc"},select:{end:true}})
  ]);
  const cards:Record<string,Advice>={};
  cards.content={action:"בחירת דפי העבודה הבאים",evidence:coverage[0]?.query??"טרם נבחרה עדיפות עריכה. טבלת הכיסוי מציגה את החוסר בכל שילוב זכאי.",url:coverage[0]?.canonical??"#growth-coverage",benefit:"להשלים רצף של עשרה משאבים בשכבה נתמכת",limit:"פער כיסוי מלמד על היצע. נתוני ביקוש דורשים ראיה נפרדת.",effort:"עריכה ובדיקת פתרונות"};
  if(errors.length)cards.health={action:"בדיקת העמוד עם שגיאות התצוגה",evidence:(errors[0]._sum.count??0)+" אירועי כשל טעינת תמונה בתקופה.",url:errors[0].path,benefit:"להחזיר את התצוגה לפני בקשת הורדה",limit:"כשל רשת במכשיר עשוי לגרום לאותו אירוע.",effort:"בדיקת דפדפן וקובץ"};
  const prompts=stages.find(s=>s.stage==="prompt")?._sum.count??0,registered=stages.find(s=>s.stage==="registered")?._sum.count??0;
  cards.conversion={action:"השוואת פתיחות טופס והרשמות",evidence:prompts+" פתיחות ו־"+registered+" אירועי הרשמה מדווחים מאז "+day+" UTC.",url:"#growth-funnel",benefit:"לזהות באיזו פעולה כדאי לבדוק את טופס ההרשמה",limit:"אפשר לפתוח טופס יותר מפעם אחת. הספירות אינן מזהות סיבת נטישה.",effort:"בדיקת מסלול במובייל"};
  cards.search={action:"בדיקת הזדמנויות לפי נתוני בעלות על הנכס",evidence:gscConfigured()?"קיימת תצורת Google. בדוח אפשר לראות אם הספק החזיר נתונים.":"חסר חשבון שירות מורשה לקריאת הנכס.",url:"/admin/analytics/search",benefit:"לבחור ביטוי ועמוד לפי חשיפות ומיקום מדודים",limit:"לפני תשובת הספק אין ראיה לדירוג.",effort:"בדיקת דוח הספק"};
  cards.spend={action:"בדיקת קמפיינים לפני הקצאת תקציב",evidence:(campaigns._sum.count??0)+" כניסות סווגו כממומנות מאז "+day+" UTC.",url:"#acquisition",benefit:"להעריך אם נאספו מספיק נתוני מקור",limit:"עלות מדיה והכנסות אינן נמדדות כאן. אין בסיס להצעת סכום השקעה.",effort:"סקירת מקורות"};
  const intent=/תקציב|קמפיין|הוצאה|marketing/i.test(question)?"spend":/גוגל|ביטוי|חיפוש|google/i.test(question)?"search":/הרשמ|המרה|convert/i.test(question)?"conversion":/טכני|שגיא|תקלה/i.test(question)&&cards.health?"health":"content";
  let order=[intent,...Object.keys(cards).filter(k=>k!==intent)],mode="תעדוף לפי נתוני האתר";
  if(process.env.OPENAI_API_KEY && process.env.KITA_EDITORIAL_MODEL!=="off" && rateLimit("growth-advice:"+auth.userId,3,60000)){
    try{
      // Only fixed evidence and a local intent category reach the provider. No raw admin question or identifiers.
      const response=await writeJson(prisma,"growth-advice","ranking","Rank the supplied recommendation IDs for this intent. Return JSON {order:[ids]}. Use only these IDs and no additional text.",JSON.stringify({intent,cards,latestReport:report?.end}),180) as {order?:unknown};
      if(Array.isArray(response?.order)){
        const ranked=response.order.filter((k):k is string=>typeof k==="string"&&Object.hasOwn(cards,k));
        if(ranked.length){order=[...new Set([...ranked,...order])];mode="תעדוף AI על סמך נתוני האתר";}
      }
    }catch{mode="תעדוף לפי נתוני האתר · המודל לא היה זמין במסגרת התקציב";}
  }
  return {mode,cards:order.slice(0,3).map(k=>cards[k])};
}
