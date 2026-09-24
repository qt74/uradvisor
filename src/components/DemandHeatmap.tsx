import { useMemo } from "react";

export interface DemandEvent {
  event_type: string;
  plan_id: string;
  operator: string | null;
  budget_bucket: number | null;
  data_bucket: number | null;
  search_term: string | null;
}

const BUDGETS = [50, 100, 150, 200, 250, 300, 400];
const DATA = [5, 15, 30, 50, 100, 200];

const nearest = (value: number, scale: number[]) =>
  scale.reduce((best, n) => (Math.abs(n - value) < Math.abs(best - value) ? n : best), scale[0]!);

export function DemandHeatmap({ events }: { events: DemandEvent[] }) {
  const grid = useMemo(() => {
    const counts = new Map<string, number>();
    let max = 0;
    for (const e of events) {
      if (e.budget_bucket === null || e.data_bucket === null) continue;
      const key = `${nearest(e.budget_bucket, BUDGETS)}|${nearest(e.data_bucket, DATA)}`;
      const next = (counts.get(key) ?? 0) + 1;
      counts.set(key, next);
      max = Math.max(max, next);
    }
    return { counts, max };
  }, [events]);

  if (grid.max === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
        No demand recorded yet. The grid fills as visitors get recommendations.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-separate border-spacing-1 text-xs">
        <thead>
          <tr>
            <th className="text-left font-semibold text-muted-foreground">Budget \ Data</th>
            {DATA.map((d) => (
              <th key={d} className="font-semibold text-muted-foreground">
                {d} GB
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {BUDGETS.map((b) => (
            <tr key={b}>
              <th className="text-left font-semibold text-muted-foreground">QAR {b}</th>
              {DATA.map((d) => {
                const n = grid.counts.get(`${b}|${d}`) ?? 0;
                const intensity = n / grid.max;
                return (
                  <td key={d} className="p-0">
                    <div
                      title={`${n} visitor${n === 1 ? "" : "s"} at QAR ${b} / ${d} GB`}
                      className="flex h-10 items-center justify-center rounded-md border border-border font-semibold"
                      style={{
                        backgroundColor: `color-mix(in oklab, var(--color-primary) ${Math.round(intensity * 85)}%, transparent)`,
                      }}
                    >
                      {n || ""}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PlanPopularity({ events }: { events: DemandEvent[] }) {
  const ranked = useMemo(() => {
    const counts = new Map<string, { label: string; clicks: number; recs: number }>();
    for (const e of events) {
      const entry = counts.get(e.plan_id) ?? {
        label: `${e.operator ?? ""} ${e.plan_id}`.trim(),
        clicks: 0,
        recs: 0,
      };
      if (e.event_type === "recommended") entry.recs += 1;
      else entry.clicks += 1;
      counts.set(e.plan_id, entry);
    }
    return Array.from(counts.values())
      .sort((a, b) => b.clicks + b.recs - (a.clicks + a.recs))
      .slice(0, 10);
  }, [events]);

  const max = Math.max(1, ...ranked.map((r) => r.clicks + r.recs));

  if (ranked.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
        No plan interactions recorded yet.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {ranked.map((r) => (
        <li key={r.label} className="flex items-center gap-3 text-sm">
          <span className="w-52 shrink-0 truncate text-foreground">{r.label}</span>
          <span className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
            <span
              className="block h-full rounded-full bg-primary"
              style={{ width: `${((r.clicks + r.recs) / max) * 100}%` }}
            />
          </span>
          <span className="w-28 shrink-0 text-right text-xs text-muted-foreground">
            {r.clicks} clicks · {r.recs} rec
          </span>
        </li>
      ))}
    </ul>
  );
}
