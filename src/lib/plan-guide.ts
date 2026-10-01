import { plans } from "@/data/plans";
import { avgPromoMonthly, effectiveDataGb } from "./scoring";
import { planUrl } from "./links";
/** Catalog fallback, with explicit limits and no invented policies. */
export function planGuide(
  question: string,
  language: "en" | "ar",
  catalog = plans,
  history = "",
): string {
  const ar = language === "ar";
  const intro = ar
    ? "**دليل الباقات — إجابة من بيانات الموقع، وليست من الذكاء الاصطناعي.**"
    : "**Quick plan guide — a catalog answer, not an AI response.**";
  const normalize = (s: string) =>
    s.toLowerCase().replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  const q = normalize(question),
    context = normalize(history);
  if (/score|scor|تطابق|تقييم|تحتسب/.test(q))
    return (
      intro +
      "\n\n" +
      (ar
        ? "تجمع الدرجة بين التكلفة والبيانات والدقائق والرسائل والعقد والتجوال. التغطية غير محسوبة لعدم توفر بيانات محلية قابلة للمقارنة."
        : "Your score combines cost, data, minutes, SMS, contract and roaming. Coverage is excluded without comparable location data.")
    );
  if (/coverage|تغطية/.test(q))
    return (
      intro +
      "\n\n" +
      (ar
        ? "راجع [مصادر التغطية الرسمية](/coverage) وتحقق من عنوانك لدى المشغّل."
        : "Check your address using the [official coverage sources](/coverage).")
    );
  const explicit = catalog.filter((p) => q.includes(p.name.toLowerCase())),
    prior = catalog.filter((p) => context.includes(p.name.toLowerCase()));
  const required = Number(q.match(/(\d+(?:\.\d+)?)\s*(?:gb|جيجا)/)?.[1] ?? 0);
  const budget = Number(q.match(/(?:budget|ميزاني\S*)\s*(\d+)/)?.[1] ?? 0),
    roaming = /roam|travel|تجوال|سفر/.test(q);
  if (
    !/plan|price|cheap|data|discount|cancel|bill|prorat|choose|recommend|compare|after|roam|travel|gb|باقة|باقات|خصم|سعر|أسعار|قارن|اختار|ترشح|إلغاء|فاتور|تجوال|جيجا|بعد|لماذا|ليش|بيانات|ميزاني/.test(
      q,
    ) &&
    !explicit.length &&
    !prior.length
  )
    return (
      intro +
      "\n\n" +
      (ar
        ? "معرفتي محدودة ببيانات الباقات. تواصل مع [الدعم](mailto:abouzoora@gmail.com) للمساعدة."
        : "I can only answer from the catalog. Contact [support](mailto:abouzoora@gmail.com) for other questions.")
    );
  const matches = (
    explicit.length
      ? explicit
      : prior.length
        ? prior
        : [...catalog]
            .filter(
              (p) =>
                (effectiveDataGb(p) === null || effectiveDataGb(p)! >= required) &&
                (!roaming || p.roaming.includedDataGb > 0) &&
                (!budget || p.priceMonthly <= budget),
            )
            .sort((a, b) => avgPromoMonthly(a) - avgPromoMonthly(b))
  ).slice(0, 2);
  if (!matches.length)
    return (
      intro +
      "\n\n" +
      (ar
        ? "لا توجد باقة تلائم المتطلبات والميزانية. ما أقصى مبلغ يمكنك دفعه؟"
        : "No plan fits these requirements and budget. What is the maximum you can spend?")
    );
  const bullets = matches.flatMap((p) => {
    const d = p.promo,
      discount = d && d.type !== "bonus_data_gb";
    const during = !discount
      ? p.priceMonthly
      : d.type === "percent_off"
        ? Math.max(0, p.priceMonthly * (1 - d.value / 100))
        : Math.max(0, p.priceMonthly - d.value);
    const cycle =
      p.planType === "prepaid"
        ? ar
          ? "لكل 28 يوماً"
          : "per 28 days"
        : ar
          ? "شهرياً"
          : "per month";
    const offer = discount
      ? (ar ? "نعم؛ " : "Yes; ") +
        d.value +
        (d.type === "percent_off" ? "%" : ar ? " ر.ق" : " QAR") +
        (ar ? " لمدة " : " for ") +
        d.months +
        (ar ? " أشهر" : " months")
      : ar
        ? "لا يوجد خصم مسجل في الكتالوج"
        : "No discount recorded in the catalog";
    return [
      "- **" + p.operator + " " + p.name + "** — " + (ar ? "الخصم: " : "Discount: ") + offer + ".",
      "- " +
        (ar ? "السعر: " : "Price: ") +
        Number(during.toFixed(2)) +
        (ar ? " ر.ق " : " QAR ") +
        cycle +
        (discount
          ? (ar ? " خلال العرض، ثم " : " during the offer, then ") +
            p.priceMonthly +
            (ar ? " ر.ق" : " QAR")
          : "") +
        ". " +
        (ar ? "البيانات: " : "Data: ") +
        (p.dataGb ?? (ar ? "غير محدودة" : "unlimited")) +
        (ar ? " جيجابايت. قبل الاستخدام الإضافي." : " GB. Prices before overage."),
    ];
  });
  bullets.push(
    "- **" +
      (ar ? "سبب الاختيار" : "Why") +
      "**: " +
      (ar
        ? required
          ? "تلائم البيانات المطلوبة خلال العرض؛ تحقق من حد البيانات بعده."
          : roaming
            ? "تشمل بيانات تجوال؛ تحقق من وجهتك والشبكة الشريكة."
            : "أدخل ميزانيتك واستخدامك في المرشد لتوصية شخصية."
        : required
          ? "These cover the requested data during the offer; check the allowance afterward."
          : roaming
            ? "These include roaming data; confirm destination and partner network."
            : "Enter your usage and budget in the Advisor for a personal recommendation."),
  );
  bullets.push(
    "- " +
      (ar
        ? "الإلغاء والتسوية الجزئية: الشروط غير متوفرة؛ أكدها لدى المشغّل قبل الاشتراك. "
        : "Cancellation and prorating: terms are not available; confirm before subscribing. ") +
      matches
        .map(
          (p) => "[" + (ar ? "اشترك لدى " : "Subscribe at ") + p.operator + "](" + planUrl(p) + ")",
        )
        .join(" · "),
  );
  return intro + "\n\n" + bullets.join("\n");
}
