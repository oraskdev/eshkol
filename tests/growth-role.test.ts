import notices from "../content/news/education-notices.json";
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

it("exports only current public editions and saved timing after Jerusalem midnight",async()=>{
  role.isSuperAdmin=true;
  const base="https://kitaalef.test/admin/growth/export?report=news-editions&day=";
  const get=(date:string)=>GET(new Request(base+date));
  const now=new Date("2026-12-20T22:04:00Z");
  vi.useFakeTimers({toFake:["Date"]});
  vi.setSystemTime(now);
  const network=vi.spyOn(globalThis,"fetch").mockRejectedValue(new Error("Provider call"));
  try {
    const {slug,title,intro,sections,resource}=notices.find(n=>n.slug==="missouri-game-reconstructions")!;
    const row={slug,title,intro,sections,resource,publishedAt:new Date("2026-12-20T22:00Z"),updatedAt:now,
      status:"PUBLISHED",origin:"test",category:"education",channel:"news",evidence:[],version:"1"};
    expect((await get("2026-12-20")).status).toBe(409);
    expect((await get("2026-12-21&day=2026-12-20")).status).toBe(400);
    expect((await (await get("2026-12-21")).text()).split("\r\n")).toHaveLength(1);
    await prisma.publication.createMany({data:[
      row,{...row,slug:"private-example",status:"DRAFT"},{...row,slug:"yesterday",publishedAt:new Date(+row.publishedAt-1)},
      {...row,slug:"future",publishedAt:new Date(+now+1)},{...row,slug:"../../classroom"},
    ]});
    const path="/news/"+slug;
    await prisma.seoUrlStatus.create({data:{section:"news",path,url:"https://kitaalef.com"+path,inspectedAt:now,
      verdict:"ERROR",googleCanonical:"https://kitaalef.com/private-example",lastCrawlAt:new Date(+now-1000)}});
    const result=await get("2026-12-21");
    expect(result.status).toBe(200);
    expect(result.headers.get("cache-control")).toContain("no-store");
    expect(result.headers.get("x-robots-tag")).toBe("noindex");
    expect(result.headers.get("content-disposition")).toContain("news-editions-2026-12-21.csv");
    const body=await result.text();
    expect(body.split("\r\n")).toHaveLength(5);
    expect(body).toContain('"he","'+path+'"');
    expect(body).toContain('"'+now.toISOString()+'","","failed"');
    expect(body.match(/"missing"/g)).toHaveLength(3);
    expect(body).not.toMatch(/private-example|classroom|yesterday|future/);
    const lines = body.split("\r\n");
    expect(lines[0]).toMatch(/"canonical_choice"$/);
    expect(lines.slice(1).every(line => line.endsWith('"unknown"'))).toBe(true);
    await prisma.seoUrlStatus.createMany({data:["en","ar"].map(language => ({
      section:"news", path:"/"+language+path, url:"https://kitaalef.com/"+language+path, inspectedAt:now, verdict:"PASS",
      googleCanonical:language === "en" ? "https://kitaalef.com/en"+path : "https://example.org/never-export",
    }))});
    const refreshed=await (await get("2026-12-21")).text();
    expect(refreshed).toMatch(/"en","\/en\/news\/[^\r\n]+"same"$/m);
    expect(refreshed).toMatch(/"ar","\/ar\/news\/[^\r\n]+"different"$/m);
    expect(refreshed).not.toMatch(/never-export|private-example|https:/);
    await prisma.publication.update({where:{slug},data:{intro:"תיקון",title:"=UNSAFE()"}});
    const corrected=await (await get("2026-12-21")).text();
    expect(corrected.split("\r\n")).toHaveLength(2);
    expect(corrected).not.toMatch(/UNSAFE|\/en\/news/);
    expect(network).not.toHaveBeenCalled();
    vi.spyOn(prisma.publication,"findMany").mockRejectedValueOnce(new Error("private database error"));
    const failed=await get("2026-12-21");
    expect(failed.status).toBe(503);
    expect(failed.headers.get("content-disposition")).toBeNull();
    expect(await failed.text()).not.toContain("database");
  } finally {
    vi.useRealTimers();vi.restoreAllMocks();role.isSuperAdmin=false;
  }
},30000);

it("exports seven closed Jerusalem days without counting a quiet day as a translation gap", async () => {
  const request=(params:string)=>GET(new Request("https://kitaalef.test/admin/growth/export?report=news-week&"+params));
  role.isSuperAdmin=true;
  vi.useFakeTimers({toFake:["Date"]});
  vi.setSystemTime(new Date("2026-12-20T22:05:00Z"));
  const network=vi.spyOn(globalThis,"fetch").mockRejectedValue(new Error("Provider call"));
  try {
    const query="day=2026-12-21";
    expect((await request(query+"&report=news-editions")).status).toBe(400);
    expect((await request(query+"&day=2026-12-21")).status).toBe(400);
    expect((await request(query+"&path=private")).status).toBe(400);
    expect((await request("day=2026-12-20")).status).toBe(409);
    const {slug,title,intro,sections,resource}=notices.find(n=>n.slug==="missouri-game-reconstructions")!;
    const row={slug,title,intro,sections,resource,publishedAt:new Date("2026-12-13T22:00Z"),
      status:"PUBLISHED",origin:"test",category:"education",channel:"news",evidence:[],version:"1"};
    await prisma.publication.createMany({data:[
      row, {...row,slug:"unreviewed",title:"=PRIVATE",publishedAt:new Date("2026-12-20T21:59:59Z")},
      {...row,slug:"prior",publishedAt:new Date(+row.publishedAt-1)},
      {...row,slug:"today",publishedAt:new Date("2026-12-20T22:00Z")},
      {...row,slug:"draft",status:"DRAFT"},
    ]});
    const result=await request(query);
    expect(result.status).toBe(200);
    expect(result.headers.get("content-disposition")).toContain("news-week-2026-12-14-2026-12-20.csv");
    expect(result.headers.get("cache-control")).toBe("private, no-store");
    expect(result.headers.get("x-robots-tag")).toBe("noindex");
    const text=await result.text();
    expect(text).not.toMatch(/PRIVATE|unreviewed|missouri|draft|today|2026-12-21/);
    const lines=text.split("\r\n").slice(1);
    expect(lines).toHaveLength(28);
    expect(lines.slice(0,4).every(line=>line.endsWith('"1","1","0","10","9","9"'))).toBe(true);
    expect(lines.slice(4,24).every(line=>line.endsWith('"0","0","0","10","10","10"'))).toBe(true);
    expect(lines).toContain('"2026-12-20","he","1","1","0","10","9","9"');
    for(const locale of ["en","ar","ru"])
      expect(lines).toContain('"2026-12-20","'+locale+'","1","0","1","10","9","10"');
    await prisma.publication.update({where:{slug},data:{intro:"correction"}});
    expect(await (await request(query)).text()).toContain('"2026-12-14","ru","1","0","1","10","9","10"');
    vi.spyOn(prisma.publication,"findMany").mockRejectedValueOnce(new Error("private error"));
    const failed=await request(query);
    expect(failed.status).toBe(503);
    expect(failed.headers.get("content-disposition")).toBeNull();
    expect(await failed.text()).not.toContain("private");
    expect(network).not.toHaveBeenCalled();
  } finally {
    vi.useRealTimers();vi.restoreAllMocks();role.isSuperAdmin=false;
  }
},30000);

it("exports the weekly activity gaps without article records or unreviewed hosts", async () => {
  const request=(query="day=2026-12-31")=>GET(new Request("https://kitaalef.test/admin/growth/export?report=news-activity-gaps&"+query));
  const network=vi.spyOn(globalThis,"fetch").mockRejectedValue(new Error("Provider call"));
  vi.useFakeTimers({toFake:["Date"]});
  vi.setSystemTime(new Date("2026-12-30T22:05:00Z"));
  try {
    role.isSuperAdmin=false;
    expect((await request()).status).toBe(403);
    role.isSuperAdmin=true;
    expect((await request("day=2026-12-31&day=2026-12-30")).status).toBe(400);
    expect((await request("day=2026-12-31&path=private")).status).toBe(400);
    expect((await request("day=2026-12-30")).status).toBe(409);
    expect((await (await request()).text()).split("\r\n")).toHaveLength(1);

    function story(key:string, day:number) {
      const {slug,title,intro,sections,resource,url}=notices.find(n=>n.slug===key)!;
      return {slug,title,intro,sections,resource,publishedAt:new Date(Date.UTC(2026,11,day,22)),
        status:"PUBLISHED",origin:"test",category:"education",channel:"news",evidence:[{url}],version:"1"};
    }
    await prisma.publication.createMany({data:[
      story("marquette-king-service-series",26),
      story("marquette-verify-unexpected-requests",27),
      story("marquette-campus-maintenance-window",23),
      {...story("utah-ski-steering",29),evidence:[{url:"https://unreviewed.invalid/"}]},
      {...story("marquette-views-users-sessions",28),intro:"private correction"},
      {...story("utah-two-guitars",28),status:"DRAFT"},
      story("clemson-historian-flag",30),
    ]});
    const result=await request();
    expect(result.status).toBe(200);
    expect(result.headers.get("content-disposition")).toContain("news-activity-gaps-2026-12-24-2026-12-30.csv");
    expect(result.headers.get("x-robots-tag")).toBe("noindex");
    expect(result.headers.get("cache-control")).toBe("private, no-store");
    const lines=(await result.text()).split("\r\n");
    expect(lines.slice(1)).toEqual([
      '"2026-12-24","2026-12-30","matched","today.marquette.edu","3","1","2","2","2026-12-24"',
      '"2026-12-24","2026-12-30","unmatched","","","","1","1","2026-12-30"',
    ]);
    vi.spyOn(prisma.publication,"findMany").mockRejectedValueOnce(new Error("private database error"));
    const failed=await request();
    expect(failed.status).toBe(503);
    expect(failed.headers.get("content-disposition")).toBeNull();
    expect(await failed.text()).not.toContain("private");
    expect(network).not.toHaveBeenCalled();
  } finally {
    vi.useRealTimers();vi.restoreAllMocks();role.isSuperAdmin=false;
  }
},30000);

it("limits supporting-source exports to the seven completed Jerusalem days and never includes evidence", async () => {
  const request = (query = "day=2027-01-02") => GET(new Request("https://kitaalef.test/admin/growth/export?report=news-sources&" + query));
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2027-01-01T22:02:00Z"));
  try {
    role.isSuperAdmin = false;
    expect((await request()).status).toBe(403);
    role.isSuperAdmin = true;
    expect((await request("day=2027-01-02&day=2027-01-02")).status).toBe(400);
    expect((await request("day=2027-01-01")).status).toBe(409);
    const stories = notices.filter(n => n.supportingSource).slice(-3);
    await prisma.publication.createMany({ data: stories.map(({ slug, title, intro, sections, resource, url, supportingSource }, i) => ({
      slug, title, intro, sections, resource, status: "PUBLISHED", origin: "test", category: "education", channel: "news",
      publishedAt: new Date(i === 2 ? "2027-01-01T22:00:00Z" : "2027-01-01T21:59:59Z"),
      evidence: [{ url, claimHash: "a".repeat(64) }, { url: supportingSource!.url, claimHash: (i ? "b" : "a").repeat(64) }],
      version: "1",
    })) });
    const response = await request();
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("x-robots-tag")).toBe("noindex");
    const text = await response.text();
    expect(text.split("\r\n")).toHaveLength(8);
    expect(text.split("\r\n").at(-1)).toBe('"2027-01-01","2","2","1","1"');
    expect(text).not.toMatch(/https:|aaaa|bbbb|2027-01-02/);
    vi.spyOn(prisma.publication, "findMany").mockRejectedValueOnce(new Error("private"));
    expect((await request()).status).toBe(503);
  } finally {
    vi.useRealTimers();
    vi.restoreAllMocks();
    role.isSuperAdmin = false;
  }
});
