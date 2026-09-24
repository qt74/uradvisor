import { plans, DATASET_UPDATED } from "@/data/plans";
import { effectiveDataGb, avgPromoMonthly } from "@/lib/scoring";
import { dataLabel, qar } from "@/lib/format";

/** Deterministic catalog help, explicitly distinguished from connected AI chat. */
export function planGuide(question: string, language: "en" | "ar", catalog = plans): string {
  const ar = language === "ar";
  const intro = ar
    ? "**دليل الباقات — إجابة من بيانات الموقع، وليست من الذكاء الاصطناعي.**"
    : "**Quick plan guide — a catalog answer, not an AI response.**";
  const q = question.toLowerCase();
  let answer: string;
  if (/score|scor|match|تطابق|تقييم|تحتسب/.test(q)) {
    answer = ar
      ? "تجمع الدرجة بين التكلفة والبيانات والدقائق والرسائل والعقد والتجوال والتغطية حسب أولوياتك. يتضمن السعر الفعلي متوسط العروض وتكلفة الاستخدام الإضافي. عند اختيار التكلفة، تتقدم أرخص باقة تغطي بياناتك. استخدم [المرشد](/) للحصول على تقييمك."
      : "Your score combines cost, data, minutes, SMS, contract, roaming and network quality using your priorities. Effective cost includes averaged discounts and estimated overage. Cost priority puts the cheapest plan with enough data first. Use the [Advisor](/) for your exact usage and budget.";
  } else if (/roam|travel|تجوال|سفر/.test(q)) {
    const shortlist = catalog
      .filter((p) => p.roaming.includedDataGb > 0)
      .sort((a, b) => a.priceMonthly - b.priceMonthly)
      .slice(0, 3);
    answer =
      (ar ? "باقات تتضمن بيانات تجوال:\n\n" : "Plans with included roaming data:\n\n") +
      shortlist
        .map(
          (p) =>
            `- **${p.operator} ${p.name}** — ${qar(p.priceMonthly)}, ${p.roaming.includedDataGb} GB`,
        )
        .join("\n") +
      (ar
        ? "\n\nتحقق من الوجهة والشبكة والحدود لدى المشغل. [مناطق التجوال](/coverage)."
        : "\n\nCheck your destination, partner network and limits with the operator. See [roaming regions](/coverage).");
  } else if (
    /cheap|price|cost|data|gb|plan|ooredoo|vodafone|باقة|باقات|أرخص|سعر|بيانات|جيجا/.test(q)
  ) {
    const amount = q.match(/(\d+(?:\.\d+)?)\s*(?:gb|جيجا)/i);
    const required = amount ? Number(amount[1]) : 0;
    const shortlist = catalog
      .filter((p) => {
        const data = effectiveDataGb(p);
        return data === null || data >= required;
      })
      .sort((a, b) => avgPromoMonthly(a) - avgPromoMonthly(b))
      .slice(0, 3);
    answer =
      shortlist
        .map(
          (p) =>
            `- **${p.operator} ${p.name}** — ${qar(Math.round(avgPromoMonthly(p) * 100) / 100)}, ${dataLabel(effectiveDataGb(p))}`,
        )
        .join("\n") +
      (ar
        ? "\n\nالأسعار قبل الاستخدام الإضافي. قد تكون البيانات الإضافية مؤقتة أو مشروطة. أدخل دقائقك وميزانيتك في [المرشد](/)."
        : "\n\nPrices are before overage. Bonus data may be temporary or conditional. Enter your minutes, budget and roaming needs in the [Advisor](/) for the full comparison.");
    if (!shortlist.length)
      answer = ar
        ? "لا توجد باقة تطابق هذا المقدار في البيانات الحالية."
        : "No plan in this catalog matches that data allowance.";
  } else {
    answer = ar
      ? "يمكنني إرشادك حول أسعار الباقات والبيانات والتجوال وطريقة التقييم. جرّب الأسئلة المقترحة أو تصفح [الأسئلة الشائعة](/faq)."
      : "I can help with catalog prices, data allowances, roaming and scoring. Try a suggested question or browse the [FAQ](/faq).";
  }
  const source =
    catalog === plans
      ? `${ar ? "تاريخ البيانات" : "Dataset date"}: ${DATASET_UPDATED}.`
      : ar
        ? "النتائج من الكتالوج المخصص. تحقق من مصدر كل باقة."
        : "Results use the customized catalog. Check each plan’s source before purchasing.";
  return `${intro}\n\n${answer}\n\n${source}`;
}
