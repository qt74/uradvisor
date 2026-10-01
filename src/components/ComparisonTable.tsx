import { useLocalized, promoText } from "@/lib/localized";
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { OperatorBadge } from "@/components/OperatorBadge";
import type { ScoredPlan } from "@/lib/scoring";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, TriangleAlert } from "lucide-react";

type SortKey = "score" | "operator" | "name" | "effective" | "data" | "overage";

const COLUMNS: { key: SortKey | null; label: string; numeric?: boolean }[] = [
  { key: "score", label: "Score", numeric: true },
  { key: "operator", label: "Operator" },
  { key: "name", label: "Plan" },
  { key: "effective", label: "Effective QAR/mo", numeric: true },
  { key: "data", label: "Data", numeric: true },
  { key: null, label: "Minutes" },
  { key: null, label: "SMS" },
  { key: null, label: "Roaming" },
  { key: null, label: "Contract" },
  { key: "overage", label: "Overage QAR/GB", numeric: true },
  { key: null, label: "Promo" },
];

function valueFor(s: ScoredPlan, key: SortKey): number | string {
  switch (key) {
    case "score":
      return s.score;
    case "operator":
      return s.plan.operator;
    case "name":
      return s.plan.name;
    case "effective":
      return s.effectiveMonthly;
    case "data":
      return s.effectiveDataGb ?? Number.POSITIVE_INFINITY;
    case "overage":
      return s.plan.overage.dataPerGb;
  }
}

function OverBudgetChip() {
  const { tr } = useLocalized();
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-warning/20 px-2 py-0.5 text-[11px] font-semibold text-warning-foreground">
      <TriangleAlert aria-hidden="true" className="size-3" />
      {tr("Over budget")}
    </span>
  );
}

export function ComparisonTable({
  ranked,
  winnerId,
  onSelect,
}: {
  ranked: ScoredPlan[];
  winnerId: string;
  onSelect: (s: ScoredPlan) => void;
}) {
  const { ar, lang, tr, qar, dataLabel, minutesLabel, smsLabel, contractLabel, roamingLabel } =
    useLocalized();
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [dir, setDir] = useState<"asc" | "desc">("desc");

  const rows = useMemo(() => {
    const copy = [...ranked];
    copy.sort((a, b) => {
      const av = valueFor(a, sortKey);
      const bv = valueFor(b, sortKey);
      const cmp =
        typeof av === "string" || typeof bv === "string"
          ? String(av).localeCompare(String(bv))
          : av - bv;
      return dir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [ranked, sortKey, dir]);

  const toggle = (key: SortKey) => {
    if (key === sortKey) setDir(dir === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setDir(key === "operator" || key === "name" ? "asc" : "desc");
    }
  };

  return (
    <section aria-labelledby="compare-heading" className="scroll-mt-20" id="compare">
      <h2 id="compare-heading" className="text-lg font-semibold text-foreground">
        {tr("All plans compared")}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {tr("Sorted by how well each plan matches your answers.")}
      </p>

      {/* Desktop table */}
      <div className="mt-4 hidden overflow-hidden rounded-sm border border-border bg-card shadow-card md:block">
        <table className="w-full text-start text-sm">
          <caption className="sr-only">
            Every Ooredoo and Vodafone plan with score, price and allowances
          </caption>
          <thead className="bg-secondary/60">
            <tr>
              {COLUMNS.map((col) => (
                <th
                  key={tr(col.label)}
                  scope="col"
                  aria-sort={
                    col.key && col.key === sortKey
                      ? dir === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                  className="px-3 py-2.5 text-xs font-semibold text-secondary-foreground"
                >
                  {col.key ? (
                    <button
                      type="button"
                      onClick={() => toggle(col.key as SortKey)}
                      className="inline-flex items-center gap-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {tr(col.label)}
                      {col.key === sortKey ? (
                        dir === "asc" ? (
                          <ArrowUp aria-hidden="true" className="size-3" />
                        ) : (
                          <ArrowDown aria-hidden="true" className="size-3" />
                        )
                      ) : null}
                    </button>
                  ) : (
                    tr(col.label)
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr
                key={s.plan.id}
                className={cn(
                  "border-t border-border align-top",
                  s.plan.id === winnerId && "bg-primary/8",
                )}
              >
                <td className="px-3 py-3 font-semibold tabular-nums">
                  {s.score}
                  {s.plan.id === winnerId ? (
                    <span className="ms-2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                      {tr("Best match")}
                    </span>
                  ) : null}
                </td>
                <td className="px-3 py-3">
                  <OperatorBadge operator={s.plan.operator} />
                </td>
                <td className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => onSelect(s)}
                    className="font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {s.plan.name}
                  </button>
                </td>
                <td className="px-3 py-3 tabular-nums">
                  {qar(s.effectiveMonthly)}
                  {s.overBudget ? (
                    <div className="mt-1">
                      <OverBudgetChip />
                    </div>
                  ) : null}
                </td>
                <td className="px-3 py-3">{dataLabel(s.effectiveDataGb)}</td>
                <td className="px-3 py-3">{minutesLabel(s.plan.voiceMinutes)}</td>
                <td className="px-3 py-3">{smsLabel(s.plan.sms)}</td>
                <td className="px-3 py-3">{roamingLabel(s.plan)}</td>
                <td className="px-3 py-3">{contractLabel(s.plan.contractMonths)}</td>
                <td className="px-3 py-3 tabular-nums">
                  {s.plan.overage.dataPerGb === 0 ? "None" : qar(s.plan.overage.dataPerGb)}
                </td>
                <td className="px-3 py-3">{promoText(s.plan, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="mt-4 space-y-3 md:hidden">
        {rows.map((s) => (
          <li key={s.plan.id}>
            <Card
              className={cn(
                "gap-3 rounded-sm p-4 shadow-card",
                s.plan.id === winnerId && "border-primary/50",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <OperatorBadge operator={s.plan.operator} />
                  <h3 className="mt-2 font-semibold text-card-foreground">{s.plan.name}</h3>
                </div>
                <div className="text-end">
                  <p className="text-lg font-bold tabular-nums text-card-foreground">{s.score}</p>
                  <p className="text-[11px] uppercase text-muted-foreground">{tr("match")}</p>
                </div>
              </div>

              <p className="text-sm font-medium text-card-foreground">
                {qar(s.effectiveMonthly)}
                {ar ? "/شهر فعلياً" : "/mo effective"}
              </p>
              <div className="flex flex-wrap gap-2">
                {s.plan.id === winnerId ? (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                    {tr("Best match")}
                  </span>
                ) : null}
                {s.overBudget ? <OverBudgetChip /> : null}
                {s.plan.promo ? (
                  <span className="rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">
                    {promoText(s.plan, lang)}
                  </span>
                ) : null}
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                <dt className="text-muted-foreground">{tr("Data")}</dt>
                <dd className="text-end">{dataLabel(s.effectiveDataGb)}</dd>
                <dt className="text-muted-foreground">{tr("Minutes")}</dt>
                <dd className="text-end">{minutesLabel(s.plan.voiceMinutes)}</dd>
                <dt className="text-muted-foreground">{tr("SMS")}</dt>
                <dd className="text-end">{smsLabel(s.plan.sms)}</dd>
                <dt className="text-muted-foreground">{tr("Roaming")}</dt>
                <dd className="text-end">{roamingLabel(s.plan)}</dd>
                <dt className="text-muted-foreground">{tr("Contract")}</dt>
                <dd className="text-end">{contractLabel(s.plan.contractMonths)}</dd>
                <dt className="text-muted-foreground">{tr("Overage / GB")}</dt>
                <dd className="text-end">
                  {s.plan.overage.dataPerGb === 0 ? "None" : qar(s.plan.overage.dataPerGb)}
                </dd>
              </dl>

              <button
                type="button"
                onClick={() => onSelect(s)}
                className="self-start text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {tr("See full details")}
              </button>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
