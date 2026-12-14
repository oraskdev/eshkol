import { afterEach, expect, it, vi } from "vitest";
import { ga4EndDay, readGa4Report } from "../src/lib/growth/ga4";
import { accessToken, GscError } from "../src/lib/gsc/client";

vi.mock("../src/lib/gsc/client", async importOriginal => ({
  ...await importOriginal<typeof import("../src/lib/gsc/client")>(),
  accessToken: vi.fn(async () => "fixture-token"),
}));
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.clearAllMocks(); });

function property(response: Response) {
  vi.stubEnv("GA4_PROPERTY_ID", "12345");
  vi.stubEnv("GA4_SERVICE_ACCOUNT_JSON", JSON.stringify({client_email:"reader@example.invalid",private_key:"PRIVATE KEY fixture"}));
  const request = vi.fn(async () => response);
  vi.stubGlobal("fetch",request);
  return request;
}

function row(date: string, users: number, views: number) {
  return { dimensionValues: [{ value: date }], metricValues: [{value:String(users)}, {value:String(views)}] };
}
function batch(rows: unknown[], activeUsers=11, views=29) {
  return Response.json({reports:[
    {rows:[{metricValues:[...row("",activeUsers,views).metricValues,{value:"16"}]}],metadata:{timeZone:"Asia/Jerusalem"}},
    {rows,metadata:{timeZone:"Asia/Jerusalem"}}
  ]});
}

it("keeps period users separate, preserves a measured zero and leaves missing days blank", async () => {
  const request=property(batch([row("20261204",9,17),row("20261201",7,12),row("20261203",0,0)]));
  expect(await readGa4Report("2026-12-01","2026-12-04")).toEqual({state:"ok",totals:{activeUsers:11,views:29,sessions:16},timeZone:"Asia/Jerusalem",daily:[
    {date:"2026-12-01",state:"visible",counts:{activeUsers:7,views:12}},
    {date:"2026-12-02",state:"missing"},
    {date:"2026-12-03",state:"visible",counts:{activeUsers:0,views:0}},
    {date:"2026-12-04",state:"visible",counts:{activeUsers:9,views:17}},
  ]});
  expect(vi.mocked(accessToken).mock.calls[0][3]).toBe("https://www.googleapis.com/auth/analytics.readonly");
  const query={dateRanges:[{startDate:"2026-12-01",endDate:"2026-12-04"}],metrics:[{name:"activeUsers"},{name:"screenPageViews"}]};
  expect(request).toHaveBeenCalledTimes(1);
  expect(request).toHaveBeenCalledWith("https://analyticsdata.googleapis.com/v1beta/properties/12345:batchRunReports",expect.objectContaining({
    body:JSON.stringify({requests:[{...query,metrics:[...query.metrics,{name:"sessions"}]},{...query,dimensions:[{name:"date"}]}]}),
  }));
});

it("removes small groups and the total that could disclose them by subtraction",async()=>{
  property(batch([row("20261201",4,17),row("20261202",7,12)]));
  expect(await readGa4Report("2026-12-01","2026-12-02")).toEqual({state:"ok",totals:null,timeZone:"Asia/Jerusalem",daily:[
    {date:"2026-12-01",state:"suppressed"},
    {date:"2026-12-02",state:"visible",counts:{activeUsers:7,views:12}},
  ]});
});

it("keeps valid totals separate from malformed or unavailable daily data",async()=>{
  const d=row("20261201",10,14);
  for(const rows of [[d,d],[],[row("20261131",8,19)],[row("20261203",7,12)],[row("20261201",6,-1)]]){
    property(batch(rows));
    expect(await readGa4Report("2026-12-01","2026-12-02")).toMatchObject({state:"ok",daily:null,totals:{activeUsers:11,views:29,sessions:16}});
  }
});

it.each([
  [403, {error:{details:[{reason:"SERVICE_DISABLED"}]}}, "api-disabled"],
  [403, {}, "permission"], [200, {}, "unavailable"], [429, {}, "quota"], [401, {}, "credentials"],
])("handles report HTTP %s without creating a visitor count", async (status, body, state) => {
  property(Response.json(body,{status:Number(status)}));
  expect(await readGa4Report("2026-12-01","2026-12-10")).toEqual({state});
});

it("identifies the affected Analytics Data API project from Google's disabled-service response", async () => {
  for (const [consumer, expected] of [
    ["projects/123456", { state: "api-disabled", projectNumber: "123456" }],
    ["https://example.invalid/projects/123456", { state: "api-disabled" }],
  ] as const) {
    property(Response.json({ error: { details: [{
      reason: "SERVICE_DISABLED", metadata: { service: "analyticsdata.googleapis.com", consumer },
    }] } }, { status: 403 }));
    expect(await readGa4Report("2026-12-01", "2026-12-10")).toEqual(expected);
  }
});

it("uses the property time zone at the cached check instant across midnight", () => {
  const checkedAt = "2026-12-11T22:30:00Z";
  expect(ga4EndDay("2026-12-11", checkedAt, "Asia/Jerusalem")).toBe("closed");
  expect(ga4EndDay("2026-12-12", checkedAt, "Asia/Jerusalem")).toBe("partial");
  expect(ga4EndDay("2026-12-12", checkedAt, "America/New_York")).toBe("future");
  expect(ga4EndDay("2026-12-11", checkedAt, "America/New_York")).toBe("partial");
  expect(ga4EndDay("2026-12-11", checkedAt, "bad-zone")).toBe("unknown");
  expect(ga4EndDay("2026-12-11", checkedAt)).toBe("unknown");
});

it("flags sampling and privacy thresholds only when indicated by Google", async () => {
  const rows = [{metricValues:[{value:"30"},{value:"96"},{value:"43"}]}];
  property(Response.json({reports:[{rows,metadata:{subjectToThresholding:true}},{metadata:{samplingMetadatas:[{samplesReadCount:"75",samplingSpaceSize:"100"}]}}]}));
  expect(await readGa4Report("2026-12-01","2026-12-10")).toEqual({
    state:"ok", totals:{activeUsers:30, views:96,sessions:43}, daily:null, sampled:true, thresholded:true,
  });
  property(Response.json({reports:[{rows,metadata:{subjectToThresholding:false,samplingMetadatas:[]}},{rows:[]}]}));
  expect(await readGa4Report("2026-12-01","2026-12-10")).toEqual({state:"ok",totals:{activeUsers:30,views:96,sessions:43},daily:null});
});

it("displays only the Google service address used by each report", async () => {
  const { googleReportingIdentities } = await import("../src/lib/growth/ga4");
  const reader = "reader@school.iam.gserviceaccount.com";
  const search = "search@school.iam.gserviceaccount.com";
  const key = (client_email: string) => JSON.stringify({ client_email, private_key: "PRIVATE KEY fixture" });
  vi.stubEnv("GA4_PROPERTY_ID", " 12345 ");
  vi.stubEnv("GSC_SERVICE_ACCOUNT_JSON", Buffer.from(key(search)).toString("base64"));
  vi.stubEnv("GA4_SERVICE_ACCOUNT_JSON", "");
  expect(googleReportingIdentities()).toEqual({ analytics: search, search, property: "12345" });
  vi.stubEnv("GA4_SERVICE_ACCOUNT_JSON", key(reader));
  expect(googleReportingIdentities()).toEqual({ analytics: reader, search, property: "12345" });
  vi.stubEnv("GA4_SERVICE_ACCOUNT_JSON", "invalid");
  expect(googleReportingIdentities().analytics).toBeNull();
  vi.stubEnv("GA4_PROPERTY_ID", "invalid");
  vi.stubEnv("GSC_SERVICE_ACCOUNT_JSON", key("someone@example.org"));
  expect(googleReportingIdentities()).toEqual({ analytics: null, search: null, property: null });
  vi.stubEnv("GSC_SERVICE_ACCOUNT_JSON", "");
  vi.stubEnv("KITA_SEARCH_CONSOLE_SERVICE_ACCOUNT", key(search));
  vi.stubEnv("GA4_SERVICE_ACCOUNT_JSON", "");
  expect(googleReportingIdentities()).toEqual({ analytics: search, search, property: null });
});

it("keeps measured zero sessions and withholds small or malformed counts", async () => {
  for (const [value, expected] of [["0", 0], ["2", null], ["", null], ["12", 12], ["5.5", null]] as const) {
    property(Response.json({reports:[{rows:[{metricValues:[{value:"9"},{value:"18"},{value}]}]},{}]}));
    expect(await readGa4Report("2026-12-01","2026-12-05")).toMatchObject({
      state:"ok", totals:{activeUsers:9,views:18,sessions:expected},
    });
  }
});

it("does not send a GA4 query or leak a message after a token rejection", async () => {
  const request = property(batch([]));
  vi.mocked(accessToken).mockRejectedValueOnce(new GscError(400, "sensitive", { state: "credentials" }));
  expect(await readGa4Report("2026-12-01","2026-12-10")).toEqual({ state: "credentials" });
  expect(request).not.toHaveBeenCalled();
});
