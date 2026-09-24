import type { Plan } from "@/data/plans";
import { promoSchedule } from "@/lib/promo";
import { qar } from "@/lib/format";
import { Sparkles, CalendarClock } from "lucide-react";

/** Shows how long a promo runs and what happens when it drops out. */
export function PromoTimeline({ plan, compact = false }: { plan: Plan; compact?: boolean }) {
  const s = promoSchedule(plan);
  if (!s) return null;

  const pct = Math.min(100, Math.round((s.months / s.horizon) * 100));

  return (
    <div className="rounded-sm border border-success/30 bg-success/8 p-4">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-success">
        <Sparkles aria-hidden="true" className="size-4" />
        {s.label}
      </p>

      <div className="mt-3">
        <div
          className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted"
          role="img"
          aria-label={`Promo covers ${s.months} of ${s.horizon} months`}
        >
          <div className="h-full bg-success" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] font-medium text-muted-foreground">
          <span>{s.windowLabel}</span>
          <span>{s.months >= s.horizon ? `${s.horizon} months` : `to month ${s.horizon}`}</span>
        </div>
      </div>

      <p className="mt-2 flex items-start gap-1.5 text-xs text-foreground">
        <CalendarClock aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
        <span>
          {s.kind === "price" ? (
            <>
              {qar(s.promoMonthly)}/mo for {s.months} month{s.months === 1 ? "" : "s"}, then{" "}
              {qar(s.fullMonthly)}/mo. {s.dropOutLabel}.
            </>
          ) : (
            <>
              Adds {s.bonusDataGb} GB a month. {s.dropOutLabel}.
            </>
          )}
        </span>
      </p>

      {!compact && s.kind === "price" ? (
        <p className="mt-1.5 text-xs text-muted-foreground">
          Saves {qar(s.totalSaving)} in total; averaged out that is {qar(s.averageMonthly)}/mo over{" "}
          {s.horizon} months, which is the price we score.
        </p>
      ) : null}
    </div>
  );
}
