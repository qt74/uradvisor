import type { Plan } from "@/data/plans";

export type ContractPref = "monthly" | "12" | "24" | "any";
export type Priority = "cost" | "performance" | "coverage";

export interface UserProfile {
  budget: number;
  dataGb: number;
  minutes: number;
  sms: number;
  contract: ContractPref;
  roaming: boolean;
  priority: Priority;
  currentOperator?: string | undefined;
}

export type Criterion = "cost" | "data" | "voice" | "sms" | "contract" | "roaming" | "coverage";

export const CRITERIA: Criterion[] = [
  "cost",
  "data",
  "voice",
  "sms",
  "contract",
  "roaming",
  "coverage",
];

export const CRITERION_LABEL: Record<Criterion, string> = {
  cost: "Cost",
  data: "Data",
  voice: "Minutes",
  sms: "SMS",
  contract: "Contract",
  roaming: "Roaming",
  coverage: "Coverage",
};

export type Weights = Record<Criterion, number>;
export type SubScores = Record<Criterion, number>;

export interface ScoredPlan {
  plan: Plan;
  score: number;
  subScores: SubScores;
  contributions: Record<Criterion, number>;
  horizon: number;
  avgPromoMonthly: number;
  overageMonthly: number;
  effectiveMonthly: number;
  effectiveDataGb: number | null;
  overBudget: boolean;
}

export const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Data allowance after any bonus_data_gb promo. null = unlimited. */
export function effectiveDataGb(plan: Plan): number | null {
  if (plan.dataGb === null) return null;
  if (plan.promo && plan.promo.type === "bonus_data_gb") {
    return plan.dataGb + plan.promo.value;
  }
  return plan.dataGb;
}

export function horizonFor(plan: Plan): number {
  return Math.max(plan.contractMonths, 12);
}

/** Average monthly list price over the horizon, accounting for price promos. */
export function avgPromoMonthly(plan: Plan): number {
  const horizon = horizonFor(plan);
  const price = plan.priceMonthly;
  const promo = plan.promo;
  if (!promo || promo.type === "bonus_data_gb") return price;

  const months = Math.max(0, Math.min(promo.months, horizon));
  const promoPrice =
    promo.type === "percent_off"
      ? Math.max(0, price * (1 - promo.value / 100))
      : Math.max(0, price - promo.value);

  return (promoPrice * months + price * (horizon - months)) / horizon;
}

export function overageMonthly(plan: Plan, profile: UserProfile): number {
  const data = effectiveDataGb(plan);
  const promoFraction =
    plan.promo?.type === "bonus_data_gb" ? clamp01(plan.promo.months / horizonFor(plan)) : 1;
  const duringPromo =
    data === null ? 0 : Math.max(0, profile.dataGb - data) * plan.overage.dataPerGb;
  const afterPromo =
    plan.dataGb === null ? 0 : Math.max(0, profile.dataGb - plan.dataGb) * plan.overage.dataPerGb;
  const dataOver = duringPromo * promoFraction + afterPromo * (1 - promoFraction);
  const voiceOver =
    plan.voiceMinutes === null
      ? 0
      : Math.max(0, profile.minutes - plan.voiceMinutes) * plan.overage.voicePerMinute;
  const smsOver =
    plan.sms === null ? 0 : Math.max(0, profile.sms - plan.sms) * plan.overage.smsEach;
  return dataOver + voiceOver + smsOver;
}

/** 0 = rolling/monthly, 1 = ~annual, 2 = long lock-in. Short minimum terms sit in between. */
export const contractRank = (months: number) =>
  months <= 1 ? 0 : months <= 6 ? 0.5 : months <= 12 ? 1 : 2;
const prefRank: Record<Exclude<ContractPref, "any">, number> = {
  monthly: 0,
  "12": 1,
  "24": 2,
};

export function subScoresFor(plan: Plan, profile: UserProfile, effective: number): SubScores {
  const budget = profile.budget;
  const cost =
    effective <= budget
      ? 0.7 + (0.3 * (budget - effective)) / budget
      : clamp01(0.7 * (1 - (effective - budget) / (0.5 * budget)));

  const planData = effectiveDataGb(plan);
  const promoFraction =
    plan.promo?.type === "bonus_data_gb" ? clamp01(plan.promo.months / horizonFor(plan)) : 1;
  const duringPromo =
    planData === null || profile.dataGb === 0 ? 1 : clamp01(planData / profile.dataGb);
  const afterPromo =
    plan.dataGb === null || profile.dataGb === 0 ? 1 : clamp01(plan.dataGb / profile.dataGb);
  const data = duringPromo * promoFraction + afterPromo * (1 - promoFraction);
  const voice =
    plan.voiceMinutes === null || profile.minutes === 0
      ? 1
      : clamp01(plan.voiceMinutes / profile.minutes);
  const sms = plan.sms === null || profile.sms === 0 ? 1 : clamp01(plan.sms / profile.sms);

  const contract =
    profile.contract === "any"
      ? 1
      : clamp01(1 - 0.3 * Math.abs(contractRank(plan.contractMonths) - prefRank[profile.contract]));

  let roaming = 1;
  if (profile.roaming) {
    const r = plan.roaming;
    if (r.includedDataGb <= 0 && r.includedMinutes <= 0) {
      roaming = r.dailyPassPrice ? 0.3 : 0;
    } else {
      roaming = clamp01(
        0.4 + 0.45 * clamp01(r.includedDataGb / 5) + 0.15 * clamp01(r.includedMinutes / 100),
      );
    }
  }

  return {
    cost: clamp01(cost),
    data,
    voice,
    sms,
    contract,
    roaming,
    coverage: 0,
  };
}

const BASE_WEIGHTS: Weights = {
  cost: 0.3,
  data: 0.25,
  voice: 0.1,
  sms: 0.05,
  contract: 0.1,
  roaming: 0.05,
  coverage: 0,
};

const PRIORITY_MULTIPLIERS: Record<Priority, Partial<Weights>> = {
  cost: { cost: 1.8, data: 0.9, coverage: 0.8 },
  performance: { cost: 0.7, data: 1.6, voice: 1.3 },
  coverage: { cost: 0.9, data: 0.9, coverage: 2.0 },
};

export function computeWeights(profile: UserProfile): Weights {
  const mult = PRIORITY_MULTIPLIERS[profile.priority];
  const w = {} as Weights;
  for (const c of CRITERIA) w[c] = BASE_WEIGHTS[c] * (mult[c] ?? 1);

  w.roaming = profile.roaming ? w.roaming * 4 : 0;
  if (profile.contract !== "any") w.contract *= 1.5;
  if (profile.minutes === 0) w.voice = 0;
  if (profile.sms === 0) w.sms = 0;

  const sum = CRITERIA.reduce((acc, c) => acc + w[c], 0);
  if (sum > 0) for (const c of CRITERIA) w[c] = w[c] / sum;
  return w;
}

export function scorePlan(plan: Plan, profile: UserProfile, weights: Weights): ScoredPlan {
  const base = avgPromoMonthly(plan);
  const over = overageMonthly(plan, profile);
  const effective = base + over;
  const subScores = subScoresFor(plan, profile, effective);

  const contributions = {} as Record<Criterion, number>;
  let total = 0;
  for (const c of CRITERIA) {
    contributions[c] = weights[c] * subScores[c];
    total += contributions[c];
  }

  // Fit gates: a plan that can't cover the user's data, or breaks their budget,
  // must not win just because it is cheap or strong elsewhere.
  if (subScores.data < 1) {
    const hardCap = plan.overage.dataPerGb === 0; // reduced-speed data cannot replace the full-speed allowance
    const d = subScores.data;
    total *= hardCap ? 0.35 + 0.65 * d * d : 0.6 + 0.4 * d;
  }
  if (effective > profile.budget) {
    const overRatio = (effective - profile.budget) / profile.budget;
    total *= Math.max(0.25, 1 - 0.6 * overRatio);
  }

  return {
    plan,
    score: Math.round(100 * total * 10) / 10,
    subScores,
    contributions,
    horizon: horizonFor(plan),
    avgPromoMonthly: round2(base),
    overageMonthly: round2(over),
    effectiveMonthly: round2(effective),
    effectiveDataGb: effectiveDataGb(plan),
    overBudget: effective > profile.budget,
  };
}

export interface Recommendation {
  weights: Weights;
  ranked: ScoredPlan[];
  winner: ScoredPlan;
  runnerUp: ScoredPlan | null;
  roamingTradeoff: { alternative: ScoredPlan; extraMonthly: number } | null;
}

export function includesRoaming(plan: Plan): boolean {
  return plan.roaming.includedDataGb > 0 || plan.roaming.includedMinutes > 0;
}

export function recommend(plans: Plan[], profile: UserProfile): Recommendation | null {
  if (plans.length === 0) throw new Error("No plans are available to compare.");
  if (
    !Number.isFinite(profile.budget) ||
    profile.budget <= 0 ||
    [profile.dataGb, profile.minutes, profile.sms].some(
      (value) => !Number.isFinite(value) || value < 0,
    )
  ) {
    throw new Error("Enter a positive budget and non-negative usage amounts.");
  }
  const weights = computeWeights(profile);
  const ranked = plans
    .map((p) => scorePlan(p, profile, weights))
    .sort((a, b) => b.score - a.score || a.effectiveMonthly - b.effectiveMonthly);

  const eligible = ranked.filter((r) => !profile.roaming || includesRoaming(r.plan));
  if (eligible.length === 0) return null;
  let winner = eligible[0]!;

  // "Cost matters most" → the cheapest plan that actually covers the user's needs wins.
  if (profile.priority === "cost") {
    const fits = (r: ScoredPlan) => r.subScores.data >= 1;
    const cheapest = eligible
      .filter(fits)
      .sort((a, b) => a.effectiveMonthly - b.effectiveMonthly || b.score - a.score)[0];
    if (cheapest) winner = cheapest;
  }

  ranked.splice(ranked.indexOf(winner), 1);
  ranked.unshift(winner);
  const runnerUp = eligible.find((r) => r.plan.operator !== winner.plan.operator) ?? null;
  const alternative = profile.roaming
    ? recommend(plans, { ...profile, roaming: false })?.winner
    : undefined;
  const extraMonthly = alternative
    ? round2(winner.effectiveMonthly - alternative.effectiveMonthly)
    : 0;
  const roamingTradeoff =
    alternative && !includesRoaming(alternative.plan) && extraMonthly > 0
      ? { alternative, extraMonthly }
      : null;

  return { weights, ranked, winner, runnerUp, roamingTradeoff };
}

/** Headline explaining why the winner is the best match, driven by the user's priority and choices. */
export function matchHeadline(
  winner: ScoredPlan,
  profile: UserProfile,
): { title: string; chips: string[] } {
  const p = winner.plan;
  const data = winner.effectiveDataGb === null ? "unlimited data" : `${winner.effectiveDataGb} GB`;
  const title =
    profile.priority === "cost"
      ? winner.subScores.data >= 1
        ? `Cheapest plan that covers your ${profile.dataGb} GB`
        : `Closest available fit for your ${profile.dataGb} GB`
      : profile.priority === "performance"
        ? `Most usage for your money — ${data}${p.voiceMinutes === null ? ", unlimited minutes" : ""}`
        : "Best fit on usage and cost; check official coverage at your address";
  const chips: string[] = [];
  chips.push(
    winner.overBudget
      ? `Over your QAR ${profile.budget} budget`
      : `Within QAR ${profile.budget} budget`,
  );
  chips.push(
    winner.subScores.data >= 1
      ? `${data} ≥ your ${profile.dataGb} GB`
      : `${data} does not cover your full-period needs`,
  );
  if (profile.minutes > 0)
    chips.push(p.voiceMinutes === null ? "Unlimited minutes" : `${p.voiceMinutes} min`);
  if (profile.roaming)
    chips.push(
      p.roaming.includedDataGb > 0 || p.roaming.includedMinutes > 0
        ? "Roaming included"
        : p.roaming.dailyPassPrice
          ? "Roaming pass costs extra"
          : "No roaming bundle",
    );
  if (profile.contract !== "any")
    chips.push(
      winner.subScores.contract >= 1 ? "Matches your contract" : "Different contract length",
    );
  return { title, chips };
}
