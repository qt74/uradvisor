import type { Plan } from "@/data/plans";

export const qar = (n: number) =>
  `QAR ${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

export const dataLabel = (gb: number | null) => (gb === null ? "Unlimited" : `${gb} GB`);
export const minutesLabel = (m: number | null) => (m === null ? "Unlimited" : `${m} min`);
export const smsLabel = (s: number | null) =>
  s === null ? "Unlimited" : s === 0 ? "Pay as you go" : `${s} SMS`;

export const contractLabel = (months: number) =>
  months <= 1 ? "Rolling monthly" : `${months}-month minimum`;

export const roamingLabel = (plan: Plan) => {
  const r = plan.roaming;
  if (r.includedDataGb <= 0 && r.includedMinutes <= 0) {
    return r.dailyPassPrice ? `Day pass ${qar(r.dailyPassPrice)}` : "Pay as you go";
  }
  const parts: string[] = [];
  if (r.includedDataGb > 0) parts.push(`${r.includedDataGb} GB`);
  if (r.includedMinutes > 0) parts.push(`${r.includedMinutes} min`);
  return `${parts.join(" + ")} (${r.zones.join(", ")})`;
};
