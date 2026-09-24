import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { OperatorBadge } from "@/components/OperatorBadge";
import { qar, contractLabel } from "@/lib/format";
import { buildRunnerUpReasons } from "@/lib/rationale";
import type { ScoredPlan, UserProfile, Weights } from "@/lib/scoring";
import { Minus } from "lucide-react";

export function RunnerUpCard({
  scored,
  winner,
  profile,
  weights,
  onDetails,
}: {
  scored: ScoredPlan;
  winner: ScoredPlan;
  profile: UserProfile;
  weights: Weights;
  onDetails: () => void;
}) {
  const reasons = buildRunnerUpReasons(scored, winner, profile, weights);
  const p = scored.plan;

  return (
    <Card className="gap-4 rounded-xl border border-foreground/10 p-5 shadow-card">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Best from {p.operator}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <OperatorBadge operator={p.operator} />
          <h3 className="text-lg font-semibold text-card-foreground">{p.name}</h3>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {qar(scored.effectiveMonthly)}/mo effective · {contractLabel(p.contractMonths)} · score{" "}
          <span className="font-bold tabular-nums text-primary">{scored.score}</span>
        </p>
      </div>

      <ul className="space-y-2">
        {reasons.map((r) => (
          <li key={r} className="flex gap-2 text-sm text-muted-foreground">
            <Minus aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{r}</span>
          </li>
        ))}
      </ul>

      <Button variant="outline" size="sm" className="self-start" onClick={onDetails}>
        See full details
      </Button>
    </Card>
  );
}
