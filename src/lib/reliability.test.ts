import { describe, expect, it } from "vitest";
import { plans, type Plan } from "@/data/plans";
import { recommend, matchHeadline, overageMonthly, type UserProfile } from "@/lib/scoring";
import { chatInput } from "@/lib/chat-input";
import { planGuide } from "@/lib/plan-guide";
import { emailDraft } from "@/lib/email";

const profile: UserProfile = {
  budget: 150,
  dataGb: 30,
  minutes: 400,
  sms: 50,
  contract: "any",
  roaming: false,
  priority: "cost",
};

describe("recommendation boundaries", () => {
  it("reports an empty catalog explicitly", () =>
    expect(() => recommend([], profile)).toThrow("No plans"));
  it.each([0, -1, NaN, Infinity])("rejects invalid budget %s", (budget) =>
    expect(() => recommend(plans, { ...profile, budget })).toThrow(),
  );
  it("rejects negative usage", () =>
    expect(() => recommend(plans, { ...profile, minutes: -1 })).toThrow());
  it("keeps scores finite for zero usage and all priorities", () => {
    for (const priority of ["cost", "performance", "coverage"] as const) {
      for (const budget of [30, 150, 1000]) {
        const result = recommend(plans, {
          ...profile,
          budget,
          priority,
          dataGb: 0,
          minutes: 0,
          sms: 0,
        });
        for (const row of result!.ranked) {
          expect(Number.isFinite(row.score)).toBe(true);
          expect(row.score).toBeGreaterThanOrEqual(0);
          expect(row.score).toBeLessThanOrEqual(100);
        }
      }
    }
  });
  it("accounts for overage after temporary bonus data expires", () => {
    const plan: Plan = {
      ...plans[0]!,
      dataGb: 10,
      voiceMinutes: null,
      sms: null,
      contractMonths: 0,
      promo: { type: "bonus_data_gb", value: 20, months: 3, label: "3-month bonus" },
      overage: { dataPerGb: 5, voicePerMinute: 0, smsEach: 0 },
    };
    expect(overageMonthly(plan, profile)).toBe(75);
    expect(recommend([plan], profile)!.winner.subScores.data).toBeCloseTo(0.5);
  });
  it("does not advertise paid roaming passes as included", () => {
    const plan: Plan = {
      ...plans[0]!,
      roaming: { ...plans[0]!.roaming, includedDataGb: 0, includedMinutes: 0, dailyPassPrice: 30 },
    };
    const headline = matchHeadline(recommend([plan], profile)!.winner, {
      ...profile,
      roaming: true,
    });
    expect(headline.chips).toContain("Roaming pass costs extra");
    expect(headline.chips).not.toContain("Roaming included");
  });
  it("does not promise sufficient data when no plan fits", () => {
    const plan: Plan = { ...plans[0]!, dataGb: 1, promo: null };
    expect(matchHeadline(recommend([plan], profile)!.winner, profile).title).toContain(
      "Closest available fit",
    );
  });
});

describe("chat boundary and fallback", () => {
  const message = {
    id: "test",
    role: "user",
    parts: [{ type: "text", text: "Which plan is cheapest for 30 GB?" }],
  };
  it("accepts text-only user messages", () =>
    expect(chatInput.safeParse({ messages: [message] }).success).toBe(true));
  it("rejects user-supplied system messages", () =>
    expect(chatInput.safeParse({ messages: [{ ...message, role: "system" }] }).success).toBe(
      false,
    ));
  it("rejects oversized input", () =>
    expect(
      chatInput.safeParse({
        messages: [{ ...message, parts: [{ type: "text", text: "x".repeat(8001) }] }],
      }).success,
    ).toBe(false));
  it("returns catalog-backed results with a clear fallback label", () => {
    const result = planGuide(message.parts[0]!.text, "en");
    expect(result).toContain("not an AI response");
    expect(result).toContain("Postpaid+ Extra");
    expect(result).toContain("before overage");
  });
  it("answers the Arabic scoring prompt", () =>
    expect(planGuide("كيف تحتسب درجة التطابق؟", "ar")).toContain("تجمع الدرجة"));
});

describe("email drafts", () => {
  it("encodes subject and body without creating extra mail headers", () => {
    const url = new URL(emailDraft("friend@example.com", "Plan\r\nBcc: test", "A & B\nPrice: 100"));
    expect(url.protocol).toBe("mailto:");
    expect(url.searchParams.get("subject")).toBe("Plan  Bcc: test");
    expect(url.searchParams.get("body")).toBe("A & B\nPrice: 100");
    expect([...url.searchParams.keys()]).toEqual(["subject", "body"]);
  });
  it("rejects recipient query injection", () =>
    expect(() => emailDraft("a@example.com?bcc=b@example.com", "Hi", "Hi")).toThrow());
});
