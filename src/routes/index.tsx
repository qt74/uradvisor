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
import { qar } from "@/lib/format";
import { BadgeCheck, HelpCircle, LineChart, Map, RotateCcw, Signal, Table2 } from "lucide-react";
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

const railLink =
  "flex size-11 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

function Index() {
  const { plans, local } = useCatalog();
  const { t } = useI18n();
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [selected, setSelected] = useState<ScoredPlan | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const errors = validate(profile);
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

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="flex min-h-screen flex-col bg-background lg:flex-row">
      {/* Dark navigation rail */}
      <nav
        aria-label="Sections"
        className="flex flex-row items-center gap-3 bg-foreground px-4 py-3 lg:sticky lg:top-0 lg:h-screen lg:w-20 lg:shrink-0 lg:flex-col lg:items-center lg:gap-8 lg:py-8"
      >
        <span className="flex size-10 items-center justify-center rounded-sm bg-background">
          <span aria-hidden="true" className="block size-4 rotate-45 border-2 border-primary" />
        </span>
        <span className="hidden font-display text-sm font-bold text-background lg:block lg:[writing-mode:vertical-rl]">
          {t("app.name")}
        </span>
        <div className="ml-auto flex flex-row gap-2 lg:ml-0 lg:mt-2 lg:flex-col lg:gap-4">
          <span aria-current="page" className={`${railLink} bg-background/10 text-background`}>
            <Signal aria-hidden="true" className="size-5" />
            <span className="sr-only">{t("nav.advisor")}</span>
          </span>
          <Link
            to="/pricing"
            aria-label={t("nav.pricing")}
            className={`${railLink} text-background/50 hover:text-background`}
          >
            <Table2 aria-hidden="true" className="size-5" />
          </Link>
          <Link
            to="/coverage"
            aria-label={t("nav.coverage")}
            className={`${railLink} text-background/50 hover:text-background`}
          >
            <Map aria-hidden="true" className="size-5" />
          </Link>
          <Link
            to="/faq"
            aria-label={t("nav.faq")}
            className={`${railLink} text-background/50 hover:text-background`}
          >
            <HelpCircle aria-hidden="true" className="size-5" />
          </Link>
          <Link
            to="/admin"
            aria-label="Owner dashboard"
            className={`${railLink} text-background/50 hover:text-background`}
          >
            <LineChart aria-hidden="true" className="size-5" />
          </Link>
        </div>
      </nav>

      {/* Main dashboard */}
      <main className="min-w-0 flex-1 px-5 py-7 pb-24 sm:px-8 lg:px-10 lg:py-9 lg:pb-24">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">{t("home.title")}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t("home.subtitle")}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-success/40 bg-success/12 px-3 py-1.5 text-xs font-semibold text-success">
            <BadgeCheck aria-hidden="true" className="size-3.5" />
            {t("home.realPrices")} · {DATASET_UPDATED}
          </span>
        </header>

        <div className="mb-5 flex flex-wrap items-center gap-3 text-sm">
          <Link to="/manage" className="font-semibold text-primary underline underline-offset-4">
            Manage plans
          </Link>
          {local && (
            <span className="text-muted-foreground">Using your browser’s custom catalog</span>
          )}
        </div>
        {plans.length === 0 && (
          <p role="status" className="mb-6 rounded-xl border border-border bg-card p-5">
            No active plans. Activate a plan in{" "}
            <Link to="/manage" className="underline">
              Manage plans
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
            aria-label="Your usage"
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
                {qar(profile.budget)}/mo · {profile.dataGb} GB
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="rounded bg-background/10 p-2">
                  <p className="text-[9px] uppercase opacity-60">Data</p>
                  <p className="text-xs font-bold">{profile.dataGb} GB</p>
                </div>
                <div className="rounded bg-background/10 p-2">
                  <p className="text-[9px] uppercase opacity-60">Min</p>
                  <p className="text-xs font-bold">{profile.minutes}</p>
                </div>
                <div className="rounded bg-background/10 p-2">
                  <p className="text-[9px] uppercase opacity-60">SMS</p>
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
                    {profile.priority}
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
                {t("home.dataset")} {DATASET_VERSION}, {t("home.checked")} {DATASET_UPDATED} ·{" "}
                {t("home.datasetLine")} ·{" "}
                <Link to="/pricing" className="underline underline-offset-2">
                  {t("home.seeEvery")}
                </Link>
                . {t("home.confirm")}
              </p>
            </div>
          </section>

          {/* Results column */}
          <section aria-label="Recommendation" className="col-span-12 xl:col-span-8">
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
                    Top recommendation: {result.winner.plan.operator} {result.winner.plan.name} at{" "}
                    {result.winner.effectiveMonthly} Qatari riyals per month, match score{" "}
                    {result.winner.score}.
                  </p>

                  <div className="relative">
                    <span className="absolute -top-3 right-6 z-10 rounded-sm bg-primary px-3 py-1 font-display text-[10px] font-bold uppercase tracking-widest text-primary-foreground shadow-card">
                      {profile.priority === "cost"
                        ? "Cheapest fit"
                        : profile.priority === "performance"
                          ? "Best performance"
                          : "Best coverage"}
                    </span>
                    <RecommendationCard
                      scored={result.winner}
                      profile={debouncedProfile}
                      weights={result.weights}
                      onDetails={() => openDetails(result.winner)}
                      onCompare={() => scrollTo("side-by-side")}
                    />
                  </div>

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
                          {qar(result.winner.effectiveMonthly)}/mo {t("home.effective")}
                        </p>
                      </div>
                      <ScoreRing score={result.winner.score} />
                    </div>
                  </div>

                  <PlanCompare
                    ranked={result.ranked}
                    defaultIds={[
                      result.winner.plan.id,
                      ...(result.runnerUp ? [result.runnerUp.plan.id] : []),
                    ]}
                    onDetails={openDetails}
                  />

                  <CoverageMap
                    plans={result.ranked.map((r) => ({ plan: r.plan, score: r.score }))}
                    winnerId={result.winner.plan.id}
                  />

                  <ComparisonTable
                    ranked={result.ranked}
                    winnerId={result.winner.plan.id}
                    onSelect={openDetails}
                  />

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
