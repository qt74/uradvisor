import { useI18n } from "./use-i18n";
import * as format from "./format";
import type { Plan } from "@/data/plans";
const words: Record<string, string> = {
  Score: "الدرجة",
  Operator: "المشغّل",
  Plan: "الباقة",
  Data: "البيانات",
  Minutes: "الدقائق",
  SMS: "الرسائل",
  Roaming: "التجوال",
  Contract: "العقد",
  Promo: "العرض",
  None: "لا يوجد",
  "All plans compared": "مقارنة جميع الباقات",
  "Sorted by how well each plan matches your answers.": "مرتبة حسب مدى ملاءمتها لاحتياجاتك.",
  "Best match": "الأنسب لك",
  "Over budget": "تتجاوز الميزانية",
  "See full details": "عرض التفاصيل",
  match: "التطابق",
  "Effective QAR/mo": "التكلفة الفعلية ر.ق/شهر",
  "Overage QAR/GB": "الإضافي ر.ق/جيجابايت",
  "Overage / GB": "الإضافي لكل جيجابايت",
  "Compare plans side by side": "قارن الباقات جنباً إلى جنب",
  "Pick up to three plans to see exactly where they differ and which one wins each line.":
    "اختر حتى ثلاث باقات لمقارنة مزاياها وتكاليفها.",
  "Add a third plan": "إضافة باقة ثالثة",
  Feature: "الميزة",
  Better: "أفضل",
  More: "المزيد",
  "Why this score": "سبب هذه الدرجة",
  "Match score": "درجة التطابق",
  "Effective price": "التكلفة الفعلية",
  "List price": "السعر الأساسي",
  "Expected overage": "التكلفة الإضافية المتوقعة",
  Commitment: "الالتزام",
  "Extra data": "البيانات الإضافية",
  "Network score": "تغطية الشبكة",
  "Verify with operator": "تحقق لدى المشغّل",
  "Plan type": "نوع الباقة",
  Prepaid: "مسبقة الدفع",
  Postpaid: "آجلة الدفع",
  "Plan details": "تفاصيل الباقة",
  Type: "النوع",
  "Avg price with promo": "متوسط السعر مع العرض",
  "Roaming day pass": "باقة تجوال يومية",
  "Overage rates": "أسعار الاستخدام الإضافي",
  Network: "الشبكة",
  "Coverage score": "تغطية الشبكة",
  Promotion: "العرض الترويجي",
  Source: "المصدر",
  "Official tariff": "التعرفة الرسمية",
  Perks: "المزايا",
  "Each criterion's weight times its sub-score gives the contribution below.":
    "توضح القيم التالية مساهمة كل معيار بحسب وزنه ودرجته.",
  "Active scoring weights": "أوزان التقييم الحالية",
  Cost: "التكلفة",
  Voice: "المكالمات",
  Coverage: "التغطية",
  "Compare plans": "مقارنة الباقات",
  "Over your budget": "تتجاوز ميزانيتك",
  "Manage plans": "إدارة الباقات",
  "Back to the Advisor": "العودة إلى المرشد",
  "All operators": "كل المشغّلين",
  "All types": "كل الأنواع",
  "All plans": "كل الباقات",
  "All prices": "كل الأسعار",
  "Monthly price": "السعر الشهري",
  "per recharge": "لكل إعادة شحن",
  "per month": "شهرياً",
  "Every Ooredoo & Vodafone plan": "جميع باقات أوريدو وفودافون",
  "Prices & allowances": "الأسعار والمزايا",
  "No plans match these filters.": "لا توجد باقات تطابق عوامل التصفية.",
  "Source links": "روابط المصادر",
};
export function localText(text: string, lang: "en" | "ar") {
  return lang === "ar" ? (words[text] ?? text) : text;
}
export function useLocalized() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  return {
    lang,
    ar,
    tr: (s: string) => localText(s, lang),
    qar: (n: number) =>
      ar ? `${n.toLocaleString("ar-QA", { maximumFractionDigits: 2 })} ر.ق` : format.qar(n),
    dataLabel: (n: number | null) =>
      ar ? (n === null ? "غير محدودة" : `${n} جيجابايت`) : format.dataLabel(n),
    minutesLabel: (n: number | null) =>
      ar ? (n === null ? "غير محدودة" : `${n} دقيقة`) : format.minutesLabel(n),
    smsLabel: (n: number | null) =>
      ar
        ? n === null
          ? "غير محدودة"
          : n === 0
            ? "حسب الاستخدام"
            : `${n} رسالة`
        : format.smsLabel(n),
    contractLabel: (n: number) =>
      ar
        ? n <= 1
          ? "دون التزام طويل"
          : `الحد الأدنى للالتزام بالأشهر: ${n}`
        : format.contractLabel(n),
    roamingLabel: (p: Plan) =>
      ar
        ? p.roaming.includedDataGb || p.roaming.includedMinutes
          ? `${p.roaming.includedDataGb} جيجابايت + ${p.roaming.includedMinutes} دقيقة`
          : p.roaming.dailyPassPrice
            ? `باقة يومية ${p.roaming.dailyPassPrice} ر.ق`
            : "حسب الاستخدام"
        : format.roamingLabel(p),
  };
}
export function promoText(p: Plan, lang: "en" | "ar") {
  if (!p.promo) return lang === "ar" ? "لا يوجد خصم" : "No discount";
  const d = p.promo;
  return lang === "ar"
    ? d.type === "bonus_data_gb"
      ? `${d.value} جيجابايت إضافية لمدة ${d.months} أشهر؛ لا يوجد خصم نقدي`
      : `خصم ${d.value}${d.type === "percent_off" ? "%" : " ر.ق"} لمدة ${d.months} أشهر`
    : d.label;
}
