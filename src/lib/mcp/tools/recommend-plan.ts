import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { plans, CURRENCY, DATASET_UPDATED, DATASET_VERSION } from "@/data/plans";
import { recommend, CRITERION_LABEL, type Criterion } from "@/lib/scoring";
import { toPlanJson } from "../shared";
import type { ScoredPlan } from "@/lib/scoring";

const toScoredJson = (s: ScoredPlan) => ({
  plan: toPlanJson(s.plan),
  score: s.score,
  effectiveMonthly: s.effectiveMonthly,
  avgPromoMonthly: s.avgPromoMonthly,
  overageMonthly: s.overageMonthly,
  horizonMonths: s.horizon,
  overBudget: s.overBudget,
  subScores: { ...s.subScores },
});

export default defineTool({
  name: "recommend_plan",
  title: "Recommend a mobile plan",
  description:
    "Score every Ooredoo and Vodafone plan against one person's monthly usage and return the best match, the best plan from the other operator, and the full ranking with effective monthly cost in QAR.",
  inputSchema: {
    budget: z.number().positive().describe("Comfortable monthly spend in QAR."),
    dataGb: z.number().min(0).describe("Mobile data needed per month, in GB."),
    minutes: z.number().min(0).describe("Local call minutes needed per month."),
    sms: z.number().min(0).describe("Local SMS needed per month."),
    contract: z
      .enum(["monthly", "12", "24", "any"])
      .default("any")
      .describe("Preferred commitment: rolling monthly, 12 months, 24 months, or no preference."),
    roaming: z.boolean().default(false).describe("Whether roaming abroad matters."),
    priority: z
      .enum(["cost", "performance", "coverage"])
      .default("cost")
      .describe("What matters most: lowest cost, best data/performance, or best coverage."),
    limit: z.number().int().min(1).max(25).default(5).describe("How many ranked plans to return."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ budget, dataGb, minutes, sms, contract, roaming, priority, limit }) => {
    const result = recommend(plans, {
      budget,
      dataGb,
      minutes,
      sms,
      contract,
      roaming,
      priority,
    });

    if (!result)
      return {
        content: [
          {
            type: "text",
            text: "No available plan includes roaming. Relax this requirement or consult the operator about a separate pass.",
          },
        ],
        structuredContent: { winner: null, reason: "no_included_roaming" },
      };
    const winner = toScoredJson(result.winner);
    const runnerUp = result.runnerUp ? toScoredJson(result.runnerUp) : null;
    const ranked = result.ranked.slice(0, limit).map(toScoredJson);
    const weights = Object.fromEntries(
      (Object.keys(result.weights) as Criterion[]).map((c) => [
        CRITERION_LABEL[c],
        Math.round(result.weights[c] * 1000) / 1000,
      ]),
    );

    const lines = [
      `Best match: ${winner.plan.operator} ${winner.plan.name} — score ${winner.score}/100, about ${CURRENCY} ${winner.effectiveMonthly}/month all-in.`,
      runnerUp
        ? `Best from ${runnerUp.plan.operator}: ${runnerUp.plan.name} — score ${runnerUp.score}/100, about ${CURRENCY} ${runnerUp.effectiveMonthly}/month.`
        : "No plan from the other operator scored.",
      "",
      "Ranking:",
      ...ranked.map(
        (r, i) =>
          `${i + 1}. ${r.plan.operator} ${r.plan.name} — ${r.score}/100, ${CURRENCY} ${r.effectiveMonthly}/month${r.overBudget ? " (over budget)" : ""}`,
      ),
    ];

    return {
      content: [{ type: "text", text: lines.join("\n") }],
      structuredContent: {
        currency: CURRENCY,
        datasetVersion: DATASET_VERSION,
        datasetUpdated: DATASET_UPDATED,
        weights,
        winner,
        runnerUp,
        ranked,
      },
    };
  },
});
