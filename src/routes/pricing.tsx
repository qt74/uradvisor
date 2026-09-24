import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  DATASET_VERSION,
  DATASET_UPDATED,
  DATA_SOURCES,
  OPERATOR_PROFILES,
  type Operator,
  type Plan,
} from "@/data/plans";
import { useCatalog } from "@/lib/catalog-context";
import { OperatorBadge } from "@/components/OperatorBadge";
import { PromoTimeline } from "@/components/PromoTimeline";
import { Card } from "@/components/ui/card";
import { qar, dataLabel, minutesLabel, smsLabel, contractLabel, roamingLabel } from "@/lib/format";
import { OPERATOR_SITES, planUrl } from "@/lib/links";
import { cn } from "@/lib/utils";
import { ArrowLeft, ExternalLink, Signal } from "lucide-react";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Every Ooredoo & Vodafone plan and price — Plan Advisor" },
      {
        name: "description",
        content:
          "The full price list of Ooredoo and Vodafone mobile plans in Qatar: monthly price, data, minutes, SMS, roaming and out-of-bundle rates, with a link to each operator page.",
      },
      { property: "og:title", content: "Every Ooredoo & Vodafone plan and price" },
      {
        property: "og:description",
        content:
          "Monthly price, data, minutes, SMS and roaming for every Ooredoo and Vodafone plan in Qatar, sourced from their published tariffs.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Pricing,
});

type Filter = "all" | Operator;
type TypeFilter = "all" | "postpaid" | "prepaid";

function PlanRow({ plan }: { plan: Plan }) {
  return (
    <Card className="gap-3 rounded-sm p-4 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <OperatorBadge operator={plan.operator} />
          <h3 className="mt-2 text-lg font-semibold text-card-foreground">{plan.name}</h3>
          <p className="text-xs text-muted-foreground">
            <span className="capitalize">{plan.planType}</span> ·{" "}
            {contractLabel(plan.contractMonths)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold tabular-nums text-card-foreground">
            {qar(plan.priceMonthly)}
          </p>
          <p className="text-xs text-muted-foreground">
            {plan.planType === "prepaid" ? "per recharge" : "per month"}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted-foreground">Data</dt>
          <dd className="font-medium text-card-foreground">{dataLabel(plan.dataGb)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Minutes</dt>
          <dd className="font-medium text-card-foreground">{minutesLabel(plan.voiceMinutes)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">SMS</dt>
          <dd className="font-medium text-card-foreground">{smsLabel(plan.sms)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Roaming</dt>
          <dd className="font-medium text-card-foreground">{roamingLabel(plan)}</dd>
        </div>
      </dl>

      <p className="text-xs text-muted-foreground">
        Out of bundle:{" "}
        {plan.overage.dataPerGb === 0
          ? "data keeps going at reduced speed"
          : `${qar(plan.overage.dataPerGb)} per extra GB`}
        , {qar(plan.overage.voicePerMinute)}/min, {qar(plan.overage.smsEach)}/SMS.
      </p>

      {plan.promo ? <PromoTimeline plan={plan} compact /> : null}

      <div className="flex flex-wrap gap-1.5">
        {plan.perks.map((perk) => (
          <span
            key={perk}
            className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-secondary-foreground"
          >
            {perk}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <p className="text-[11px] text-muted-foreground">Source: {plan.source}</p>
        <div className="flex flex-wrap gap-3">
          <a
            href={planUrl(plan)}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            View on {OPERATOR_SITES[plan.operator].label}
            <ExternalLink aria-hidden="true" className="size-3.5" />
          </a>
          <a
            href={plan.sourceUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Official tariff
            <ExternalLink aria-hidden="true" className="size-3.5" />
          </a>
        </div>
      </div>
    </Card>
  );
}

function Pricing() {
  const { plans } = useCatalog();
  const [operator, setOperator] = useState<Filter>("all");
  const [type, setType] = useState<TypeFilter>("all");

  const shown = useMemo(
    () =>
      plans
        .filter((p) => (operator === "all" ? true : p.operator === operator))
        .filter((p) => (type === "all" ? true : p.planType === type))
        .sort((a, b) => a.priceMonthly - b.priceMonthly),
    [operator, type, plans],
  );

  const chip = (active: boolean) =>
    cn(
      "min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      active
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-card text-card-foreground hover:bg-accent hover:text-accent-foreground",
    );

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/60 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Signal aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="text-base font-bold leading-tight text-foreground">Plan Advisor</p>
              <p className="text-xs text-muted-foreground">Every plan, every price</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              Back to the advisor
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <section className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Ooredoo and Vodafone price list
          </h1>
          <p className="mt-3 text-base text-muted-foreground">
            The same numbers the advisor scores with, taken from each operator's published tariff
            and plan pages. Prices are in QAR and exclude device instalments.
          </p>
        </section>

        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.values(OPERATOR_PROFILES) as (typeof OPERATOR_PROFILES)[Operator][]).map(
            (op) => (
              <Card key={op.operator} className="gap-2 rounded-sm p-4 shadow-card">
                <OperatorBadge operator={op.operator} />
                <p className="text-sm text-muted-foreground">{op.coverageBasis}</p>
                <a
                  href={OPERATOR_SITES[op.operator].home}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {OPERATOR_SITES[op.operator].label}
                  <ExternalLink aria-hidden="true" className="size-3.5" />
                </a>
              </Card>
            ),
          )}
        </div>

        <div className="flex flex-wrap gap-4">
          <fieldset>
            <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Operator
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["all", "Ooredoo", "Vodafone"] as Filter[]).map((o) => (
                <button
                  key={o}
                  type="button"
                  aria-pressed={operator === o}
                  onClick={() => setOperator(o)}
                  className={chip(operator === o)}
                >
                  {o === "all" ? "Both" : o}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Plan type
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["all", "postpaid", "prepaid"] as TypeFilter[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={type === t}
                  onClick={() => setType(t)}
                  className={chip(type === t)}
                >
                  {t === "all" ? "All" : t === "postpaid" ? "Postpaid" : "Prepaid"}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <p aria-live="polite" className="text-sm text-muted-foreground">
          Showing {shown.length} plan{shown.length === 1 ? "" : "s"}, cheapest first.
        </p>

        <ul className="space-y-3">
          {shown.map((p) => (
            <li key={p.id}>
              <PlanRow plan={p} />
            </li>
          ))}
        </ul>

        <section aria-labelledby="sources-heading" className="pt-2">
          <h2 id="sources-heading" className="text-lg font-semibold text-foreground">
            Where these numbers come from
          </h2>
          <ul className="mt-2 space-y-1.5 text-sm">
            {DATA_SOURCES.map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-start gap-1 text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {s.label}
                  <ExternalLink aria-hidden="true" className="mt-1 size-3.5 shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-border bg-card/60">
        <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-6 text-xs text-muted-foreground sm:px-6">
          <p className="font-medium text-foreground">
            Your answers stay in your browser. Nothing is stored or sent.
          </p>
          <p>
            Dataset {DATASET_VERSION}, checked {DATASET_UPDATED}. Operators change prices and
            promotions often — confirm on ooredoo.qa or vodafone.qa before buying.
          </p>
        </div>
      </footer>
    </div>
  );
}
