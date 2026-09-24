import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PricePoint } from "@/lib/admin.functions";

const SERIES_COLORS = ["#b8863b", "#1c1917", "#7c6a58", "#8c5a2b", "#4b5563"];

export function PriceHistoryChart({ points }: { points: PricePoint[] }) {
  const planIds = useMemo(() => Array.from(new Set(points.map((p) => p.planId))).sort(), [points]);
  const [selected, setSelected] = useState<string[]>(planIds.slice(0, 4));

  const nameFor = (id: string) => {
    const p = points.find((x) => x.planId === id);
    return p ? `${p.operator} ${p.planName}` : id;
  };

  const data = useMemo(() => {
    const byDay = new Map<string, Record<string, number | string>>();
    for (const p of points) {
      if (!selected.includes(p.planId)) continue;
      const row = byDay.get(p.capturedOn) ?? { day: p.capturedOn };
      row[p.planId] = p.price;
      byDay.set(p.capturedOn, row);
    }
    return Array.from(byDay.values()).sort((a, b) =>
      String(a["day"]).localeCompare(String(b["day"])),
    );
  }, [points, selected]);

  if (points.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
        No snapshots yet. Run the price check once and the chart starts filling in.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {planIds.map((id) => {
          const on = selected.includes(id);
          return (
            <button
              key={id}
              type="button"
              onClick={() =>
                setSelected((prev) => (on ? prev.filter((x) => x !== id) : [...prev, id]))
              }
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                on
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {nameFor(id)}
            </button>
          );
        })}
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} width={48} unit=" QAR" />
            <Tooltip />
            {selected.map((id, i) => (
              <Line
                key={id}
                type="monotone"
                dataKey={id}
                name={nameFor(id)}
                stroke={SERIES_COLORS[i % SERIES_COLORS.length]}
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
