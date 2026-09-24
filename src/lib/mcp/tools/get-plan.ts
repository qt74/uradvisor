import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { plans } from "@/data/plans";
import { toPlanJson } from "../shared";

export default defineTool({
  name: "get_plan",
  title: "Get plan details",
  description:
    "Get the full published details of one Ooredoo or Vodafone plan by its id, as returned by list_plans.",
  inputSchema: {
    id: z.string().min(1).describe("Plan id, for example 'ooredoo-hala-super-100'."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ id }) => {
    const plan = plans.find((p) => p.id === id);
    if (!plan) {
      throw new ToolError(
        `No plan with id "${id}". Call list_plans to see the available plan ids.`,
      );
    }
    const json = toPlanJson(plan);
    return {
      content: [{ type: "text", text: JSON.stringify(json, null, 2) }],
      structuredContent: { plan: json },
    };
  },
});
