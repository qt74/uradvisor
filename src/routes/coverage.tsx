import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { DATASET_UPDATED, OPERATOR_PROFILES, ROAMING_ZONES } from "@/data/plans";
import { useCatalog } from "@/lib/catalog-context";
import { recommend, type UserProfile } from "@/lib/scoring";
import { CoverageMap } from "@/components/CoverageMap";
import { OperatorBadge } from "@/components/OperatorBadge";
import { Card } from "@/components/ui/card";
import { ArrowLeft, BadgeCheck, Signal } from "lucide-react";

export const Route = createFileRoute("/coverage")({
  head: () => ({
    meta: [
      { title: "Coverage & roaming map — Plan Advisor" },
      {
        name: "description",
        content:
          "See how Ooredoo and Vodafone plans score for network quality in Qatar and which roaming zones each plan keeps working in.",
      },
      { property: "og:title", content: "Coverage & roaming map — Plan Advisor" },
      {
        property: "og:description",
        content:
          "Network quality scores and roaming zones for every Ooredoo and Vodafone plan, with the recommended plan highlighted.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CoveragePage,
});

/** Same defaults as the Advisor home, so the highlighted plan matches a fresh visit. */
const DEFAULT_PROFILE: UserProfile = {
  budget: 150,
  dataGb: 30,
  minutes: 400,
  sms: 50,
  contract: "12",
  roaming: true,
  priority: "cost",
};

function CoveragePage() {
  const { plans } = useCatalog();
  const result = useMemo(() => (plans.length ? recommend(plans, DEFAULT_PROFILE) : null), [plans]);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl space-y-10 px-5 py-8 sm:px-8">
        <header className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              Back to the Advisor
            </Link>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center bg-primary text-primary-foreground">
              <Signal aria-hidden="true" className="size-5" />
            </span>
            <p className="eyebrow text-muted-foreground">Coverage &amp; roaming</p>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Where each plan keeps working
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Network quality scores for Ooredoo and Vodafone in Qatar, plus the roaming zones
            included with every plan. The plan starred below is the current pick for the Advisor's
            default answers — change your answers on the{" "}
            <Link to="/" className="underline underline-offset-2">
              home page
            </Link>{" "}
            and it updates there too.
          </p>
          <span className="inline-flex items-center gap-1.5 border border-success/40 bg-success/12 px-3 py-1.5 text-xs font-semibold text-success">
            <BadgeCheck aria-hidden="true" className="size-3.5" />
            Real published prices · {DATASET_UPDATED}
          </span>
        </header>

        <section aria-labelledby="networks-heading" className="space-y-3">
          <h2 id="networks-heading" className="text-lg font-semibold text-foreground">
            Network quality in Qatar
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {Object.values(OPERATOR_PROFILES).map((op) => (
              <Card key={op.operator} className="space-y-3 rounded-sm p-5">
                <div className="flex items-center justify-between gap-3">
                  <OperatorBadge operator={op.operator} />
                  <span className="font-display text-2xl font-bold text-foreground">
                    {op.coverageScore}
                    <span className="text-sm font-medium text-muted-foreground">/100</span>
                  </span>
                </div>
                <div className="h-2 w-full bg-muted">
                  <div
                    className="h-2 bg-primary"
                    style={{ width: `${op.coverageScore}%` }}
                    aria-hidden="true"
                  />
                </div>
                <p className="text-sm text-muted-foreground">{op.coverageBasis}</p>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {op.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </section>

        <CoverageMap
          plans={result?.ranked.map((r) => ({ plan: r.plan, score: r.score })) ?? []}
          winnerId={result?.winner.plan.id ?? ""}
        />

        <section aria-labelledby="zones-heading" className="space-y-3">
          <h2 id="zones-heading" className="text-lg font-semibold text-foreground">
            Roaming zones explained
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {ROAMING_ZONES.map((zone) => (
              <Card key={zone.id} className="rounded-sm p-4">
                <p className="font-semibold text-foreground">{zone.label}</p>
                <p className="mt-1 text-sm text-muted-foreground">{zone.blurb}</p>
              </Card>
            ))}
          </div>
        </section>

        <p className="border-t border-border pt-6 text-xs text-muted-foreground">
          Your answers stay in your browser. Nothing is stored or sent. Always confirm coverage and
          roaming terms on ooredoo.qa or vodafone.qa before buying.
        </p>
      </div>
    </div>
  );
}
