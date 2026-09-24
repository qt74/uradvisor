import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { plans, ROAMING_ZONES, OPERATOR_PROFILES } from "@/data/plans";

export default defineTool({
  name: "coverage_and_roaming",
  title: "Coverage and roaming",
  description:
    "Show the network quality score for Ooredoo and Vodafone in Qatar, the roaming zones used by this app, and which plans include roaming in a given zone.",
  inputSchema: {
    zone: z
      .enum(["qatar", "gcc", "europe", "asia", "americas", "africa"])
      .optional()
      .describe("Only list plans that include roaming in this zone."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ zone }) => {
    const matched = zone ? plans.filter((p) => p.roaming.zones.includes(zone)) : plans;

    const operators = (Object.keys(OPERATOR_PROFILES) as Array<keyof typeof OPERATOR_PROFILES>).map(
      (key) => {
        const profile = OPERATOR_PROFILES[key];
        return {
          operator: profile.operator,
          coverageScore: profile.coverageScore,
          coverageBasis: profile.coverageBasis,
          highlights: [...profile.highlights],
          zoneIds: [...profile.zoneIds],
        };
      },
    );

    const planRows = matched.map((p) => ({
      id: p.id,
      operator: p.operator,
      name: p.name,
      coverageScore: p.coverageScore,
      roamingZones: [...p.roaming.zones],
      roamingDataGb: p.roaming.includedDataGb,
      roamingMinutes: p.roaming.includedMinutes,
      dailyPassPrice: p.roaming.dailyPassPrice,
    }));

    const text = [
      ...operators.map((o) => `${o.operator}: network score ${o.coverageScore}/100`),
      "",
      zone ? `Plans with roaming in ${zone}:` : "Plans and their roaming zones:",
      ...planRows.map(
        (p) =>
          `${p.operator} ${p.name} — coverage ${p.coverageScore}/100, zones: ${p.roamingZones.join(", ") || "none"}`,
      ),
    ].join("\n");

    return {
      content: [{ type: "text", text }],
      structuredContent: {
        operators,
        zones: ROAMING_ZONES.map((z) => ({
          id: z.id,
          label: z.label,
          short: z.short,
          blurb: z.blurb,
        })),
        plans: planRows,
      },
    };
  },
});
