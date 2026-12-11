import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { ProviderStatus } from "@/app/(national)/admin/growth/ProviderStatus";

const data = vi.hoisted(() => ({
  circuit: vi.fn(),
  charge: vi.fn(),
}));
vi.mock("@/lib/db", () => ({
  prisma: {
    providerCircuit: { findUnique: data.circuit },
    editorialCharge: { findFirst: data.charge, groupBy: async () => [] },
    editorialLearningDraft: { count: async () => 0 },
  },
}));

const createdAt = new Date("2026-08-05T08:15:00Z");
const lastSuccessAt = new Date("2026-07-03T11:00:00Z");
const localTime = (date: Date) =>
  new Intl.DateTimeFormat("he-IL", { timeZone: "Asia/Jerusalem", dateStyle: "short", timeStyle: "short" }).format(date);

it("shows the OpenAI success time separately from a later metered request on another model", async () => {
  data.circuit.mockResolvedValue({ state: "closed", lastSuccessAt });
  data.charge.mockResolvedValue({ createdAt, model: "another-model", task: "test-news" });
  const html = renderToStaticMarkup(await ProviderStatus());

  expect(data.circuit).toHaveBeenCalledWith({ where: { provider: "openai" } });
  expect(html).toContain(`הצלחה אחרונה ב־OpenAI</span><strong>${localTime(lastSuccessAt)}</strong>`);
  expect(html).toContain(`(כל הספקים)</span><strong>${localTime(createdAt)}</strong>`);
  expect(html).toContain("<bdi>another-model</bdi> · <bdi>test-news</bdi>");
});

it("keeps OpenAI success unknown when the only evidence is a charge elsewhere", async () => {
  data.circuit.mockResolvedValue(null);
  data.charge.mockResolvedValue({ createdAt, model: "another-model", task: "test-news" });
  const html = renderToStaticMarkup(await ProviderStatus());

  expect(html).toContain("טרם נרשמה הצלחה");
  expect(html).toContain("הצלחה אחרונה ב־OpenAI</span><strong>—</strong>");
  expect(html).toContain(localTime(createdAt));
});
