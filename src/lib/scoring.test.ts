import { describe, expect, it } from "vitest";
import { plans } from "@/data/plans";
import { computeWeights, overageMonthly, recommend, type UserProfile } from "@/lib/scoring";
import { promoSchedule } from "@/lib/promo";

const reference: UserProfile = {
  budget: 150,
  dataGb: 30,
  minutes: 400,
  sms: 50,
  contract: "12",
  roaming: true,
  priority: "cost",
};

const byId = (id: string) => plans.find((p) => p.id === id)!;

describe("weights", () => {
  it("derives the expected weights for the reference case", () => {
    const w = computeWeights(reference);
    expect(w.cost).toBeCloseTo(0.39, 3);
    expect(Number(w.data.toFixed(3))).toBe(0.162);
    expect(w.voice).toBeCloseTo(0.072, 3);
    expect(w.sms).toBeCloseTo(0.036, 3);
    expect(w.contract).toBeCloseTo(0.108, 3);
    expect(w.roaming).toBeCloseTo(0.144, 3);
    expect(w.coverage).toBeCloseTo(0.087, 3);
    expect(Object.values(w).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
  });

  it("drops roaming, voice and SMS weight when they are not needed", () => {
    const w = computeWeights({ ...reference, roaming: false, minutes: 0, sms: 0 });
    expect(w.roaming).toBe(0);
    expect(w.voice).toBe(0);
    expect(w.sms).toBe(0);
    expect(Object.values(w).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
  });
});

describe("reference case on the live dataset", () => {
  it("picks the cheapest plan with enough data when cost matters most", () => {
    const { winner, ranked } = recommend(plans, reference);
    const cheapestFit = Math.min(
      ...ranked.filter((r) => r.subScores.data >= 1).map((r) => r.effectiveMonthly),
    );
    expect(winner.effectiveMonthly).toBe(cheapestFit);
    expect(winner.plan.id).toBe("vodafone-postpaid-extra");
    // Cheap plans with too little data no longer win on price alone
    expect(winner.effectiveDataGb).toBeGreaterThanOrEqual(reference.dataGb);
    expect(winner.effectiveMonthly).toBe(180);
  });

  it("picks Hala Super 125 as the cross-operator runner-up", () => {
    const { runnerUp } = recommend(plans, reference);
    expect(runnerUp?.plan.id).toBe("ooredoo-hala-super-125");
    expect(runnerUp?.plan.operator).toBe("Ooredoo");
  });

  it("ranks every plan and keeps scores in descending order after the winner", () => {
    const { ranked } = recommend(plans, reference);
    expect(ranked).toHaveLength(plans.length);
    for (let i = 2; i < ranked.length; i++) {
      expect(ranked[i - 1]!.score).toBeGreaterThanOrEqual(ranked[i]!.score);
    }
  });

  it("charges Postpaid+ Essential for the 15 GB it is short", () => {
    const plan = byId("vodafone-postpaid-essential");
    // 15 GB over at QAR 10/GB, minutes and SMS are within the allowance
    expect(overageMonthly(plan, reference)).toBe(150);
  });
});

describe("promo schedule", () => {
  it("prices a fixed discount over the horizon and reports the drop-out", () => {
    const s = promoSchedule(byId("ooredoo-shahry-go"))!;
    expect(s.kind).toBe("price");
    expect(s.months).toBe(4);
    expect(s.promoMonthly).toBe(130);
    expect(s.fullMonthly).toBe(140);
    expect(s.totalSaving).toBe(40);
    // 4 months at 130 + 8 months at 140, averaged over 12
    expect(s.averageMonthly).toBeCloseTo(136.67, 2);
    expect(s.dropOutLabel).toContain("month 5");
  });

  it("treats bonus data as extra allowance, not a discount", () => {
    const plan = byId("ooredoo-hala-super-100");
    const s = promoSchedule(plan)!;
    expect(s.kind).toBe("bonus_data");
    expect(s.promoMonthly).toBe(plan.priceMonthly);
    const scored = recommend([plan], reference).winner;
    expect(scored.effectiveDataGb).toBe(18.4);
  });

  it("returns null for plans without a promo", () => {
    expect(promoSchedule(byId("vodafone-unlimited-plus"))).toBeNull();
  });
});

describe("dataset integrity", () => {
  it("has both operators, unique ids and sane prices", () => {
    expect(plans.some((p) => p.operator === "Ooredoo")).toBe(true);
    expect(plans.some((p) => p.operator === "Vodafone")).toBe(true);
    expect(new Set(plans.map((p) => p.id)).size).toBe(plans.length);
    for (const p of plans) {
      expect(p.priceMonthly).toBeGreaterThan(0);
      expect(p.sourceUrl).toMatch(/^https:\/\//);
      expect(p.coverageScore).toBeGreaterThan(0);
      expect(p.coverageScore).toBeLessThanOrEqual(100);
    }
  });
});
