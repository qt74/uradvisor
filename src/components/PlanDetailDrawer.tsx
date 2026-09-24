import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { OperatorBadge } from "@/components/OperatorBadge";
import { qar, dataLabel, minutesLabel, smsLabel, contractLabel, roamingLabel } from "@/lib/format";
import { CRITERIA, CRITERION_LABEL, type ScoredPlan, type Weights } from "@/lib/scoring";
import { PromoTimeline } from "@/components/PromoTimeline";
import { OPERATOR_SITES, planUrl } from "@/lib/links";
import { ExternalLink } from "lucide-react";

export function PlanDetailDrawer({
  scored,
  weights,
  open,
  onOpenChange,
}: {
  scored: ScoredPlan | null;
  weights: Weights;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        {scored ? (
          <>
            <SheetHeader>
              <SheetTitle className="flex flex-wrap items-center gap-2">
                <OperatorBadge operator={scored.plan.operator} />
                {scored.plan.name}
              </SheetTitle>
              <SheetDescription>
                {qar(scored.effectiveMonthly)}/mo effective over {scored.horizon} months · match
                score {scored.score}
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-6 px-4 pb-8">
              <section>
                <h3 className="text-sm font-semibold text-foreground">Plan details</h3>
                <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <dt className="text-muted-foreground">Type</dt>
                  <dd className="text-right capitalize">{scored.plan.planType}</dd>
                  <dt className="text-muted-foreground">List price</dt>
                  <dd className="text-right">{qar(scored.plan.priceMonthly)}/mo</dd>
                  <dt className="text-muted-foreground">Avg price with promo</dt>
                  <dd className="text-right">{qar(scored.avgPromoMonthly)}/mo</dd>
                  <dt className="text-muted-foreground">Expected overage</dt>
                  <dd className="text-right">{qar(scored.overageMonthly)}/mo</dd>
                  <dt className="text-muted-foreground">Contract</dt>
                  <dd className="text-right">{contractLabel(scored.plan.contractMonths)}</dd>
                  <dt className="text-muted-foreground">Data</dt>
                  <dd className="text-right">{dataLabel(scored.effectiveDataGb)}</dd>
                  <dt className="text-muted-foreground">Minutes</dt>
                  <dd className="text-right">{minutesLabel(scored.plan.voiceMinutes)}</dd>
                  <dt className="text-muted-foreground">SMS</dt>
                  <dd className="text-right">{smsLabel(scored.plan.sms)}</dd>
                  <dt className="text-muted-foreground">Roaming</dt>
                  <dd className="text-right">{roamingLabel(scored.plan)}</dd>
                  <dt className="text-muted-foreground">Roaming day pass</dt>
                  <dd className="text-right">
                    {scored.plan.roaming.dailyPassPrice
                      ? `${qar(scored.plan.roaming.dailyPassPrice)}/day`
                      : "—"}
                  </dd>
                  <dt className="text-muted-foreground">Overage rates</dt>
                  <dd className="text-right">
                    {qar(scored.plan.overage.dataPerGb)}/GB ·{" "}
                    {qar(scored.plan.overage.voicePerMinute)}/min ·{" "}
                    {qar(scored.plan.overage.smsEach)}/SMS
                  </dd>
                  <dt className="text-muted-foreground">Network</dt>
                  <dd className="text-right">{scored.plan.network.join(", ")}</dd>
                  <dt className="text-muted-foreground">Coverage score</dt>
                  <dd className="text-right">{scored.plan.coverageScore}/100</dd>
                </dl>
                {scored.plan.roaming.note ? (
                  <p className="mt-2 text-xs text-muted-foreground">{scored.plan.roaming.note}</p>
                ) : null}
              </section>

              {scored.plan.promo ? (
                <section>
                  <h3 className="text-sm font-semibold text-foreground">Promotion</h3>
                  <div className="mt-2">
                    <PromoTimeline plan={scored.plan} />
                  </div>
                </section>
              ) : null}

              <section>
                <h3 className="text-sm font-semibold text-foreground">Source</h3>
                <p className="mt-1 text-xs text-muted-foreground">{scored.plan.source}</p>
                <div className="mt-2 flex flex-wrap gap-3">
                  <a
                    href={planUrl(scored.plan)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    View on {OPERATOR_SITES[scored.plan.operator].label}
                    <ExternalLink aria-hidden="true" className="size-3.5" />
                  </a>
                  <a
                    href={scored.plan.sourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Official tariff
                    <ExternalLink aria-hidden="true" className="size-3.5" />
                  </a>
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-foreground">Perks</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {scored.plan.perks.map((p) => (
                    <li
                      key={p}
                      className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                    >
                      {p}
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-foreground">Why this score</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Each criterion's weight times its sub-score gives the contribution below.
                </p>
                <ul className="mt-3 space-y-3">
                  {CRITERIA.filter((c) => weights[c] > 0).map((c) => (
                    <li key={c}>
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-medium text-foreground">{CRITERION_LABEL[c]}</span>
                        <span className="tabular-nums text-muted-foreground">
                          weight {(weights[c] * 100).toFixed(1)}% · score{" "}
                          {(scored.subScores[c] * 100).toFixed(0)}% · adds{" "}
                          {(scored.contributions[c] * 100).toFixed(1)} pts
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{
                            width: `${Math.min(100, scored.contributions[c] * 100 * 2.5)}%`,
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm font-semibold text-foreground">
                  Total: {scored.score} / 100
                </p>
                {scored.overBudget || scored.subScores.data < 1 ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    The total is reduced when the plan exceeds your budget or falls short of your
                    data needs. The contributions above show the score before these adjustments.
                  </p>
                ) : null}
              </section>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
