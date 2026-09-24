import type { Plan } from "@/data/plans";
import { avgPromoMonthly, horizonFor } from "@/lib/scoring";

export interface PromoSchedule {
  kind: "price" | "bonus_data";
  /** Months the promo runs for, capped at the pricing horizon. */
  months: number;
  /** Months we price the plan over. */
  horizon: number;
  /** Monthly price while the promo runs (price promos only). */
  promoMonthly: number;
  /** Monthly price once the promo drops out. */
  fullMonthly: number;
  /** Average monthly price across the horizon. */
  averageMonthly: number;
  /** Total saving across the promo window. */
  totalSaving: number;
  /** Extra GB per month (bonus data promos only). */
  bonusDataGb: number;
  label: string;
  /** e.g. "Month 1–4" */
  windowLabel: string;
  /** e.g. "from month 5" */
  dropOutLabel: string;
}

export function promoSchedule(plan: Plan): PromoSchedule | null {
  const promo = plan.promo;
  if (!promo) return null;

  const horizon = horizonFor(plan);
  const months = Math.min(promo.months, horizon);
  const full = plan.priceMonthly;

  if (promo.type === "bonus_data_gb") {
    return {
      kind: "bonus_data",
      months,
      horizon,
      promoMonthly: full,
      fullMonthly: full,
      averageMonthly: full,
      totalSaving: 0,
      bonusDataGb: promo.value,
      label: promo.label,
      windowLabel: months >= horizon ? "Every month" : `Month 1–${months}`,
      dropOutLabel:
        months >= horizon ? "Applies for the whole period" : `Stops after month ${months}`,
    };
  }

  const promoMonthly =
    promo.type === "percent_off" ? full * (1 - promo.value / 100) : Math.max(0, full - promo.value);

  return {
    kind: "price",
    months,
    horizon,
    promoMonthly: Math.round(promoMonthly * 100) / 100,
    fullMonthly: full,
    averageMonthly: Math.round(avgPromoMonthly(plan) * 100) / 100,
    totalSaving: Math.round((full - promoMonthly) * months * 100) / 100,
    bonusDataGb: 0,
    label: promo.label,
    windowLabel: months === 1 ? "Month 1" : `Month 1–${months}`,
    dropOutLabel:
      months >= horizon
        ? "Applies for the whole period"
        : `Price rises to ${full} QAR from month ${months + 1}`,
  };
}
