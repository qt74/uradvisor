import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { plans, DATASET_UPDATED, DATASET_VERSION } from "@/data/plans";
import { toPlanJson } from "../shared";

export default defineTool({
  name: "list_plans",
  title: "List mobile plans",
  description:
    "List published Ooredoo and Vodafone mobile plans in Qatar with price (QAR), data, minutes, SMS, contract, roaming and overage rates. Optionally filter by operator, plan type or maximum monthly price.",
  inputSchema: {
    operator: z
      .enum(["Ooredoo", "Vodafone"])
      .optional()
      .describe("Only return plans from this operator."),
    planType: z
      .enum(["prepaid", "postpaid"])
      .optional()
      .describe("Only return prepaid or postpaid plans."),
    maxPriceMonthly: z
      .number()
      .positive()
      .optional()
      .describe("Only return plans whose list price per month (QAR) is at or below this."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ operator, planType, maxPriceMonthly }) => {
    const matched = plans.filter(
      (p) =>
        (!operator || p.operator === operator) &&
        (!planType || p.planType === planType) &&
        (maxPriceMonthly === undefined || p.priceMonthly <= maxPriceMonthly),
    );
    const rows = matched.map(toPlanJson);
    const text = rows.length
      ? rows
          .map(
            (p) =>
              `${p.operator} ${p.name} — QAR ${p.priceMonthly}/month, ${
                p.dataGb === null ? "unlimited data" : `${p.dataGb} GB`
              }, ${p.voiceMinutes === null ? "unlimited minutes" : `${p.voiceMinutes} min`}, ${
                p.sms === null ? "unlimited SMS" : `${p.sms} SMS`
              } (${p.id})`,
          )
          .join("\n")
      : "No plans match those filters.";
    return {
      content: [{ type: "text", text }],
      structuredContent: {
        datasetVersion: DATASET_VERSION,
        datasetUpdated: DATASET_UPDATED,
        count: rows.length,
        plans: rows,
      },
    };
  },
});
