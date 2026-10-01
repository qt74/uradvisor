import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { DATASET_VERSION, DATASET_UPDATED } from "@/data/plans";
import { useCatalog } from "@/lib/catalog-context";
import { recommend, type ScoredPlan, type UserProfile } from "@/lib/scoring";
import { PlanForm } from "@/components/PlanForm";
import { RecommendationCard } from "@/components/RecommendationCard";
import { RunnerUpCard } from "@/components/RunnerUpCard";
import { ComparisonTable } from "@/components/ComparisonTable";
import { PlanCompare } from "@/components/PlanCompare";
import { CoverageMap } from "@/components/CoverageMap";
import { PlanDetailDrawer } from "@/components/PlanDetailDrawer";
import { WeightsPanel } from "@/components/WeightsPanel";
import { ScoreRing } from "@/components/ScoreRing";
import { useLocalized } from "@/lib/localized";
import { BadgeCheck, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/use-i18n";
import { trackPlanEvent } from "@/lib/analytics";
import { ContactForm } from "@/components/ContactForm";
import { ShareRecommendation } from "@/components/ShareRecommendation";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Plan Advisor — Find your best Qatar mobile plan" },
      {
        name: "description",
        content:
          "Compare real Ooredoo and Vodafone mobile plans in Qatar and get a scored recommendation based on your budget, data, minutes and roaming needs.",
      },
      { property: "og:title", content: "Plan Advisor — Find your best Qatar mobile plan" },
      {
        property: "og:description",
        content:
          "Answer a few questions and see which Ooredoo or Vodafone plan fits your budget, data and roaming needs, with the scoring fully explained.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const DEFAULT_PROFILE: UserProfile = {
  budget: 150,
  dataGb: 30,
  minutes: 400,
  sms: 50,
  contract: "12",
  roaming: true,
  priority: "cost",
};

function validate(p: UserProfile): Partial<Record<keyof UserProfile, string>> {
  const errors: Partial<Record<keyof UserProfile, string>> = {};
  if (!Number.isFinite(p.budget) || p.budget < 30 || p.budget > 1000)
    errors.budget = "Enter a budget between QAR 30 and QAR 1,000.";
  if (!Number.isFinite(p.dataGb) || p.dataGb < 1 || p.dataGb > 200)
    errors.dataGb = "Enter between 1 and 200 GB.";
  if (!Number.isFinite(p.minutes) || p.minutes < 0 || p.minutes > 10000)
    errors.minutes = "Enter between 0 and 10,000 minutes.";
  if (!Number.isFinite(p.sms) || p.sms < 0 || p.sms > 5000)
    errors.sms = "Enter between 0 and 5,000 messages.";
  return errors;
}

function useDebounced<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function Index() {
  const { plans, local } = useCatalog();
  const { t, lang } = useI18n();
  const ar = lang === "ar";
  const { qar } = useLocalized();
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [selected, setSelected] = useState<ScoredPlan | null>(null);
  const [view, setView] = useState<"match" | "compare" | "coverage" | "all">("match");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const errors = validate(profile);
  if (ar)
    for (const key of Object.keys(errors) as (keyof UserProfile)[])
      errors[key] =
        (
          {
            budget: "أدخل ميزانية بين 30 و1000 ريال قطري.",
            dataGb: "أدخل كمية بيانات بين 1 و200 جيجابايت.",
            minutes: "أدخل دقائق بين 0 و10000.",
            sms: "أدخل عدد رسائل بين 0 و5000.",
          } as Record<string, string>
        )[key] ?? "راجع القيمة المدخلة.";
  const valid = Object.keys(errors).length === 0;
  const debouncedProfile = useDebounced(profile, 150);
  const debouncedValid = Object.keys(validate(debouncedProfile)).length === 0;

  const result = useMemo(
    () => (debouncedValid && plans.length > 0 ? recommend(plans, debouncedProfile) : null),
    [debouncedProfile, debouncedValid, plans],
  );

  const isDirty = useMemo(
    () =>
      (Object.keys(DEFAULT_PROFILE) as (keyof UserProfile)[]).some(
        (k) => profile[k] !== DEFAULT_PROFILE[k],
      ) || profile.currentOperator !== undefined,
    [profile],
  );

  const openDetails = (s: ScoredPlan) => {
    setSelected(s);
    setDrawerOpen(true);
    trackPlanEvent({
      eventType: "view_plan",
      planId: s.plan.id,
      operator: s.plan.operator,
      budget: profile.budget,
      dataGb: profile.dataGb,
    });
  };

  const winnerId = result?.winner.plan.id;
  const runnerUpId = result?.runnerUp?.plan.id;
  useEffect(() => {
    if (!result || !winnerId) return;
    trackPlanEvent({
      eventType: "recommended",
      planId: winnerId,
      operator: result.winner.plan.operator,
      budget: debouncedProfile.budget,
      dataGb: debouncedProfile.dataGb,
      searchTerm: `${debouncedProfile.priority}/${debouncedProfile.contract}`,
    });
    if (runnerUpId && result.runnerUp) {
      trackPlanEvent({
        eventType: "runner_up",
        planId: runnerUpId,
        operator: result.runnerUp.plan.operator,
        budget: debouncedProfile.budget,
        dataGb: debouncedProfile.dataGb,
      });
    }
  }, [result, winnerId, runnerUpId, debouncedProfile]);

  return (
    <div className="min-h-screen bg-background">
      {/* Main dashboard */}
      <main className="mx-auto max-w-[1440px] min-w-0 px-5 py-8 pb-24 sm:px-8 lg:px-12">
        <header className="advisor-hero">
          <div className="hero-copy">
            <p className="hero-kicker">
              <span />{" "}
              {ar ? "دليلك لباقات الجوال في قطر" : "A LITTLE CLARITY. A BETTER CONNECTION."}
            </p>
            <h1>
              {ar ? (
                <>
                  باقتك المناسبة.
                  <br />
                  <em>بكل وضوح.</em>
                </>
              ) : (
                <>
                  Your next plan.
                  <br />
                  <em>Made simple.</em>
                </>
              )}
            </h1>
            <p className="hero-description">
              {ar
                ? "قارن أوريدو وفودافون حسب استخدامك، وافهم ما تدفعه وما تحصل عليه."
                : "Ooredoo or Vodafone? Find what fits your life, see the real trade-offs, and choose with confidence."}
            </p>
            <a href="#your-usage" className="hero-cta">
              {ar ? "اكتشف باقتك" : "Find my plan"}
              <span aria-hidden="true">↗</span>
            </a>
            <div className="hero-proof">
              <span>{ar ? "مقارنة مجانية" : "Free to compare"}</span>
              <span>·</span>
              <span>{ar ? "بدون تسجيل" : "No sign-up needed"}</span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="signal-orbit orbit-one" />
            <div className="signal-orbit orbit-two" />
            <div className="hero-mini-card">
              <span className="mini-status">{ar ? "مصمم حول احتياجاتك" : "BUILT AROUND YOU"}</span>
              <div className="flex items-center gap-3 mt-6">
                <img src="/logo.svg" alt="" className="size-12" />
                <div>
                  <strong>{ar ? "اختيارك يبدأ هنا" : "Your ideal connection"}</strong>
                  <p className="text-xs opacity-60 mt-1">
                    {ar ? "الميزانية + الاستخدام + السفر" : "Budget + usage + your next trip"}
                  </p>
                </div>
              </div>
              <div className="hero-budget">
                <span>{ar ? "ميزانيتك الشهرية" : "Your monthly budget"}</span>
                <strong>
                  {profile.budget}
                  <small>{ar ? "ر.ق" : "QAR"}</small>
                </strong>
              </div>
              <div className="mini-bars" aria-hidden="true">
                {[30, 46, 37, 64, 48, 76, 59, 91, 73, 100, 88, 115].map((h, i) => (
                  <span key={i} style={{ height: h }} />
                ))}
              </div>
              <div className="flex justify-between text-xs mt-4">
                <span>
                  {profile.dataGb} {ar ? "جيجابايت" : "GB of data"}
                </span>
                <span>
                  {profile.minutes} {ar ? "دقيقة" : "minutes"}
                </span>
              </div>
            </div>
            <div className="hero-operator-chip">
              <i />
              {ar ? "أوريدو + فودافون" : "Ooredoo + Vodafone"}
            </div>
          </div>
        </header>
        <div className="workspace-heading" id="your-usage">
          <div>
            <p className="eyebrow text-primary">
              {ar ? "01 / اكتشف الأنسب لك" : "01 / FIND YOUR FIT"}
            </p>
            <h2>{ar ? "احتياجاتك أولاً." : "Let’s make it personal."}</h2>
          </div>
          <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <BadgeCheck className="size-4" />
            {t("home.realPrices")} · {ar ? "20 سبتمبر 2026" : DATASET_UPDATED}
          </span>
        </div>

        <div className="mb-5 flex flex-wrap items-center gap-3 text-sm">
          <Link to="/manage" className="font-semibold text-primary underline underline-offset-4">
            {ar ? "إدارة الباقات" : "Manage plans"}
          </Link>
          {local && (
            <span className="text-muted-foreground">
              {ar ? "تستخدم كتالوجاً مخصصاً في متصفحك" : "Using your browser’s custom catalog"}
            </span>
          )}
        </div>
        {plans.length === 0 && (
          <p role="status" className="mb-6 rounded-xl border border-border bg-card p-5">
            No active plans. Activate a plan in{" "}
            <Link to="/manage" className="underline">
              {ar ? "إدارة الباقات" : "Manage plans"}
            </Link>{" "}
            to see recommendations.
          </p>
        )}

        {result && valid ? (
          <Button
            className="mb-6 w-full xl:hidden"
            onClick={() =>
              resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          >
            {t("home.viewMatch")}
          </Button>
        ) : null}

        <div className="grid grid-cols-12 items-start gap-6">
          {/* Configuration column */}
          <section
            id="usage-form"
            aria-label={ar ? "استخدامك" : "Your usage"}
            className="col-span-12 flex flex-col gap-6 xl:col-span-4"
          >
            <PlanForm
              profile={profile}
              errors={errors}
              onChange={(patch) => setProfile((prev) => ({ ...prev, ...patch }))}
            />

            <div className="rounded-xl bg-foreground p-6 text-background">
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">
                {t("home.yourProfile")}
              </p>
              <p className="mt-2 font-display text-xl font-bold">
                {qar(profile.budget)}
                {ar ? "/شهر" : "/mo"} · {profile.dataGb} {ar ? "جيجابايت" : "GB"}
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="rounded bg-background/10 p-2">
                  <p className="text-[9px] uppercase opacity-60">{ar ? "البيانات" : "Data"}</p>
                  <p className="text-xs font-bold">
                    {profile.dataGb} {ar ? "جيجابايت" : "GB"}
                  </p>
                </div>
                <div className="rounded bg-background/10 p-2">
                  <p className="text-[9px] uppercase opacity-60">{ar ? "الدقائق" : "Min"}</p>
                  <p className="text-xs font-bold">{profile.minutes}</p>
                </div>
                <div className="rounded bg-background/10 p-2">
                  <p className="text-[9px] uppercase opacity-60">{ar ? "الرسائل" : "SMS"}</p>
                  <p className="text-xs font-bold">{profile.sms}</p>
                </div>
              </div>
              <p className="mt-3 text-sm opacity-70">
                {profile.contract === "any"
                  ? t("home.anyContract")
                  : `${profile.contract} ${t("home.month")}`}{" "}
                · {profile.roaming ? t("home.needsRoaming") : t("home.noRoaming")}
              </p>
              {result ? (
                <div className="mt-4 flex items-center justify-between border-t border-background/10 pt-4">
                  <span className="text-sm opacity-70">{t("home.priority")}</span>
                  <span className="rounded bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-primary-foreground">
                    {ar
                      ? { cost: "التكلفة", performance: "الأداء", coverage: "التغطية" }[
                          profile.priority
                        ]
                      : profile.priority}
                  </span>
                </div>
              ) : null}
            </div>

            {result ? (
              <WeightsPanel weights={result.weights} priority={debouncedProfile.priority} />
            ) : null}

            <div className="space-y-1 border-t border-border pt-5 text-xs text-muted-foreground">
              <p className="font-semibold text-foreground">{t("home.privacy")}</p>
              <p>
                {t("home.dataset")} {DATASET_VERSION}, {t("home.checked")}{" "}
                {ar ? "20 سبتمبر 2026" : DATASET_UPDATED} · {t("home.datasetLine")} ·{" "}
                <Link to="/pricing" className="underline underline-offset-2">
                  {t("home.seeEvery")}
                </Link>
                . {t("home.confirm")}
              </p>
            </div>
          </section>

          {/* Results column */}
          <section
            aria-label={ar ? "التوصية" : "Recommendation"}
            className="col-span-12 xl:col-span-8"
          >
            <div
              ref={resultsRef}
              aria-live="polite"
              aria-atomic="false"
              className="scroll-mt-20 space-y-8"
            >
              {!valid ? (
                <p className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm font-medium text-destructive">
                  {t("home.fixErrors")}
                </p>
              ) : result ? (
                <>
                  <p className="sr-only">
                    {ar
                      ? `التوصية: ${result.winner.plan.operator} ${result.winner.plan.name}، بسعر فعلي ${qar(result.winner.effectiveMonthly)} شهرياً، درجة ${result.winner.score}.`
                      : `Recommended: ${result.winner.plan.name}, ${qar(result.winner.effectiveMonthly)}/month, score ${result.winner.score}.`}
                  </p>

                  <nav aria-label={ar ? "عرض النتائج" : "Results view"} className="results-tabs">
                    {(
                      [
                        ["match", ar ? "توصيتك" : "Your match"],
                        ["compare", ar ? "قارن الباقات" : "Compare"],
                        ["coverage", ar ? "التغطية" : "Coverage"],
                        ["all", ar ? "كل الباقات" : "All plans"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={view === id}
                        onClick={() => setView(id)}
                      >
                        {label}
                      </button>
                    ))}
                  </nav>
                  {result.roamingTradeoff && (
                    <aside className="rounded-xl border border-border bg-secondary p-5 space-y-3">
                      <p className="text-sm">
                        {ar
                          ? `التجوال المضمّن يزيد التكلفة التقديرية بمقدار ${qar(result.roamingTradeoff.extraMonthly)} شهرياً. بدون التجوال: ${result.roamingTradeoff.alternative.plan.name} بسعر ${qar(result.roamingTradeoff.alternative.effectiveMonthly)} شهرياً.`
                          : `Included roaming adds an estimated ${qar(result.roamingTradeoff.extraMonthly)}/mo. Without roaming: ${result.roamingTradeoff.alternative.plan.name} at ${qar(result.roamingTradeoff.alternative.effectiveMonthly)}/mo.`}
                      </p>
                      <Button
                        variant="outline"
                        onClick={() => setProfile((p) => ({ ...p, roaming: false }))}
                      >
                        {ar ? "لا أحتاج إلى التجوال" : "I don't need roaming"}
                      </Button>
                    </aside>
                  )}
                  {view === "match" && (
                    <div className="relative">
                      <span className="absolute -top-3 right-6 z-10 rounded-sm bg-primary px-3 py-1 font-display text-[10px] font-bold uppercase tracking-widest text-primary-foreground shadow-card">
                        {profile.priority === "cost"
                          ? ar
                            ? "أقل تكلفة مناسبة"
                            : "Cheapest fit"
                          : profile.priority === "performance"
                            ? ar
                              ? "أفضل ملاءمة للاستخدام"
                              : "Best performance"
                            : ar
                              ? "تحقق من التغطية لدى المشغّل"
                              : "Verify operator coverage"}
                      </span>
                      <RecommendationCard
                        scored={result.winner}
                        profile={debouncedProfile}
                        weights={result.weights}
                        onDetails={() => openDetails(result.winner)}
                        onCompare={() => setView("compare")}
                      />
                    </div>
                  )}

                  {view === "match" && (
                    <div className="grid items-stretch gap-6 md:grid-cols-2">
                      {result.runnerUp ? (
                        <RunnerUpCard
                          scored={result.runnerUp}
                          winner={result.winner}
                          profile={debouncedProfile}
                          weights={result.weights}
                          onDetails={() => openDetails(result.runnerUp!)}
                        />
                      ) : null}
                      <div className="flex items-center justify-between gap-4 rounded-xl border border-foreground/10 bg-card p-6 shadow-card">
                        <div>
                          <p className="eyebrow text-muted-foreground">{t("home.matchScore")}</p>
                          <p className="mt-3 font-display text-3xl font-bold text-primary">
                            {result.winner.score}
                            <span className="text-sm font-normal text-muted-foreground">/100</span>
                          </p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {result.winner.plan.operator} {result.winner.plan.name} ·{" "}
                            {qar(result.winner.effectiveMonthly)}
                            {ar ? "/شهر" : "/mo"} {t("home.effective")}
                          </p>
                        </div>
                        <ScoreRing score={result.winner.score} />
                      </div>
                    </div>
                  )}

                  {view === "compare" && (
                    <PlanCompare
                      ranked={result.ranked}
                      defaultIds={[
                        result.winner.plan.id,
                        ...(result.runnerUp ? [result.runnerUp.plan.id] : []),
                      ]}
                      onDetails={openDetails}
                    />
                  )}

                  {view === "coverage" && (
                    <CoverageMap
                      plans={result.ranked.map((r) => ({ plan: r.plan, score: r.score }))}
                      winnerId={result.winner.plan.id}
                    />
                  )}

                  {view === "all" && (
                    <ComparisonTable
                      ranked={result.ranked}
                      winnerId={result.winner.plan.id}
                      onSelect={openDetails}
                    />
                  )}

                  <ShareRecommendation
                    winner={result.winner}
                    rows={[
                      result.winner,
                      ...(result.runnerUp ? [result.runnerUp] : []),
                      ...result.ranked
                        .filter(
                          (r) =>
                            r.plan.id !== result.winner.plan.id &&
                            r.plan.id !== result.runnerUp?.plan.id,
                        )
                        .slice(0, 3),
                    ]}
                  />

                  <ContactForm
                    planId={result.winner.plan.id}
                    planName={`${result.winner.plan.operator} ${result.winner.plan.name}`}
                  />
                </>
              ) : valid && debouncedValid && plans.length > 0 && debouncedProfile.roaming ? (
                <div className="rounded-xl border border-border bg-card p-6 space-y-3">
                  <p>
                    {ar
                      ? "لا توجد باقة متاحة تتضمن التجوال. يمكنك إلغاء شرط التجوال أو مراجعة المشغّل بشأن باقة تجوال إضافية."
                      : "No available plan includes roaming. Remove this requirement or ask the operator about a separate roaming pass."}
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => setProfile((p) => ({ ...p, roaming: false }))}
                  >
                    {ar ? "عرض الباقات بدون تجوال" : "Show plans without roaming"}
                  </Button>
                </div>
              ) : null}
            </div>
          </section>
        </div>
      </main>

      <PlanDetailDrawer
        scored={result?.ranked.find((entry) => entry.plan.id === selected?.plan.id) ?? null}
        weights={result?.weights ?? ({} as never)}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />

      {/* Floating reset pill — appears only once the answers change */}
      {isDirty ? (
        <Button
          type="button"
          variant="outline"
          onClick={() => setProfile(DEFAULT_PROFILE)}
          aria-label={t("form.reset")}
          title={t("form.reset")}
          className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 gap-1.5 rounded-full border-border bg-card shadow-lg animate-in fade-in-0 slide-in-from-bottom-2 duration-200 lg:bottom-36 lg:left-4 lg:size-12 lg:translate-x-0 lg:px-0"
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          <span className="lg:sr-only">{t("form.reset")}</span>
        </Button>
      ) : null}
    </div>
  );
}
