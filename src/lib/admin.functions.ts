import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const OWNER_EMAIL = "abouzoora@gmail.com";

async function assertAdmin(context: {
  supabase: { rpc: (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown }> };
  userId: string;
}) {
  const { data } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (data !== true) throw new Error("Forbidden");
}

/** The account matching the owner email can grant itself the admin role once. */
export const claimAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const email = (context.claims as { email?: string } | null)?.email;
    if (!email || email.toLowerCase() !== OWNER_EMAIL) {
      return { ok: false as const, reason: "not_owner" as const };
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: context.userId, role: "admin" }, { onConflict: "user_id,role" });
    if (error)
      throw new Error("Owner access could not be saved. Check the database configuration.");
    return { ok: true as const };
  });

export const getMyRole = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    return { isAdmin: data === true };
  });

export interface PricePoint {
  capturedOn: string;
  planId: string;
  planName: string;
  operator: string;
  price: number;
}

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [history, events, messages, runs] = await Promise.all([
      supabaseAdmin
        .from("price_snapshots")
        .select("captured_on, plan_id, plan_name, operator, price_monthly")
        .order("captured_on", { ascending: true })
        .limit(2000),
      supabaseAdmin
        .from("plan_events")
        .select(
          "event_type, plan_id, operator, budget_bucket, data_bucket, search_term, created_at",
        )
        .order("created_at", { ascending: false })
        .limit(2000),
      supabaseAdmin
        .from("contact_messages")
        .select("id, created_at, name, email, message, plan_name, emailed")
        .order("created_at", { ascending: false })
        .limit(50),
      supabaseAdmin
        .from("job_runs")
        .select("id, job, started_at, finished_at, status, detail")
        .order("started_at", { ascending: false })
        .limit(10),
    ]);

    return {
      history: (history.data ?? []).map((r) => ({
        capturedOn: r.captured_on,
        planId: r.plan_id,
        planName: r.plan_name,
        operator: r.operator,
        price: Number(r.price_monthly),
      })) satisfies PricePoint[],
      events: events.data ?? [],
      messages: messages.data ?? [],
      runs: runs.data ?? [],
    };
  });

export const runPriceCheckNow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context as never);
    const { runPriceCheck } = await import("./price-check.server");
    return runPriceCheck("manual");
  });
