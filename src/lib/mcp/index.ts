import { defineMcp } from "@lovable.dev/mcp-js";
import listPlans from "./tools/list-plans";
import getPlan from "./tools/get-plan";
import recommendPlan from "./tools/recommend-plan";
import coverageAndRoaming from "./tools/coverage-and-roaming";

export default defineMcp({
  name: "plan-finder-pro",
  title: "Plan Finder Pro",
  version: "0.1.0",
  instructions:
    "Tools for comparing published Ooredoo and Vodafone mobile plans in Qatar (prices in QAR). Use `list_plans` to browse plans, `get_plan` for one plan's full details, `recommend_plan` to score every plan against a person's monthly budget and usage, and `coverage_and_roaming` for network scores and roaming zones. All data is published tariff information; no personal data is stored.",
  tools: [listPlans, getPlan, recommendPlan, coverageAndRoaming],
});
