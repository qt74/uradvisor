import { useState } from "react";
import { Card } from "@/components/ui/card";
import { OperatorBadge } from "@/components/OperatorBadge";
import { OPERATOR_PROFILES, ROAMING_ZONES, type Plan, type ZoneId } from "@/data/plans";
import { cn } from "@/lib/utils";
import { Check, Star, X } from "lucide-react";

interface MapPlan {
  plan: Plan;
  score?: number;
  isWinner?: boolean;
}

/** Schematic node positions — a diagram of reach, not a geographic map. */
const NODES: Record<ZoneId, { x: number; y: number }> = {
  qatar: { x: 50, y: 50 },
  gcc: { x: 50, y: 18 },
  europe: { x: 16, y: 30 },
  asia: { x: 85, y: 38 },
  americas: { x: 15, y: 72 },
  africa: { x: 82, y: 78 },
};

export function CoverageMap({ plans, winnerId }: { plans: MapPlan[]; winnerId?: string }) {
  const [activeZone, setActiveZone] = useState<ZoneId>("qatar");
  const zone = ROAMING_ZONES.find((z) => z.id === activeZone)!;

  const covers = (p: Plan, id: ZoneId) => (id === "qatar" ? true : p.roaming.zoneIds.includes(id));

  const withZone = plans.filter((m) => covers(m.plan, activeZone));
  const withoutZone = plans.filter((m) => !covers(m.plan, activeZone));

  return (
    <section aria-labelledby="coverage-heading" className="scroll-mt-20" id="coverage">
      <h2 id="coverage-heading" className="text-lg font-semibold text-foreground">
        Coverage & roaming map
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Pick a region to see which plans keep working there, and how each network scores at home.
      </p>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <Card className="gap-4 rounded-sm p-4 shadow-card sm:p-5">
          <svg
            viewBox="0 0 100 100"
            role="group"
            aria-label="Schematic roaming regions"
            className="w-full"
          >
            {ROAMING_ZONES.filter((z) => z.id !== "qatar").map((z) => {
              const n = NODES[z.id];
              const home = NODES.qatar;
              const reachable = withZone.length > 0;
              return (
                <line
                  key={`l-${z.id}`}
                  x1={home.x}
                  y1={home.y}
                  x2={n.x}
                  y2={n.y}
                  className={cn(
                    "stroke-border",
                    activeZone === z.id && reachable && "stroke-primary",
                  )}
                  strokeWidth={activeZone === z.id ? 0.9 : 0.5}
                  strokeDasharray="2 2"
                />
              );
            })}
            {ROAMING_ZONES.map((z) => {
              const n = NODES[z.id];
              const active = activeZone === z.id;
              return (
                <g key={z.id}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={z.id === "qatar" ? 9 : 7.5}
                    className={cn(
                      "cursor-pointer transition-colors",
                      active ? "fill-primary" : "fill-secondary stroke-border",
                    )}
                    strokeWidth={0.6}
                  />
                  <text
                    x={n.x}
                    y={n.y + 0.9}
                    textAnchor="middle"
                    className={cn(
                      "pointer-events-none select-none text-[3.4px] font-semibold",
                      active ? "fill-primary-foreground" : "fill-foreground",
                    )}
                  >
                    {z.short}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="flex flex-wrap gap-2">
            {ROAMING_ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                aria-pressed={activeZone === z.id}
                onClick={() => setActiveZone(z.id)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  activeZone === z.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-card-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                {z.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {Object.values(OPERATOR_PROFILES).map((op) => (
              <div key={op.operator} className="rounded-sm border border-border p-3">
                <OperatorBadge operator={op.operator} />
                <p className="mt-2 text-2xl font-bold tabular-nums text-card-foreground">
                  {op.coverageScore}
                  <span className="text-sm font-medium text-muted-foreground">/100</span>
                </p>
                <div
                  className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted"
                  role="img"
                  aria-label={`${op.operator} network score ${op.coverageScore} out of 100`}
                >
                  <div className="h-full bg-primary" style={{ width: `${op.coverageScore}%` }} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{op.coverageBasis}</p>
                <ul className="mt-1.5 space-y-0.5 text-xs text-card-foreground">
                  {op.highlights.map((h) => (
                    <li key={h}>· {h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>

        <Card className="gap-3 rounded-sm p-4 shadow-card sm:p-5" aria-live="polite">
          <div>
            <h3 className="font-semibold text-card-foreground">{zone.label}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{zone.blurb}</p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Included here ({withZone.length})
            </p>
            <ul className="mt-2 space-y-1.5">
              {withZone.length === 0 ? (
                <li className="text-sm text-muted-foreground">
                  No plan in this list includes roaming here — you would add a travel pass.
                </li>
              ) : (
                withZone.map((m) => (
                  <li key={m.plan.id} className="flex items-start gap-2 text-sm">
                    <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
                    <span className="text-card-foreground">
                      {m.plan.operator} {m.plan.name}
                      {m.plan.id === winnerId ? (
                        <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                          <Star aria-hidden="true" className="size-3" />
                          Your match
                        </span>
                      ) : null}
                      {activeZone !== "qatar" && m.plan.roaming.includedDataGb > 0 ? (
                        <span className="text-muted-foreground">
                          {" "}
                          — {m.plan.roaming.includedDataGb} GB roaming data
                        </span>
                      ) : null}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>

          {withoutZone.length > 0 ? (
            <details className="rounded-sm border border-border p-3">
              <summary className="cursor-pointer text-sm font-medium text-card-foreground">
                Not included here ({withoutZone.length})
              </summary>
              <ul className="mt-2 space-y-1.5">
                {withoutZone.map((m) => (
                  <li key={m.plan.id} className="flex items-start gap-2 text-sm">
                    <X
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    />
                    <span className="text-muted-foreground">
                      {m.plan.operator} {m.plan.name}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
        </Card>
      </div>
    </section>
  );
}
