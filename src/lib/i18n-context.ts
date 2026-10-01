import { createContext } from "react";

export type Lang = "en" | "ar";

export const STORAGE_KEY = "plan-advisor-lang";

/** Flat key -> { en, ar } dictionary. Plan names stay as the operators publish them. */
export const DICT = {
  "home.viewMatch": { en: "See my recommended plan", ar: "عرض الباقة الموصى بها" },
  "app.name": { en: "URAdvisor", ar: "مرشد الباقات" },
  "nav.advisor": { en: "Advisor", ar: "المرشد" },
  "nav.pricing": { en: "All prices", ar: "كل الأسعار" },
  "nav.coverage": { en: "Coverage map", ar: "خريطة التغطية" },
  "nav.faq": { en: "FAQ", ar: "الأسئلة الشائعة" },
  "nav.back": { en: "Back to the Advisor", ar: "العودة إلى المرشد" },

  "lang.toggle": { en: "العربية", ar: "English" },
  "lang.toggleLabel": { en: "Switch to Arabic", ar: "التبديل إلى الإنجليزية" },

  "home.title": { en: "Find your next mobile plan", ar: "اعثر على باقتك القادمة" },
  "home.subtitle": {
    en: "Compare Ooredoo and Vodafone. See what fits, what it costs, and why.",
    ar: "قارن Ooredoo وVodafone واكتشف الباقة الأنسب وتكلفتها وأسباب اختيارها.",
  },
  "home.realPrices": { en: "Dataset updated", ar: "تحديث البيانات" },
  "home.yourProfile": { en: "Your profile", ar: "ملفك" },
  "home.priority": { en: "Priority", ar: "الأولوية" },
  "home.anyContract": { en: "any contract", ar: "أي عقد" },
  "home.month": { en: "month", ar: "شهر" },
  "home.needsRoaming": { en: "needs roaming", ar: "يحتاج تجوال" },
  "home.noRoaming": { en: "no roaming", ar: "بدون تجوال" },
  "home.bestMatch": { en: "Best match", ar: "الأنسب لك" },
  "home.matchScore": { en: "Match score", ar: "درجة التطابق" },
  "home.effective": { en: "effective", ar: "فعلي" },
  "home.fixErrors": {
    en: "Fix the highlighted answers to see a recommendation.",
    ar: "صحّح الإجابات المُظللة لعرض التوصية.",
  },
  "home.privacy": {
    en: "Recommendations are calculated in your browser. Chat messages are sent to the assistant service when you use it.",
    ar: "تُحسب التوصيات في متصفحك. تُرسل رسائل المحادثة لخدمة المساعد عند استخدامها.",
  },
  "home.datasetLine": {
    en: "prices in QAR, Qatar, tax 0%",
    ar: "الأسعار بالريال القطري، قطر، بدون ضريبة",
  },
  "home.dataset": { en: "Dataset", ar: "قاعدة البيانات" },
  "home.checked": { en: "checked", ar: "تم التحقق" },
  "home.seeEvery": { en: "see every plan and its source", ar: "اطّلع على كل باقة ومصدرها" },
  "home.confirm": {
    en: "Always confirm on ooredoo.qa or vodafone.qa before buying.",
    ar: "تأكد دائماً من ooredoo.qa أو vodafone.qa قبل الشراء.",
  },

  "form.title": { en: "Tell us about your usage", ar: "أخبرنا عن استخدامك" },
  "form.subtitle": {
    en: "Adjust your usage. Your best match updates automatically.",
    ar: "عدّل استخدامك لتحديث الباقة الأنسب تلقائياً.",
  },
  "form.reset": { en: "Reset answers", ar: "إعادة تعيين الإجابات" },
  "form.budget": { en: "Monthly budget", ar: "الميزانية الشهرية" },
  "form.budgetHint": {
    en: "Use the arrow keys for fine steps.",
    ar: "استخدم مفاتيح الأسهم لخطوات دقيقة.",
  },
  "form.data": { en: "Data you use", ar: "البيانات التي تستخدمها" },
  "form.minutes": { en: "Call minutes per month", ar: "دقائق المكالمات شهرياً" },
  "form.sms": { en: "Text messages per month", ar: "الرسائل النصية شهرياً" },
  "form.contract": { en: "Contract length", ar: "مدة العقد" },
  "form.contract.monthly": { en: "Monthly", ar: "شهري" },
  "form.contract.12": { en: "12 months", ar: "12 شهراً" },
  "form.contract.24": { en: "24 months", ar: "24 شهراً" },
  "form.contract.any": { en: "No preference", ar: "لا تفضيل" },
  "form.roaming": { en: "I travel and need roaming", ar: "أسافر وأحتاج إلى التجوال" },
  "form.roamingHelp": {
    en: "Turns roaming allowances into a major part of the score.",
    ar: "يجعل مزايا التجوال جزءاً رئيسياً من التقييم.",
  },
  "form.priority": { en: "What matters most", ar: "الأهم بالنسبة لك" },
  "form.priority.cost": { en: "Cost", ar: "التكلفة" },
  "form.priority.costHelp": {
    en: "Keep the monthly bill as low as possible.",
    ar: "إبقاء الفاتورة الشهرية منخفضة قدر الإمكان.",
  },
  "form.priority.performance": { en: "Performance", ar: "الأداء" },
  "form.priority.performanceHelp": {
    en: "Favour bigger data and call allowances.",
    ar: "تفضيل باقات بيانات ومكالمات أكبر.",
  },
  "form.priority.coverage": { en: "Coverage", ar: "التغطية" },
  "form.priority.coverageHelp": {
    en: "Check official maps; coverage is not included in the score.",
    ar: "راجع الخرائط الرسمية؛ التغطية غير محسوبة في الدرجة.",
  },
  "form.operator": { en: "Current operator (optional)", ar: "المشغّل الحالي (اختياري)" },
  "form.none": { en: "None", ar: "لا يوجد" },
  "form.decrease": { en: "Decrease", ar: "إنقاص" },
  "form.increase": { en: "Increase", ar: "زيادة" },
  "unit.qar": { en: "QAR", ar: "ر.ق" },
  "unit.gb": { en: "GB/mo", ar: "جيجابايت/شهر" },
  "unit.min": { en: "min", ar: "دقيقة" },
  "unit.sms": { en: "SMS", ar: "رسالة" },

  "chat.eyebrow": { en: "Plan Advisor", ar: "مرشد الباقات" },
  "chat.title": { en: "Ask about any plan", ar: "اسأل عن أي باقة" },
  "chat.intro": {
    en: "Ask about catalog prices, data, roaming or scoring. A quick plan guide is available even when AI chat is not connected.",
    ar: "اسأل عن أسعار الباقات والبيانات والتجوال والتقييم. يتوفر دليل سريع حتى عند عدم اتصال الذكاء الاصطناعي.",
  },
  "chat.placeholder": {
    en: "Ask about prices, data, roaming…",
    ar: "اسأل عن الأسعار أو البيانات أو التجوال…",
  },
  "chat.disclaimer": {
    en: "Answers use the published tariffs shown on this site.",
    ar: "الإجابات تعتمد على التعرفات المنشورة في هذا الموقع.",
  },
  "chat.error": {
    en: "Sorry — the assistant is unavailable right now. Please try again.",
    ar: "عذراً — المساعد غير متاح حالياً. حاول مرة أخرى.",
  },
  "chat.thinking": { en: "Thinking…", ar: "جارٍ التفكير…" },
  "chat.open": { en: "Ask the plan assistant", ar: "اسأل مساعد الباقات" },
  "chat.close": { en: "Close the plan assistant", ar: "إغلاق مساعد الباقات" },
  "chat.s1": { en: "Which plan is cheapest for 30 GB?", ar: "ما أرخص باقة لـ 30 جيجابايت؟" },
  "chat.s2": { en: "Ooredoo or Vodafone for roaming?", ar: "Ooredoo أم Vodafone للتجوال؟" },
  "chat.s3": { en: "How is the match score calculated?", ar: "كيف تُحتسب درجة التطابق؟" },

  "faq.eyebrow": { en: "Questions & answers", ar: "أسئلة وأجوبة" },
  "faq.title": {
    en: "Common questions about Qatar mobile plans",
    ar: "أسئلة شائعة عن باقات الجوال في قطر",
  },
  "faq.intro": {
    en: "Straight answers about Ooredoo and Vodafone plans, prices, roaming and how this site picks a plan for you. Everything here comes from the operators' published tariffs.",
    ar: "إجابات مباشرة عن باقات Ooredoo وVodafone وأسعارها والتجوال وكيفية اختيار الموقع لباقتك. كل ما هنا مأخوذ من التعرفات المنشورة رسمياً.",
  },
  "faq.stillStuck": { en: "Still not sure?", ar: "ما زلت غير متأكد؟" },
  "faq.stillStuckBody": {
    en: "Open the chat button in the corner and ask in your own words, or run your usage through the Advisor for a scored answer.",
    ar: "افتح زر المحادثة في الزاوية واسأل بأسلوبك، أو أدخل استخدامك في المرشد للحصول على إجابة مُقيَّمة.",
  },
  "faq.cta": { en: "Open the Advisor", ar: "افتح المرشد" },

  "contact.title": { en: "Ask about this plan", ar: "اسأل عن هذه الباقة" },
  "contact.subtitle": {
    en: "Send your question and we'll reply by email.",
    ar: "أرسل سؤالك وسنرد عليك بالبريد الإلكتروني.",
  },
  "contact.subtitleWithPlan": {
    en: "Your question about {plan} comes straight to us, and we reply by email.",
    ar: "يصلنا سؤالك عن {plan} مباشرة، ونرد عليك بالبريد الإلكتروني.",
  },
  "contact.name": { en: "Your name", ar: "اسمك" },
  "contact.email": { en: "Your email", ar: "بريدك الإلكتروني" },
  "contact.message": { en: "Your question", ar: "سؤالك" },
  "contact.submit": { en: "Send question", ar: "إرسال السؤال" },
  "contact.sent": {
    en: "Thanks — your question is with us and we'll reply by email.",
    ar: "شكراً — وصلنا سؤالك وسنرد عليك بالبريد الإلكتروني.",
  },
  "contact.tooMany": {
    en: "That's a few messages in a short time. Please try again shortly.",
    ar: "أرسلت عدة رسائل خلال وقت قصير. حاول مرة أخرى بعد قليل.",
  },
  "contact.failed": {
    en: "The question couldn't be sent. Please try again.",
    ar: "تعذر إرسال السؤال. حاول مرة أخرى.",
  },

  "share.title": { en: "Email this recommendation", ar: "أرسل هذه التوصية بالبريد" },
  "share.subtitle": {
    en: "Send the best match, the runner-up and the comparison to someone else.",
    ar: "أرسل الأنسب والبديل والمقارنة إلى شخص آخر.",
  },
  "share.to": { en: "Their email", ar: "بريدهم الإلكتروني" },
  "share.from": { en: "Your name (optional)", ar: "اسمك (اختياري)" },
  "share.submit": { en: "Send", ar: "إرسال" },
  "share.sent": { en: "Sent.", ar: "تم الإرسال." },
  "share.pending": {
    en: "Ready to send — email delivery switches on once the sender domain is verified.",
    ar: "جاهز للإرسال — يبدأ الإرسال بعد التحقق من نطاق المرسل.",
  },
  "share.failed": { en: "Couldn't send. Please try again.", ar: "تعذر الإرسال. حاول مرة أخرى." },
} as const;

export type TKey = keyof typeof DICT;

export type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: TKey) => string;
  dir: "ltr" | "rtl";
};

export const I18nContext = createContext<Ctx>({
  lang: "en",
  setLang: () => {},
  t: (k) => DICT[k].en,
  dir: "ltr",
});
