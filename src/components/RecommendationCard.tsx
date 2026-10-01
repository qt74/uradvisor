import { useLocalized, promoText } from "@/lib/localized";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { OperatorBadge } from "@/components/OperatorBadge";
import { ScoreRing } from "@/components/ScoreRing";
import { buildRationale } from "@/lib/rationale";
import { matchHeadline, type ScoredPlan, type UserProfile, type Weights } from "@/lib/scoring";
import { PromoTimeline } from "@/components/PromoTimeline";
import { planUrl } from "@/lib/links";
import { Check, ExternalLink, TriangleAlert } from "lucide-react";

export function RecommendationCard({
  scored,
  profile,
  weights,
  onDetails,
  onCompare,
}: {
  scored: ScoredPlan;
  profile: UserProfile;
  weights: Weights;
  onDetails: () => void;
  onCompare: () => void;
}) {
  const { ar, lang, tr, qar, dataLabel, minutesLabel, smsLabel, contractLabel, roamingLabel } =
    useLocalized();
  const bullets = buildRationale(scored, profile, weights, lang);
  const p = scored.plan;
  const headline = matchHeadline(scored, profile);

  return (
    <Card className="gap-5 rounded-xl border-2 border-primary bg-card p-5 shadow-xl shadow-foreground/5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
            {ar ? "الباقة الأنسب لاحتياجاتك" : `Best match for you · ${headline.title}`}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(ar ? [] : headline.chips).map((c) => (
              <span
                key={c}
                className="rounded-sm border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
              >
                {c}
              </span>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <OperatorBadge operator={p.operator} />
            <h2 className="text-2xl font-bold text-card-foreground">{p.name}</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            <span className="capitalize">
              {ar ? (p.planType === "prepaid" ? "مسبقة الدفع" : "آجلة الدفع") : p.planType}
            </span>{" "}
            · {contractLabel(p.contractMonths)}
          </p>
        </div>
        <ScoreRing score={scored.score} />
      </div>

      <div>
        <p className="text-4xl font-bold tracking-tight text-card-foreground">
          {qar(scored.effectiveMonthly)}
          <span className="ms-1 text-base font-medium text-muted-foreground">
            {ar ? "/شهر فعلياً" : "/mo effective"}
          </span>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {ar
            ? `متوسط ${scored.horizon} شهراً: ${qar(scored.avgPromoMonthly)} للباقة + ${qar(scored.overageMonthly)} للاستخدام الإضافي المتوقع`
            : `Over ${scored.horizon} months: ${qar(scored.avgPromoMonthly)} plan + ${qar(scored.overageMonthly)} expected overage`}
        </p>
      </div>

      {p.promo ? <PromoTimeline plan={p} /> : null}

      <div className="flex flex-wrap gap-2">
        {scored.overBudget ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/20 px-3 py-1 text-xs font-semibold text-warning-foreground">
            <TriangleAlert aria-hidden="true" className="size-3.5" />
            {tr("Over your budget")}
          </span>
        ) : null}
        {(ar ? [] : p.perks).map((perk) => (
          <span
            key={perk}
            className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
          >
            {perk}
          </span>
        ))}
      </div>

      <ul className="space-y-2 border-t border-foreground/5 pt-4">
        {bullets.map((b) => (
          <li key={b} className="flex gap-2 text-sm text-card-foreground">
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>{b}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={onDetails}
          className="rounded-lg bg-foreground uppercase tracking-wide text-background hover:bg-foreground/90"
        >
          {tr("See full details")}
        </Button>
        <Button variant="outline" onClick={onCompare}>
          {tr("Compare plans")}
        </Button>
        <a
          href={planUrl(p)}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {ar ? "اشترك لدى" : "Open on"} {p.operator === "Ooredoo" ? "ooredoo.qa" : "vodafone.qa"}
          <ExternalLink aria-hidden="true" className="size-4" />
        </a>
      </div>
    </Card>
  );
}
