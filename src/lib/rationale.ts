import { qar, contractLabel, dataLabel } from "@/lib/format";
import {
  CRITERIA,
  CRITERION_LABEL,
  type Criterion,
  type ScoredPlan,
  type UserProfile,
  type Weights,
} from "@/lib/scoring";

function criterionSentence(c: Criterion, s: ScoredPlan, profile: UserProfile): string {
  const p = s.plan;
  switch (c) {
    case "cost":
      return s.overBudget
        ? `Closest fit to your ${qar(profile.budget)} budget, though it runs ${qar(Math.round((s.effectiveMonthly - profile.budget) * 100) / 100)}/mo over it.`
        : `Effective ${qar(s.effectiveMonthly)}/mo sits ${qar(Math.round((profile.budget - s.effectiveMonthly) * 100) / 100)} under your ${qar(profile.budget)} budget.`;
    case "data":
      return p.dataGb === null
        ? `Unlimited data comfortably covers the ${profile.dataGb} GB you expect to use.`
        : `${dataLabel(s.effectiveDataGb)} of data against the ${profile.dataGb} GB you expect to use.`;
    case "voice":
      return p.voiceMinutes === null
        ? `Unlimited local minutes cover your ${profile.minutes} min/mo.`
        : `${p.voiceMinutes} minutes included for your ${profile.minutes} min/mo.`;
    case "sms":
      return p.sms === null
        ? `Unlimited SMS covers your ${profile.sms} texts a month.`
        : `${p.sms} SMS included for your ${profile.sms} texts a month.`;
    case "contract":
      return `${contractLabel(p.contractMonths)} commitment, matching your contract preference closely.`;
    case "roaming":
      return p.roaming.includedDataGb > 0 || p.roaming.includedMinutes > 0
        ? `Travel allowance of ${p.roaming.includedDataGb} GB and ${p.roaming.includedMinutes} min across ${p.roaming.zones.join(", ")}.`
        : p.roaming.dailyPassPrice
          ? `No roaming bundle — you would rely on the ${qar(p.roaming.dailyPassPrice)} daily pass abroad.`
          : "No roaming allowance — abroad you would pay the standard per-MB rate or add a travel pass.";
    case "coverage":
      return "Verify your address on the official operator coverage map.";
  }
}

export function buildRationale(
  s: ScoredPlan,
  profile: UserProfile,
  weights: Weights,
  lang: "en" | "ar" = "en",
): string[] {
  if (lang === "ar")
    return [
      `التكلفة الفعلية ${s.effectiveMonthly} ر.ق شهرياً؛ ميزانيتك ${profile.budget} ر.ق${s.overBudget ? "، وهذه الباقة تتجاوزها" : ""}.`,
      `البيانات ${s.effectiveDataGb ?? "غير محدودة"} جيجابايت مقابل استخدامك المتوقع ${profile.dataGb} جيجابايت.`,
      profile.roaming
        ? `تشمل ${s.plan.roaming.includedDataGb} جيجابايت و${s.plan.roaming.includedMinutes} دقيقة تجوال؛ تحقق من الوجهة.`
        : `الالتزام ${s.plan.contractMonths} شهر؛ تحقق من شروط الإلغاء لدى المشغّل.`,
    ];
  const top = CRITERIA.filter((c) => weights[c] > 0)
    .sort((a, b) => s.contributions[b] - s.contributions[a])
    .slice(0, 2);

  const bullets = top.map((c) => criterionSentence(c, s, profile));

  if (s.plan.promo) {
    bullets.push(`Promo applied: ${s.plan.promo.label} (already spread across the price above).`);
  }

  if (s.overageMonthly > 0) {
    bullets.push(
      `Trade-off: expected overage of ${qar(s.overageMonthly)}/mo on top of the list price.`,
    );
  } else if (s.plan.contractMonths > 1) {
    bullets.push(`Trade-off: committed for at least ${s.plan.contractMonths} months.`);
  } else {
    bullets.push("Trade-off: prepaid recharge, so you top up again every 28 days.");
  }

  return bullets.slice(0, 4);
}

export function buildRunnerUpReasons(
  runnerUp: ScoredPlan,
  winner: ScoredPlan,
  profile: UserProfile,
  weights: Weights,
  lang: "en" | "ar" = "en",
): string[] {
  if (lang === "ar")
    return [
      `تكلفة هذا البديل ${runnerUp.effectiveMonthly} ر.ق مقابل ${winner.effectiveMonthly} ر.ق للباقة المختارة.`,
      `درجة ملاءمته لاحتياجاتك ${runnerUp.score} مقابل ${winner.score}.`,
    ];
  const reasons: string[] = [];
  const diff = Math.round((runnerUp.effectiveMonthly - winner.effectiveMonthly) * 100) / 100;

  if (diff > 0) {
    reasons.push(
      `Costs ${qar(diff)}/mo more${runnerUp.overBudget ? " and is over your budget" : ""}.`,
    );
  } else if (diff < 0) {
    reasons.push(`Cheaper by ${qar(Math.abs(diff))}/mo, but scores lower on other criteria.`);
  }

  const gaps = CRITERIA.filter((c) => c !== "cost" && weights[c] > 0)
    .map((c) => ({ c, delta: (winner.subScores[c] - runnerUp.subScores[c]) * weights[c] }))
    .sort((a, b) => b.delta - a.delta)
    .filter((g) => g.delta > 0.001)
    .slice(0, 2);

  for (const g of gaps) {
    if (g.c === "contract" && profile.contract !== "any") {
      reasons.push(
        `${contractLabel(runnerUp.plan.contractMonths)} contract, further from your stated preference.`,
      );
    } else if (g.c === "roaming") {
      reasons.push(
        `Weaker roaming fit: ${runnerUp.plan.roaming.includedDataGb} GB abroad vs ${winner.plan.roaming.includedDataGb} GB on the winner.`,
      );
    } else {
      reasons.push(`${CRITERION_LABEL[g.c]} fits your needs less well than ${winner.plan.name}.`);
    }
  }

  return reasons.slice(0, 3);
}
