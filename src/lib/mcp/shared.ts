import type { Plan } from "@/data/plans";
import { CURRENCY } from "@/data/plans";

export const toPlanJson = (plan: Plan) => ({
  id: plan.id,
  operator: plan.operator,
  name: plan.name,
  planType: plan.planType,
  currency: CURRENCY,
  priceMonthly: plan.priceMonthly,
  contractMonths: plan.contractMonths,
  dataGb: plan.dataGb,
  unlimitedData: plan.dataGb === null,
  voiceMinutes: plan.voiceMinutes,
  unlimitedVoice: plan.voiceMinutes === null,
  sms: plan.sms,
  unlimitedSms: plan.sms === null,
  roaming: {
    includedDataGb: plan.roaming.includedDataGb,
    includedMinutes: plan.roaming.includedMinutes,
    zones: [...plan.roaming.zones],
    dailyPassPrice: plan.roaming.dailyPassPrice,
  },
  overage: {
    dataPerGb: plan.overage.dataPerGb,
    voicePerMinute: plan.overage.voicePerMinute,
    smsEach: plan.overage.smsEach,
  },
  promo: plan.promo
    ? {
        type: plan.promo.type,
        value: plan.promo.value,
        months: plan.promo.months,
        label: plan.promo.label,
      }
    : null,
  coverageScore: null, // No verified location score; use /coverage.
  perks: [...plan.perks],
  network: [...plan.network],
  source: plan.source,
  sourceUrl: plan.sourceUrl,
});
