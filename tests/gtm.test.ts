import { describe, expect, it } from "vitest";
import vm from "node:vm";
import { gtmHeadSnippet, GTM_ID } from "@/components/ui/GoogleTagManager";

function run(cookie: string) {
  const inserted: { src?: string }[] = [];
  const first = { parentNode: { insertBefore: (el: { src?: string }) => inserted.push(el) } };
  const document = { cookie, getElementsByTagName: () => [first], createElement: () => ({}) as { src?: string } };
  const window: Record<string, unknown> = {};
  const ctx = vm.createContext({ window, document });
  (ctx as unknown as { dataLayer?: unknown }).dataLayer = undefined;
  vm.runInContext("var dataLayer; " + gtmHeadSnippet().replace("window.dataLayer=window.dataLayer||[];", "window.dataLayer=dataLayer=window.dataLayer||[];"), ctx);
  const layer = window.dataLayer as unknown[];
  const consent = Array.from(layer[0] as ArrayLike<unknown>) as [string, string, Record<string, string>];
  return { consent, inserted };
}

describe("Google Tag Manager head snippet", () => {
  it("loads the container with every consent type denied for a new visitor", () => {
    const { consent, inserted } = run("");
    expect(consent[0]).toBe("consent");
    expect(consent[1]).toBe("default");
    expect(consent[2]).toEqual({ ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" });
    expect(inserted[0].src).toBe("https://www.googletagmanager.com/gtm.js?id=" + GTM_ID);
  });
  it("grants analytics only, never advertising, after the visitor allowed measurement", () => {
    const { consent } = run("x=1; kita_traffic_v1=allow");
    expect(consent[2].analytics_storage).toBe("granted");
    expect(consent[2].ad_storage).toBe("denied");
    expect(run("kita_traffic_v1=essential").consent[2].analytics_storage).toBe("denied");
  });
});
