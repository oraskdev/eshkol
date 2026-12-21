import {it,expect,vi} from "vitest";
vi.mock("server-only",()=>({}));
vi.mock("@/lib/auth/session",()=>({requireZone:vi.fn(async (zone:string)=>{expect(zone).toBe("admin");return {isSuperAdmin:false}})}));
vi.mock("@/lib/db",()=>({prisma:new Proxy({},{get(){throw new Error('unexpected database read')}})}));
import Growth from "@/app/(national)/admin/growth/page";
import Search from "@/app/admin/analytics/search/page";
import {GET} from "@/app/(national)/admin/growth/export/route";
it("restricts reports and rejects national exports before data reads for ordinary admins", async()=>{
  const net=vi.spyOn(globalThis,"fetch").mockRejectedValue(new Error("unexpected provider call"));
  for(const page of [Growth,Search]){
    const view=await page({searchParams:Promise.resolve({})});
    expect(view.type).toBe("p");
    expect(view.props.children).toContain("למנהל הראשי בלבד");
  }
  const res=await GET(new Request("https://kitaalef.com/admin/growth/export"));
  expect(res.status).toBe(403);
  expect(res.headers.get("cache-control")).toContain("no-store");
  const editions=await GET(new Request("https://kitaalef.com/admin/growth/export?report=news-editions&day=2026-12-21"));
  expect(editions.status).toBe(403);
  expect(editions.headers.get("content-disposition")).toBeNull();
  expect(editions.headers.get("cache-control")).toContain("no-store");
  const week=await GET(new Request("https://kitaalef.com/admin/growth/export?report=news-week&day=2026-12-21"));
  expect(week.status).toBe(403);
  expect(week.headers.get("content-disposition")).toBeNull();
  expect(week.headers.get("cache-control")).toContain("no-store");
  expect(net).not.toHaveBeenCalled();
});
