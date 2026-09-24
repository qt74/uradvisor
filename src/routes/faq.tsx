import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, HelpCircle, Signal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useI18n } from "@/lib/use-i18n";
import { DATASET_UPDATED } from "@/data/plans";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "Ooredoo & Vodafone plan questions answered — Plan Advisor" },
      {
        name: "description",
        content:
          "Answers to common questions about Ooredoo and Vodafone mobile plans in Qatar: postpaid vs prepaid, promo prices, roaming, contracts, switching operator and how the match score works.",
      },
      {
        property: "og:title",
        content: "Ooredoo & Vodafone plan questions answered — Plan Advisor",
      },
      {
        property: "og:description",
        content:
          "Postpaid vs prepaid, promo pricing, roaming, contract length, keeping your number and how Plan Advisor scores each plan.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FaqPage,
});

type Qa = { q: { en: string; ar: string }; a: { en: string; ar: string } };

const SECTIONS: { title: { en: string; ar: string }; items: Qa[] }[] = [
  {
    title: { en: "Choosing a plan", ar: "اختيار الباقة" },
    items: [
      {
        q: {
          en: "Ooredoo or Vodafone — which is better in Qatar?",
          ar: "Ooredoo أم Vodafone — أيهما أفضل في قطر؟",
        },
        a: {
          en: "Neither wins outright. Ooredoo scores slightly higher for overall network quality and has the widest prepaid range (Hala Super recharges), while Vodafone's Postpaid+ and Combo+ bundles often give more data for the same money. The Advisor scores both against your own budget, data, minutes and roaming needs and shows the best plan from each operator side by side.",
          ar: "لا أحد منهما يتفوق تماماً. تحصل Ooredoo على تقييم أعلى قليلاً في جودة الشبكة ولديها أوسع خيارات الدفع المسبق (شحنات Hala Super)، بينما تقدم باقات Vodafone من نوع ‎Postpaid+‎ وCombo+ بيانات أكثر بالسعر نفسه غالباً. المرشد يقيّم الاثنين حسب ميزانيتك وبياناتك ودقائقك واحتياجك للتجوال ويعرض أفضل باقة من كل مشغّل جنباً إلى جنب.",
        },
      },
      {
        q: { en: "Postpaid or prepaid?", ar: "فوترة شهرية أم دفع مسبق؟" },
        a: {
          en: "Postpaid plans (Shahry, Qatarna+, Postpaid+) bill you monthly, usually carry a minimum commitment of about three months, and include the largest data and roaming allowances. Prepaid recharges (Hala Super, Combo+) have no commitment at all — you recharge when you want — but allowances are smaller and out-of-bundle use costs more. Pick the contract length in the Advisor form and the scoring adjusts.",
          ar: "باقات الفوترة الشهرية (Shahry وQatarna+ وPostpaid+) تُحاسب شهرياً، وعادةً بحد أدنى نحو ثلاثة أشهر، وتشمل أكبر مزايا البيانات والتجوال. أما الدفع المسبق (Hala Super وCombo+) فبلا أي التزام — تشحن متى شئت — لكن المزايا أقل وتكلفة الاستخدام خارج الباقة أعلى. اختر مدة العقد في نموذج المرشد ليتغير التقييم تبعاً لذلك.",
        },
      },
      {
        q: {
          en: "How does Plan Advisor decide the best plan?",
          ar: "كيف يحدد مرشد الباقات أفضل باقة؟",
        },
        a: {
          en: "Every plan gets an effective monthly price: the promo-averaged price plus what your extra data, minutes and SMS would cost at that plan's out-of-bundle rates. Then it scores cost, data, voice, SMS, contract, roaming and coverage, weights those by the priority you pick (cost, performance or coverage) and combines them into a score out of 100. Ties go to the cheaper effective price. The 'why this score' panel shows each weight.",
          ar: "تحصل كل باقة على سعر شهري فعلي: متوسط سعر العرض الترويجي مضافاً إليه تكلفة ما يتجاوز حدود الباقة من بيانات ودقائق ورسائل بأسعار المشغّل. ثم تُقيَّم التكلفة والبيانات والمكالمات والرسائل والعقد والتجوال والتغطية، وتُرجَّح حسب أولويتك (التكلفة أو الأداء أو التغطية) لتُجمع في درجة من 100. عند التعادل تفوز الباقة الأقل تكلفة فعلية. وتعرض لوحة «لماذا هذه الدرجة» كل وزن.",
        },
      },
    ],
  },
  {
    title: { en: "Prices and promos", ar: "الأسعار والعروض" },
    items: [
      {
        q: { en: "Are the prices on this site real?", ar: "هل الأسعار في هذا الموقع حقيقية؟" },
        a: {
          en: `Yes — every price, allowance and out-of-bundle rate comes from Ooredoo's and Vodafone's own published tariff documents, last checked ${DATASET_UPDATED}. Each plan on the All prices page links to the operator page and the official tariff PDF so you can verify it. Operators do change prices, so confirm before you buy.`,
          ar: `نعم — كل سعر وميزة وتعرفة خارج الباقة مأخوذ من وثائق التعرفة المنشورة من Ooredoo وVodafone، وآخر تحقق كان في ${DATASET_UPDATED}. كل باقة في صفحة الأسعار ترتبط بصفحة المشغّل وملف التعرفة الرسمي للتحقق. قد يغيّر المشغّلون الأسعار، لذا تأكد قبل الشراء.`,
        },
      },
      {
        q: {
          en: "A plan shows a promo price — what happens when it ends?",
          ar: "الباقة تعرض سعراً ترويجياً — ماذا يحدث عند انتهائه؟",
        },
        a: {
          en: "The Advisor never hides that. Where a plan has an introductory price, the card shows a promo timeline: the discounted price, how many months it lasts, and the standard price you pay afterwards. The score uses the promo-averaged monthly price, not just the headline offer, so a short promo can't make an expensive plan look cheap.",
          ar: "المرشد لا يخفي ذلك. عندما يكون للباقة سعر تعريفي، تعرض البطاقة جدولاً زمنياً للعرض: السعر المخفّض ومدته بالأشهر والسعر الاعتيادي بعده. ويستخدم التقييم متوسط السعر الشهري خلال العرض وليس السعر المعلن فقط، حتى لا يبدو العرض القصير رخيصاً بغير وجه حق.",
        },
      },
      {
        q: {
          en: "What if I use more data than my bundle?",
          ar: "ماذا لو استهلكت بيانات أكثر من باقتي؟",
        },
        a: {
          en: "Some plans keep working at reduced speed; others charge per extra GB, minute or SMS. The Advisor adds your expected overage to the monthly price before scoring, which is why a cheaper plan sometimes loses to a bigger one.",
          ar: "بعض الباقات تستمر بسرعة مخفّضة، وأخرى تحاسبك على كل جيجابايت أو دقيقة أو رسالة إضافية. يضيف المرشد الاستهلاك الزائد المتوقع إلى السعر الشهري قبل التقييم، ولهذا قد تخسر الباقة الأرخص أمام باقة أكبر.",
        },
      },
    ],
  },
  {
    title: { en: "Coverage and roaming", ar: "التغطية والتجوال" },
    items: [
      {
        q: {
          en: "Which network has better coverage in Qatar?",
          ar: "أي شبكة تتمتع بتغطية أفضل في قطر؟",
        },
        a: {
          en: "Both cover the populated country well. Independent Opensignal measurements put Ooredoo marginally ahead on overall experience, with Vodafone close behind and competitive on speed. The Coverage map page shows each network's quality score and how it feeds into your match score when you choose coverage as your priority.",
          ar: "كلتا الشبكتين تغطيان المناطق المأهولة جيداً. تضع قياسات Opensignal المستقلة شبكة Ooredoo متقدمة بفارق بسيط في التجربة العامة، مع اقتراب Vodafone ومنافستها في السرعة. تعرض صفحة خريطة التغطية درجة جودة كل شبكة وكيف تدخل في درجة تطابقك عند اختيار التغطية كأولوية.",
        },
      },
      {
        q: { en: "Does roaming come included?", ar: "هل التجوال مشمول؟" },
        a: {
          en: "It depends on the plan. Higher postpaid tiers include roaming minutes or data in specific zones — typically GCC first, then wider international zones — while entry plans and most prepaid recharges roam pay-as-you-go. Turn on 'I travel and need roaming' in the form and roaming becomes a major part of the score; the Coverage map lists the zones plan by plan.",
          ar: "يعتمد على الباقة. تشمل الباقات الشهرية الأعلى دقائق أو بيانات تجوال في مناطق محددة — دول الخليج أولاً ثم مناطق دولية أوسع — بينما باقات البداية ومعظم شحنات الدفع المسبق تتجوّل بالدفع حسب الاستخدام. فعّل «أسافر وأحتاج إلى التجوال» في النموذج ليصبح التجوال جزءاً رئيسياً من التقييم، وتعرض خريطة التغطية المناطق لكل باقة.",
        },
      },
    ],
  },
  {
    title: { en: "Switching and privacy", ar: "التبديل والخصوصية" },
    items: [
      {
        q: {
          en: "Can I keep my number if I switch operator?",
          ar: "هل يمكنني الاحتفاظ برقمي عند تغيير المشغّل؟",
        },
        a: {
          en: "Yes. Number portability is standard in Qatar: you apply at the new operator with your ID and your number moves across, usually within a day. Settle any outstanding bill or commitment with your current operator first.",
          ar: "نعم. نقل الرقم متاح في قطر: تتقدم بالطلب لدى المشغّل الجديد ببطاقتك الشخصية ويُنقل رقمك عادة خلال يوم. سدّد أي فاتورة أو التزام قائم مع مشغّلك الحالي أولاً.",
        },
      },
      {
        q: {
          en: "Do you store my answers?",
          ar: "هل تحتفظون بإجاباتي؟",
        },
        a: {
          en: "No. Your answers stay in your browser — nothing is stored or sent. Only the messages you type into the chat assistant are sent for an answer, and they aren't kept.",
          ar: "لا. تبقى إجاباتك في متصفحك — لا يتم تخزين أو إرسال أي شيء. فقط الرسائل التي تكتبها في المساعد تُرسل للحصول على إجابة، ولا يتم الاحتفاظ بها.",
        },
      },
    ],
  },
];

function FaqPage() {
  const { lang, t } = useI18n();

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl space-y-10 px-5 py-8 sm:px-8">
        <header className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              <ArrowLeft aria-hidden="true" className="size-3.5 rtl:rotate-180" />
              {t("nav.back")}
            </Link>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center bg-primary text-primary-foreground">
              <Signal aria-hidden="true" className="size-5" />
            </span>
            <p className="eyebrow text-muted-foreground">{t("faq.eyebrow")}</p>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{t("faq.title")}</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">{t("faq.intro")}</p>
        </header>

        {SECTIONS.map((section) => (
          <section key={section.title.en} className="space-y-4">
            <h2 className="font-display text-xl font-bold text-foreground">
              {section.title[lang]}
            </h2>
            <div className="space-y-3">
              {section.items.map((item) => (
                <Card key={item.q.en} className="gap-2 rounded-sm p-5 shadow-card">
                  <h3 className="flex items-start gap-2 text-base font-semibold text-card-foreground">
                    <HelpCircle
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-primary"
                    />
                    {item.q[lang]}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.a[lang]}</p>
                </Card>
              ))}
            </div>
          </section>
        ))}

        <Card className="gap-2 rounded-sm border-primary/40 bg-primary/5 p-6">
          <h2 className="font-display text-lg font-bold text-foreground">{t("faq.stillStuck")}</h2>
          <p className="text-sm text-muted-foreground">{t("faq.stillStuckBody")}</p>
          <Link
            to="/"
            className="mt-2 inline-flex w-fit items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t("faq.cta")}
          </Link>
        </Card>
      </div>
    </div>
  );
}
