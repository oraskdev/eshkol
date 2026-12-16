import {it,expect,vi} from "vitest";
import {afterAll, beforeEach} from "vitest";
import {prisma, resetDb} from "./helpers";
import {GET} from "@/app/(national)/admin/growth/export/route";
vi.mock("server-only",()=>({}));
const role = vi.hoisted(()=>({isSuperAdmin:false}));
vi.mock("@/lib/auth/session",()=>({requireZone:async(zone:string)=>{expect(zone).toBe("admin");return role;}}));
beforeEach(resetDb);
afterAll(() => prisma.$disconnect());
it("restricts national navigation exports and publishes only eligible route totals above the threshold",async()=>{
  const start="/learn/add-fractions-unlike-denominators",dest="/learn/mixed-number-improper-fraction";
  const signal=(path:string,bucket:string,count:number,day="2024-12-14")=>({day,path,bucket,count,kind:"navigation"});
  const from="2024-12-14",to="2024-12-15";
  const req=(p:string)=>GET(new Request("https://kitaalef.test/admin/growth/export?report=navigation&"+p));
  const period="from="+from+"&to="+to;
  const no=await req(period);expect(no.status).toBe(403);expect(no.headers.get("cache-control")).toContain("no-store");
  role.isSuperAdmin=true;
  expect((await req("from="+to+"&to="+from)).status).toBe(400);
  await prisma.growthSignal.createMany({data:[
    signal(dest,start,2),signal(dest,start,3,to),signal(dest,start,998,"2024-12-13"),
    signal(start,dest,2),signal("/admin/growth",dest,250),signal(dest,"/classroom/private",100)
  ]});
  const r=await req(period);
  expect(r.status).toBe(200);
  expect(r.headers.get("cache-control")).toBe("private, no-store");
  expect(r.headers.get("x-robots-tag")).toBe("noindex");
  const csv=await r.text();
  expect(csv.split("\r\n").slice(1)).toEqual([[start,dest,5,from,to].map(v=>'"'+v+'"').join(",")]);
  expect((await (await req(period+"&origin=games")).text()).split("\r\n")).toHaveLength(1);
},30000);
