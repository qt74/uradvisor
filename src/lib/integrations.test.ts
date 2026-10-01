import { afterEach, describe, expect, it, vi } from "vitest";
import { deliverEmail, emailShell, OWNER_EMAIL } from "./notify.server";
import { validatePriceUpdate, scrapeOfficialPrices } from "./firecrawl.server";
import { plans } from "@/data/plans";
import { computeWeights } from "./scoring";
import { planGuide } from "./plan-guide";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
describe("real email adapter", () => {
  it("never reports success without credentials", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect(await deliverEmail({ to: OWNER_EMAIL, subject: "test", html: "", text: "" })).toEqual({
      sent: false,
      reason: "email_not_configured",
    });
  });
  it("uses the fixed owner recipient and preserves Arabic", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("EMAIL_FROM", "URAdvisor <alerts@uradvisor.com>");
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: "test-email" })));
    vi.stubGlobal("fetch", fetcher);
    const result = await deliverEmail({
      to: OWNER_EMAIL,
      subject: "مقارنة",
      html: emailShell("مقارنة", "<p>مرحبا</p>", "ar"),
      text: "مرحبا",
      idempotencyKey: "same-attempt",
    });
    expect(result).toEqual({ sent: true, id: "test-email" });
    const request = fetcher.mock.calls[0]![1];
    expect(JSON.parse(request.body).to).toEqual([OWNER_EMAIL]);
    expect(request.headers["Idempotency-Key"]).toBe("same-attempt");
    expect(JSON.parse(request.body).html).toContain('dir="rtl"');
  });
  it("does not turn provider rejection into success", async () => {
    vi.stubEnv("RESEND_API_KEY", "test");
    vi.stubEnv("EMAIL_FROM", "test");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("denied", { status: 403 })));
    expect(
      (await deliverEmail({ to: OWNER_EMAIL, subject: "test", html: "", text: "" })).sent,
    ).toBe(false);
  });
  it("blocks arbitrary recipients", async () => {
    vi.stubEnv("RESEND_API_KEY", "test");
    vi.stubEnv("EMAIL_FROM", "test");
    expect(
      (await deliverEmail({ to: "other@example.com", subject: "test", html: "", text: "" })).reason,
    ).toBe("recipient_not_allowed");
  });
});
describe("official price validation", () => {
  const plan = plans.find((p) => p.id === "ooredoo-shahry-go")!;
  const evidence = plan.name + " monthly QAR 150, QAR 10 off for 3 months.";
  const row = {
    id: plan.id,
    name: plan.name,
    currency: "QAR",
    billing: "monthly",
    price: 150,
    discountStatus: "yes",
    discount: { type: "fixed_off", value: 10, months: 3 },
    evidence,
  };
  it("accepts a price with exact source evidence", () => {
    expect(validatePriceUpdate(plan, row, evidence).priceMonthly).toBe(150);
  });
  it("rejects extraction unsupported by the page", () =>
    expect(() => validatePriceUpdate(plan, row, "different text")).toThrow("evidence"));
  it("does not mistake a different decimal price for evidence", () => {
    const text = plan.name + " monthly QAR 150x5, no discount.";
    expect(() =>
      validatePriceUpdate(
        plan,
        {
          ...row,
          price: 150.5,
          discountStatus: "no",
          discount: null,
          evidence: text,
        },
        text,
      ),
    ).toThrow("evidence");
  });
  it("rejects missing discount terms", () =>
    expect(() =>
      validatePriceUpdate(plan, { ...row, discountStatus: "unknown" }, evidence),
    ).toThrow("review"));
  it("rejects weekly prices posing as monthly", () =>
    expect(() => validatePriceUpdate(plan, { ...row, billing: "28_days" }, evidence)).toThrow(
      "interval",
    ));
  it("does not scrape without a key", async () => {
    vi.stubEnv("FIRECRAWL_API_KEY", "");
    await expect(scrapeOfficialPrices([plan])).rejects.toThrow("configured");
  });
});
describe("Arabic plan replies", () => {
  it("states a three-month discount and both prices", () => {
    const p = {
      ...plans[0]!,
      name: "Test Plan",
      priceMonthly: 100,
      promo: { type: "percent_off" as const, value: 20, months: 3, label: "20% off" },
    };
    const reply = planGuide("Test Plan", "ar", [p]);
    expect(reply).toContain("3 أشهر");
    expect(reply).toContain("80");
    expect(reply).toContain("100");
    expect(reply.split("\n").filter((s) => s.startsWith("- ")).length).toBeLessThanOrEqual(6);
  });
  it("retains plan context for cancellation follow-ups", () => {
    const reply = planGuide("وماذا عن الإلغاء؟", "ar", plans, "Shahry+ Go");
    expect(reply).toContain("Shahry+ Go");
    expect(reply).toContain("الشروط غير متوفرة");
  });
  it("excludes unverifiable coverage from weights", () =>
    expect(
      computeWeights({
        budget: 200,
        dataGb: 20,
        minutes: 0,
        sms: 0,
        contract: "any",
        roaming: false,
        priority: "coverage",
      }).coverage,
    ).toBe(0));
});
