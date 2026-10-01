import type { Plan } from "@/data/plans";
import { promoText, useLocalized } from "@/lib/localized";
export function PromoTimeline({ plan, compact = false }: { plan: Plan; compact?: boolean }) {
  const { ar, lang, qar } = useLocalized();
  const p = plan.promo;
  if (!p) return null;
  const price =
    p.type === "fixed_off"
      ? Math.max(0, plan.priceMonthly - p.value)
      : p.type === "percent_off"
        ? Math.max(0, plan.priceMonthly * (1 - p.value / 100))
        : plan.priceMonthly;
  return (
    <div className="rounded-xl border border-success/30 bg-success/10 p-4 space-y-2 text-sm">
      <p className="font-semibold">{promoText(plan, lang)}</p>
      <p>
        {ar
          ? `${qar(price)} خلال أول ${p.months} أشهر، ثم ${qar(plan.priceMonthly)}. تُطبق شروط الأهلية لدى المشغّل.`
          : `${qar(price)} for the first ${p.months} months, then ${qar(plan.priceMonthly)}. Operator eligibility terms apply.`}
      </p>
      {!compact && (
        <p className="text-xs">
          {ar
            ? "التكلفة الفعلية أعلاه متوسط للمقارنة وليست مبلغ كل فاتورة."
            : "The effective cost above is an average for comparison, not each bill’s amount."}
        </p>
      )}
    </div>
  );
}
