import { plans, DATASET_VERSION, type Plan } from "@/data/plans";
import { deliverEmail, emailShell, OWNER_EMAIL } from "./notify.server";

const JOB = "daily-price-check";
const LOCK_MINUTES = 10;

export interface PriceChange {
  planId: string;
  planName: string;
  operator: string;
  field: string;
  from: string;
  to: string;
}

export interface PriceCheckResult {
  ran: boolean;
  plansChecked: number;
  changes: PriceChange[];
  emailSent: boolean;
  emailReason?: string;
  message: string;
}

const snapshotRow = (plan: Plan) => ({
  plan_id: plan.id,
  operator: plan.operator,
  plan_name: plan.name,
  price_monthly: plan.priceMonthly,
  promo_price:
    plan.promo && plan.promo.type === "fixed_off"
      ? plan.priceMonthly - plan.promo.value
      : plan.promo && plan.promo.type === "percent_off"
        ? Math.round(plan.priceMonthly * (1 - plan.promo.value / 100) * 100) / 100
        : null,
  promo_months: plan.promo?.months ?? null,
  data_gb: plan.dataGb,
  dataset_version: DATASET_VERSION,
});

export async function runPriceCheck(trigger: string): Promise<PriceCheckResult> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const today = new Date().toISOString().slice(0, 10);

  // Single-flight lock: bail out if another run started recently and never finished.
  const since = new Date(Date.now() - LOCK_MINUTES * 60_000).toISOString();
  const { data: running } = await supabaseAdmin
    .from("job_runs")
    .select("id")
    .eq("job", JOB)
    .eq("status", "running")
    .gte("started_at", since)
    .limit(1);

  if (running && running.length > 0) {
    return {
      ran: false,
      plansChecked: 0,
      changes: [],
      emailSent: false,
      message: "Another price check is already running.",
    };
  }

  const { data: run } = await supabaseAdmin
    .from("job_runs")
    .insert({ job: JOB, detail: `trigger: ${trigger}` })
    .select("id")
    .single();

  // Previous snapshot (most recent day before today).
  const { data: previousRows } = await supabaseAdmin
    .from("price_snapshots")
    .select(
      "plan_id, plan_name, operator, price_monthly, promo_price, promo_months, data_gb, captured_on",
    )
    .lt("captured_on", today)
    .order("captured_on", { ascending: false })
    .limit(500);

  const latestDay = previousRows?.[0]?.captured_on ?? null;
  const previous = new Map(
    (previousRows ?? []).filter((r) => r.captured_on === latestDay).map((r) => [r.plan_id, r]),
  );

  const changes: PriceChange[] = [];
  for (const plan of plans) {
    const before = previous.get(plan.id);
    if (!before) continue;
    const now = snapshotRow(plan);
    const compare = (field: string, from: unknown, to: unknown) => {
      if (Number(from ?? -1) !== Number(to ?? -1)) {
        changes.push({
          planId: plan.id,
          planName: plan.name,
          operator: plan.operator,
          field,
          from: String(from ?? "—"),
          to: String(to ?? "—"),
        });
      }
    };
    compare("Monthly price", before.price_monthly, now.price_monthly);
    compare("Promo price", before.promo_price, now.promo_price);
    compare("Promo months", before.promo_months, now.promo_months);
    compare("Data (GB)", before.data_gb, now.data_gb);
  }

  // Store today's snapshot (idempotent per day).
  await supabaseAdmin.from("price_snapshots").upsert(
    plans.map((plan) => ({ ...snapshotRow(plan), captured_on: today })),
    { onConflict: "captured_on,plan_id" },
  );

  let emailSent = false;
  let emailReason: string | undefined;

  if (changes.length > 0) {
    const rows = changes
      .map(
        (c) =>
          `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee">${c.operator} ${c.planName}</td><td style="padding:6px 10px;border-bottom:1px solid #eee">${c.field}</td><td style="padding:6px 10px;border-bottom:1px solid #eee">${c.from}</td><td style="padding:6px 10px;border-bottom:1px solid #eee"><strong>${c.to}</strong></td></tr>`,
      )
      .join("");
    const result = await deliverEmail({
      to: OWNER_EMAIL,
      subject: `Plan Advisor — ${changes.length} tariff change${changes.length === 1 ? "" : "s"} on ${today}`,
      html: emailShell(
        "Tariff changes detected",
        `<table style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr><th align="left" style="padding:6px 10px">Plan</th><th align="left" style="padding:6px 10px">What</th><th align="left" style="padding:6px 10px">Was</th><th align="left" style="padding:6px 10px">Now</th></tr></thead><tbody>${rows}</tbody></table>`,
      ),
      text: changes
        .map((c) => `${c.operator} ${c.planName}: ${c.field} ${c.from} -> ${c.to}`)
        .join("\n"),
      idempotencyKey: `price-check-${today}`,
    });
    emailSent = result.sent;
    emailReason = result.reason ?? undefined;
  }

  const message =
    changes.length === 0
      ? previous.size === 0
        ? "First snapshot stored. Comparisons start from the next run."
        : "No tariff changes since the last snapshot."
      : `${changes.length} change(s) detected.`;

  if (run?.id) {
    await supabaseAdmin
      .from("job_runs")
      .update({
        finished_at: new Date().toISOString(),
        status: "done",
        detail: `${message}${emailSent ? " Alert email sent." : emailReason ? ` Email not sent: ${emailReason}.` : ""}`,
      })
      .eq("id", run.id);
  }

  return {
    ran: true,
    plansChecked: plans.length,
    changes,
    emailSent,
    ...(emailReason ? { emailReason } : {}),
    message,
  };
}
