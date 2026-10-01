import { useLocalized, promoText } from "@/lib/localized";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { OperatorBadge } from "@/components/OperatorBadge";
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
  const { ar, lang, tr, qar, dataLabel, minutesLabel, smsLabel, contractLabel, roamingLabel } =
    useLocalized();
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={ar ? "left" : "right"} className="w-full overflow-y-auto sm:max-w-lg">
        {scored ? (
          <>
            <SheetHeader>
              <SheetTitle className="flex flex-wrap items-center gap-2">
                <OperatorBadge operator={scored.plan.operator} />
                {scored.plan.name}
              </SheetTitle>
              <SheetDescription>
                {ar
                  ? `${qar(scored.effectiveMonthly)} شهرياً بمتوسط ${scored.horizon} شهراً · درجة التطابق ${scored.score}`
                  : `${qar(scored.effectiveMonthly)}/mo over ${scored.horizon} months · match score ${scored.score}`}
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-6 px-4 pb-8">
              <section>
                <h3 className="text-sm font-semibold text-foreground">{tr("Plan details")}</h3>
                <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <dt className="text-muted-foreground">{tr("Type")}</dt>
                  <dd className="text-end capitalize">
                    {ar
                      ? scored.plan.planType === "prepaid"
                        ? "مسبقة الدفع"
                        : "آجلة الدفع"
                      : scored.plan.planType}
                  </dd>
                  <dt className="text-muted-foreground">{tr("List price")}</dt>
                  <dd className="text-end">
                    {qar(scored.plan.priceMonthly)}
                    {ar ? "/شهر" : "/mo"}
                  </dd>
                  <dt className="text-muted-foreground">{tr("Avg price with promo")}</dt>
                  <dd className="text-end">
                    {qar(scored.avgPromoMonthly)}
                    {ar ? "/شهر" : "/mo"}
                  </dd>
                  <dt className="text-muted-foreground">{tr("Expected overage")}</dt>
                  <dd className="text-end">
                    {qar(scored.overageMonthly)}
                    {ar ? "/شهر" : "/mo"}
                  </dd>
                  <dt className="text-muted-foreground">{tr("Contract")}</dt>
                  <dd className="text-end">{contractLabel(scored.plan.contractMonths)}</dd>
                  <dt className="text-muted-foreground">{tr("Data")}</dt>
                  <dd className="text-end">{dataLabel(scored.effectiveDataGb)}</dd>
                  <dt className="text-muted-foreground">{tr("Minutes")}</dt>
                  <dd className="text-end">{minutesLabel(scored.plan.voiceMinutes)}</dd>
                  <dt className="text-muted-foreground">{tr("SMS")}</dt>
                  <dd className="text-end">{smsLabel(scored.plan.sms)}</dd>
                  <dt className="text-muted-foreground">{tr("Roaming")}</dt>
                  <dd className="text-end">{roamingLabel(scored.plan)}</dd>
                  <dt className="text-muted-foreground">{tr("Roaming day pass")}</dt>
                  <dd className="text-end">
                    {scored.plan.roaming.dailyPassPrice
                      ? `${qar(scored.plan.roaming.dailyPassPrice)}/day`
                      : "—"}
                  </dd>
                  <dt className="text-muted-foreground">{tr("Overage rates")}</dt>
                  <dd className="text-end">
                    {qar(scored.plan.overage.dataPerGb)}/GB ·{" "}
                    {qar(scored.plan.overage.voicePerMinute)}/min ·{" "}
                    {qar(scored.plan.overage.smsEach)}/SMS
                  </dd>
                  <dt className="text-muted-foreground">{tr("Network")}</dt>
                  <dd className="text-end">{scored.plan.network.join(", ")}</dd>
                  <dt className="text-muted-foreground">{tr("Coverage score")}</dt>
                  <dd className="text-end">{ar ? "راجع خريطة المشغّل" : "Check operator map"}</dd>
                </dl>
                {scored.plan.roaming.note ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {ar
                      ? "تحقق من الدول والشبكات الشريكة وشروط التجوال لدى المشغّل."
                      : scored.plan.roaming.note}
                  </p>
                ) : null}
              </section>

              {scored.plan.promo ? (
                <section>
                  <h3 className="text-sm font-semibold text-foreground">{tr("Promotion")}</h3>
                  <div className="mt-2">
                    <PromoTimeline plan={scored.plan} />
                  </div>
                </section>
              ) : null}

              <section>
                <h3 className="text-sm font-semibold text-foreground">{tr("Source")}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {ar
                    ? "التعرفة المنشورة لدى المشغّل؛ راجع الرابط الرسمي أدناه."
                    : scored.plan.source}
                </p>
                <div className="mt-2 flex flex-wrap gap-3">
                  <a
                    href={planUrl(scored.plan)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {ar ? "عرض على" : "View on"} {OPERATOR_SITES[scored.plan.operator].label}
                    <ExternalLink aria-hidden="true" className="size-3.5" />
                  </a>
                  <a
                    href={scored.plan.sourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {tr("Official tariff")}
                    <ExternalLink aria-hidden="true" className="size-3.5" />
                  </a>
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-foreground">{tr("Perks")}</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {(ar ? ["راجع المزايا وشروطها على صفحة المشغّل الرسمية"] : scored.plan.perks).map(
                    (p) => (
                      <li
                        key={p}
                        className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                      >
                        {p}
                      </li>
                    ),
                  )}
                </ul>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-foreground">{tr("Why this score")}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {tr("Each criterion's weight times its sub-score gives the contribution below.")}
                </p>
                <ul className="mt-3 space-y-3">
                  {CRITERIA.filter((c) => weights[c] > 0).map((c) => (
                    <li key={c}>
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-medium text-foreground">
                          {tr(CRITERION_LABEL[c])}
                        </span>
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
                  {ar ? "المجموع:" : "Total:"} {scored.score} / 100
                </p>
                {scored.overBudget || scored.subScores.data < 1 ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {ar
                      ? "تُخفض الدرجة عند تجاوز الميزانية أو نقص البيانات. المساهمات أعلاه قبل هذه التعديلات."
                      : "The total is reduced for an exceeded budget or insufficient data; contributions above precede adjustments."}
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
