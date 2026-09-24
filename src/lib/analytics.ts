import { supabase } from "@/integrations/supabase/client";

export type PlanEventType = "view_plan" | "open_link" | "compare" | "recommended" | "runner_up";

export interface PlanEventInput {
  eventType: PlanEventType;
  planId: string;
  operator?: string;
  budget?: number;
  dataGb?: number;
  searchTerm?: string;
}

/** Events already recorded this page session — keeps repeat renders out of the data. */
const seen = new Set<string>();

const bucket = (value: number | undefined, step: number, max: number) =>
  value === undefined || !Number.isFinite(value)
    ? null
    : Math.min(max, Math.max(0, Math.round(value / step) * step));

/** Fire-and-forget anonymous event. Never blocks the UI, never records personal data. */
export function trackPlanEvent(input: PlanEventInput): void {
  if (typeof window === "undefined" || import.meta.env["VITE_ENABLE_ANALYTICS"] !== "true") return;
  const key = `${input.eventType}:${input.planId}:${bucket(input.budget, 25, 2000)}:${bucket(input.dataGb, 5, 1000)}`;
  if (seen.has(key)) return;
  seen.add(key);

  void supabase
    .from("plan_events")
    .insert({
      event_type: input.eventType,
      plan_id: input.planId.slice(0, 80),
      operator: input.operator?.slice(0, 40) ?? null,
      budget_bucket: bucket(input.budget, 25, 2000),
      data_bucket: bucket(input.dataGb, 5, 1000),
      search_term: input.searchTerm?.slice(0, 120) ?? null,
    })
    .then(undefined, () => undefined);
}
