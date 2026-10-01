import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useCatalog } from "@/lib/catalog-context";
import { useLocalized } from "@/lib/localized";
import { PromoTimeline } from "@/components/PromoTimeline";
import { OperatorBadge } from "@/components/OperatorBadge";
import { planUrl } from "@/lib/links";
export const Route = createFileRoute("/pricing")({
  head: () => ({ meta: [{ title: "Plans and prices — URAdvisor" }] }),
  component: Pricing,
});
function Pricing() {
  const { plans } = useCatalog();
  const { ar, qar, dataLabel, minutesLabel, contractLabel } = useLocalized();
  const [operator, setOperator] = useState("all");
  const [type, setType] = useState("all");
  const filtered = plans.filter(
    (p) =>
      (operator === "all" || p.operator === operator) && (type === "all" || p.planType === type),
  );
  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 space-y-8">
      <header className="max-w-2xl space-y-4">
        <p className="eyebrow text-primary">{ar ? "الباقات والأسعار" : "THE FULL PICTURE"}</p>
        <h1 className="text-4xl font-bold">
          {ar ? "باقة لكل يوم في حياتك." : "A plan for your everyday."}
        </h1>
        <p className="text-muted-foreground leading-7">
          {ar
            ? "قارن الأسعار الأساسية والخصومات والمزايا. تحقق من شروط المشغّل وأهلية العرض قبل الاشتراك."
            : "Compare regular prices, promotions and allowances. Confirm operator terms and offer eligibility before subscribing."}
        </p>
      </header>
      <div className="flex flex-wrap gap-4">
        <label className="space-y-2 text-sm">
          <span className="block">{ar ? "المشغّل" : "Operator"}</span>
          <select
            className="rounded-xl border bg-card px-4 py-3"
            value={operator}
            onChange={(e) => setOperator(e.target.value)}
          >
            <option value="all">{ar ? "كل المشغّلين" : "All operators"}</option>
            <option>Ooredoo</option>
            <option>Vodafone</option>
          </select>
        </label>
        <label className="space-y-2 text-sm">
          <span className="block">{ar ? "نوع الباقة" : "Plan type"}</span>
          <select
            className="rounded-xl border bg-card px-4 py-3"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="all">{ar ? "كل الأنواع" : "All types"}</option>
            <option value="prepaid">{ar ? "مسبقة الدفع" : "Prepaid"}</option>
            <option value="postpaid">{ar ? "آجلة الدفع" : "Postpaid"}</option>
          </select>
        </label>
        <p role="status" className="self-end py-3 text-sm text-muted-foreground">
          {filtered.length} {ar ? "باقة" : "plans"}
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((p) => (
          <article key={p.id} className="rounded-2xl border bg-card p-6 space-y-5">
            <OperatorBadge operator={p.operator} />
            <h2 className="text-xl font-bold">
              <bdi>{p.name}</bdi>
            </h2>
            <p className="text-3xl font-bold">
              {qar(p.priceMonthly)}
              <span className="block mt-2 text-xs font-normal text-muted-foreground">
                {p.planType === "prepaid"
                  ? ar
                    ? "لكل إعادة شحن لمدة 28 يوماً"
                    : "per 28-day recharge"
                  : ar
                    ? "شهرياً"
                    : "per month"}
              </span>
            </p>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <dt>{ar ? "البيانات" : "Data"}</dt>
              <dd>{dataLabel(p.dataGb)}</dd>
              <dt>{ar ? "الدقائق" : "Minutes"}</dt>
              <dd>{minutesLabel(p.voiceMinutes)}</dd>
              <dt>{ar ? "الالتزام" : "Commitment"}</dt>
              <dd>{contractLabel(p.contractMonths)}</dd>
            </dl>
            {p.promo ? (
              <PromoTimeline plan={p} compact />
            ) : (
              <p className="text-sm text-muted-foreground">
                {ar ? "لا يوجد خصم مسجل في الكتالوج." : "No discount recorded in the catalog."}
              </p>
            )}
            <div className="flex flex-wrap gap-4 text-sm">
              <a
                href={planUrl(p)}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-primary underline"
              >
                {ar ? "اشترك لدى المشغّل" : "View at operator"}
              </a>
              <a
                href={p.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-muted-foreground underline"
              >
                {ar ? "المصدر الرسمي" : "Official source"}
              </a>
            </div>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <p>{ar ? "لا توجد باقات بهذه الخيارات." : "No plans match these filters."}</p>
      )}
    </main>
  );
}
