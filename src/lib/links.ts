import type { Operator, Plan } from "@/data/plans";

export const OPERATOR_SITES: Record<Operator, { home: string; label: string }> = {
  Ooredoo: { home: "https://www.ooredoo.qa/", label: "ooredoo.qa" },
  Vodafone: { home: "https://www.vodafone.qa/en/home", label: "vodafone.qa" },
};

const PLAN_PAGES: { match: (p: Plan) => boolean; url: string }[] = [
  {
    match: (p) => p.id.startsWith("ooredoo-shahry"),
    url: "https://www.ooredoo.qa/web/en/postpaid-plans/shahry/",
  },
  {
    match: (p) => p.id.startsWith("ooredoo-qatarna"),
    url: "https://www.ooredoo.qa/web/en/postpaid-plans/qatarna/",
  },
  {
    match: (p) => p.id.startsWith("ooredoo-hala"),
    url: "https://www.ooredoo.qa/web/en/prepaid-plans/?locale_name=en",
  },
  {
    match: (p) => p.id.startsWith("vodafone-postpaid"),
    url: "https://www.vodafone.qa/Postpaid-Plus-Plans",
  },
  {
    match: (p) => p.id.startsWith("vodafone-unlimited"),
    url: "https://www.vodafone.qa/Unlimited-Plus-Plans",
  },
  {
    match: (p) => p.id.startsWith("vodafone-combo"),
    url: "https://www.vodafone.qa/en/about-us/legal-and-regulatory/terms-and-conditions",
  },
];

/** Deep link to the operator's own page for this plan. */
export function planUrl(plan: Plan): string {
  if (plan.id.startsWith("custom-") && plan.sourceUrl.startsWith("https://")) return plan.sourceUrl;
  return PLAN_PAGES.find((e) => e.match(plan))?.url ?? OPERATOR_SITES[plan.operator].home;
}
