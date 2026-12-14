import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { GoogleFailure } from "@/app/(national)/admin/growth/GoogleFailure";
import { reportFailure } from "@/lib/gsc/report-failure";

it("builds only trusted project links from provider failures", () => {
  for (const product of ["search", "ga4"] as const) {
    const service = product === "search" ? "searchconsole.googleapis.com" : "analyticsdata.googleapis.com";
    const failure = reportFailure(403, { error: { message: "private detail", details: [null,
      {reason:"SERVICE_DISABLED", metadata:{service, consumer:"projects/125", activationUrl:"https://example.invalid"}}
    ]}}, product);
    const html = renderToStaticMarkup(GoogleFailure({ product, failure }));
    expect(html).toContain("https://console.cloud.google.com/apis/library/"+service+"?project=125");
    expect(html).toContain('role="status"');
    expect(html).not.toMatch(/private detail|example.invalid/);
    expect(reportFailure(403, {error:{details:[{reason:"SERVICE_DISABLED",metadata:{service:"other"}}]}}, product))
      .toEqual({state:"permission"});
  }
});

it("treats throttling as a reason to wait, without prompting for new permissions", () => {
  const failure = reportFailure(403, {error:{details:[{reason:"QUOTA_EXCEEDED"}]}}, "ga4");
  expect(failure).toEqual({state:"quota"});
  const html = renderToStaticMarkup(GoogleFailure({product:"ga4",failure}));
  expect(html).toContain("מכסה");
  expect(html).not.toContain("href=");
});
