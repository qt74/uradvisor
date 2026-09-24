import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OperatorBadge } from "@/components/OperatorBadge";
import { qar, dataLabel, minutesLabel, smsLabel, contractLabel, roamingLabel } from "@/lib/format";
import { planUrl } from "@/lib/links";
import type { ScoredPlan } from "@/lib/scoring";
import { cn } from "@/lib/utils";
import { ExternalLink, Plus, Trophy, X } from "lucide-react";

type Row = {
  label: string;
  /** Higher is better, lower is better, or not comparable. */
  better: "high" | "low" | "none";
  value: (s: ScoredPlan) => string;
  /** Numeric value used to decide the winner of the row. */
  num?: (s: ScoredPlan) => number;
};

const UNLIM = Number.POSITIVE_INFINITY;

const ROWS: Row[] = [
  {
    label: "Match score",
    better: "high",
    value: (s) => `${s.score} / 100`,
    num: (s) => s.score,
  },
  {
    label: "Effective price",
    better: "low",
    value: (s) => `${qar(s.effectiveMonthly)}/mo`,
    num: (s) => s.effectiveMonthly,
  },
  {
    label: "List price",
    better: "low",
    value: (s) => `${qar(s.plan.priceMonthly)}/mo`,
    num: (s) => s.plan.priceMonthly,
  },
  {
    label: "Expected overage",
    better: "low",
    value: (s) => (s.overageMonthly > 0 ? `${qar(s.overageMonthly)}/mo` : "None"),
    num: (s) => s.overageMonthly,
  },
  {
    label: "Data",
    better: "high",
    value: (s) => dataLabel(s.effectiveDataGb),
    num: (s) => s.effectiveDataGb ?? UNLIM,
  },
  {
    label: "Minutes",
    better: "high",
    value: (s) => minutesLabel(s.plan.voiceMinutes),
    num: (s) => s.plan.voiceMinutes ?? UNLIM,
  },
  {
    label: "SMS",
    better: "high",
    value: (s) => smsLabel(s.plan.sms),
    num: (s) => s.plan.sms ?? UNLIM,
  },
  {
    label: "Roaming",
    better: "high",
    value: (s) => roamingLabel(s.plan),
    num: (s) => s.plan.roaming.includedDataGb * 10 + s.plan.roaming.includedMinutes / 10,
  },
  {
    label: "Commitment",
    better: "low",
    value: (s) => contractLabel(s.plan.contractMonths),
    num: (s) => s.plan.contractMonths,
  },
  {
    label: "Extra data",
    better: "low",
    value: (s) =>
      s.plan.overage.dataPerGb === 0
        ? "Keeps going, slower"
        : `${qar(s.plan.overage.dataPerGb)}/GB`,
    num: (s) => s.plan.overage.dataPerGb,
  },
  {
    label: "Network score",
    better: "high",
    value: (s) => `${s.plan.coverageScore}/100`,
    num: (s) => s.plan.coverageScore,
  },
  { label: "Promo", better: "none", value: (s) => s.plan.promo?.label ?? "—" },
  {
    label: "Plan type",
    better: "none",
    value: (s) => (s.plan.planType === "prepaid" ? "Prepaid" : "Postpaid"),
  },
];

function winnersOf(row: Row, picks: ScoredPlan[]): Set<string> {
  if (row.better === "none" || !row.num || picks.length < 2) return new Set();
  const vals = picks.map((p) => row.num!(p));
  const best = row.better === "high" ? Math.max(...vals) : Math.min(...vals);
  if (vals.every((v) => v === best)) return new Set();
  return new Set(picks.filter((p) => row.num!(p) === best).map((p) => p.plan.id));
}

export function PlanCompare({
  ranked,
  defaultIds,
  onDetails,
}: {
  ranked: ScoredPlan[];
  defaultIds: string[];
  onDetails: (s: ScoredPlan) => void;
}) {
  const [ids, setIds] = useState<string[]>(defaultIds.slice(0, 2));

  const key = defaultIds.join("|");
  useEffect(() => {
    setIds(defaultIds.slice(0, 2));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const picks = useMemo(
    () => ids.map((id) => ranked.find((r) => r.plan.id === id)).filter(Boolean) as ScoredPlan[],
    [ids, ranked],
  );

  const best = picks.length > 1 ? [...picks].sort((a, b) => b.score - a.score)[0]! : null;
  const runner = picks.length > 1 ? [...picks].sort((a, b) => b.score - a.score)[1]! : null;

  const setAt = (i: number, id: string) =>
    setIds((prev) => prev.map((v, idx) => (idx === i ? id : v)));

  const addSlot = () => {
    const next = ranked.find((r) => !ids.includes(r.plan.id));
    if (next) setIds((prev) => [...prev, next.plan.id]);
  };

  return (
    <section aria-labelledby="side-by-side-heading" className="scroll-mt-20" id="side-by-side">
      <h2 id="side-by-side-heading" className="text-lg font-semibold text-foreground">
        Compare plans side by side
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Pick up to three plans to see exactly where they differ and which one wins each line.
      </p>

      <Card className="mt-4 gap-5 rounded-sm p-4 shadow-card sm:p-6">
        {/* Selector block stays pinned while the comparison table scrolls beneath it */}
        <div className="sticky top-0 z-10 -mx-4 -mt-4 mb-1 rounded-t-sm bg-card/95 px-4 py-4 backdrop-blur-sm sm:-mx-6 sm:-mt-6 sm:px-6">
          <div className="grid gap-3 sm:grid-cols-3">
            {ids.map((id, i) => (
              <div key={i}>
                <Label htmlFor={`compare-${i}`} className="text-xs text-muted-foreground">
                  Plan {i + 1}
                </Label>
                <div className="mt-1.5 flex items-center gap-2">
                  <Select value={id} onValueChange={(v) => setAt(i, v)}>
                    <SelectTrigger id={`compare-${i}`} className="h-11 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ranked.map((r) => (
                        <SelectItem key={r.plan.id} value={r.plan.id}>
                          {r.plan.operator} {r.plan.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {ids.length > 2 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove plan ${i + 1} from the comparison`}
                      onClick={() => setIds((prev) => prev.filter((_, idx) => idx !== i))}
                    >
                      <X aria-hidden="true" className="size-4" />
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
            {ids.length < 3 ? (
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={addSlot}
                  className="h-11 w-full gap-1.5"
                >
                  <Plus aria-hidden="true" className="size-4" />
                  Add a third plan
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        {best && runner ? (
          <p
            aria-live="polite"
            className="flex items-start gap-2 rounded-sm border border-primary/30 bg-primary/8 p-3 text-sm text-foreground"
          >
            <Trophy aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong className="font-semibold">
                {best.plan.operator} {best.plan.name}
              </strong>{" "}
              is the better fit for your answers — {best.score} out of 100 against {runner.score}{" "}
              for {runner.plan.name}, at {qar(best.effectiveMonthly)}/mo effective versus{" "}
              {qar(runner.effectiveMonthly)}/mo.
            </span>
          </p>
        ) : null}

        <div className="overflow-hidden rounded-sm border border-border">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Selected plans compared line by line</caption>
            <thead className="bg-secondary/60">
              <tr>
                <th
                  scope="col"
                  className="px-3 py-3 text-xs font-semibold text-secondary-foreground"
                >
                  Feature
                </th>
                {picks.map((p) => (
                  <th key={p.plan.id} scope="col" className="px-3 py-3 align-top">
                    <OperatorBadge operator={p.plan.operator} />
                    <p className="mt-1 font-semibold text-secondary-foreground">{p.plan.name}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => {
                const winners = winnersOf(row, picks);
                return (
                  <tr key={row.label} className="border-t border-border">
                    <th
                      scope="row"
                      className="px-3 py-2.5 text-xs font-medium text-muted-foreground"
                    >
                      {row.label}
                    </th>
                    {picks.map((p) => {
                      const isBest = winners.has(p.plan.id);
                      return (
                        <td
                          key={p.plan.id}
                          className={cn(
                            "px-3 py-2.5 align-top text-card-foreground",
                            isBest && "bg-success/10 font-semibold",
                          )}
                        >
                          {row.value(p)}
                          {isBest ? (
                            <span className="ml-1.5 rounded-full bg-success/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-success">
                              Better
                            </span>
                          ) : null}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
              <tr className="border-t border-border">
                <th scope="row" className="px-3 py-3 text-xs font-medium text-muted-foreground">
                  More
                </th>
                {picks.map((p) => (
                  <td key={p.plan.id} className="px-3 py-3 align-top">
                    <div className="flex flex-col items-start gap-1.5">
                      <button
                        type="button"
                        onClick={() => onDetails(p)}
                        className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Why this score
                      </button>
                      <a
                        href={planUrl(p.plan)}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        On {p.plan.operator === "Ooredoo" ? "ooredoo.qa" : "vodafone.qa"}
                        <ExternalLink aria-hidden="true" className="size-3.5" />
                      </a>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </section>
  );
}
