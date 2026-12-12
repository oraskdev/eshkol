import { afterEach, expect, it, vi } from "vitest";
import { ga4EndDay, readGa4Report } from "../src/lib/growth/ga4";
import { accessToken } from "../src/lib/gsc/client";

vi.mock("../src/lib/gsc/client", () => ({ accessToken: vi.fn(async () => "fixture-token") }));
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.clearAllMocks(); });

function property(response: Response) {
  vi.stubEnv("GA4_PROPERTY_ID", "12345");
  vi.stubEnv("GA4_SERVICE_ACCOUNT_JSON", JSON.stringify({client_email:"reader@example.invalid",private_key:"PRIVATE KEY fixture"}));
  const request = vi.fn(async () => response);
  vi.stubGlobal("fetch",request);
  return request;
}

it("keeps an explicit zero, selects the requested dates and requests only analytics read access", async () => {
  const request=property(Response.json({rows:[{metricValues:[{value:"0"},{value:"12"}]}],metadata:{timeZone:"Asia/Jerusalem"}}));
  expect(await readGa4Report("2026-12-01","2026-12-10")).toEqual({state:"ok",activeUsers:0,views:12,timeZone:"Asia/Jerusalem"});
  expect(vi.mocked(accessToken).mock.calls[0][3]).toBe("https://www.googleapis.com/auth/analytics.readonly");
  expect(request).toHaveBeenCalledWith("https://analyticsdata.googleapis.com/v1beta/properties/12345:runReport",expect.objectContaining({
    body:JSON.stringify({dateRanges:[{startDate:"2026-12-01",endDate:"2026-12-10"}],metrics:[{name:"activeUsers"},{name:"screenPageViews"}]}),
  }));
});

it.each([
  [403, {error:{details:[{reason:"SERVICE_DISABLED"}]}}, "api-disabled"],
  [403, {}, "permission"], [200, {}, "unavailable"], [429, {}, "unavailable"],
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
  const rows = [{metricValues:[{value:"30"},{value:"96"}]}];
  property(Response.json({rows,metadata:{subjectToThresholding:true,samplingMetadatas:[{samplesReadCount:"75",samplingSpaceSize:"100"}]}}));
  expect(await readGa4Report("2026-12-01","2026-12-10")).toEqual({
    state:"ok", activeUsers:30, views:96, sampled:true, thresholded:true,
  });
  property(Response.json({rows,metadata:{subjectToThresholding:false,samplingMetadatas:[]}}));
  expect(await readGa4Report("2026-12-01","2026-12-10")).toEqual({state:"ok",activeUsers:30,views:96});
});
