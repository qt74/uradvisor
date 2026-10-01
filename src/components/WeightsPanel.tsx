import { useLocalized, promoText } from "@/lib/localized";
import { CRITERIA, CRITERION_LABEL, type Weights } from "@/lib/scoring";

export function WeightsPanel({ weights, priority }: { weights: Weights; priority: string }) {
  const { ar, lang, tr, qar, dataLabel, minutesLabel, smsLabel, contractLabel, roamingLabel } =
    useLocalized();
  const active = CRITERIA.filter((c) => weights[c] > 0);

  return (
    <section
      aria-labelledby="weights-heading"
      className="rounded-sm border border-border bg-card p-4 shadow-card"
    >
      <h3 id="weights-heading" className="text-sm font-semibold text-card-foreground">
        {tr("Active scoring weights")}
      </h3>
      <p className="mt-1 text-xs text-muted-foreground">
        {ar
          ? "تُحسب الأوزان حسب أولويتك وإجاباتك. التغطية غير محسوبة لعدم وجود بيانات محلية قابلة للمقارنة."
          : `Based on your priority (${priority}) and answers. Coverage is excluded without comparable location data.`}
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {active.map((c) => (
          <li
            key={c}
            className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
          >
            {tr(CRITERION_LABEL[c])} {(weights[c] * 100).toFixed(1)}%
          </li>
        ))}
      </ul>
    </section>
  );
}
