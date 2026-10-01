import { createHash } from "node:crypto";
import { plans } from "@/data/plans";
import { initialCatalog, activePlans } from "./catalog";
import { readPublishedCatalog, writePublishedCatalog } from "./catalog-store.server";
import { scrapeOfficialPrices } from "./firecrawl.server";
import { deliverEmail, emailShell, escapeHtml, OWNER_EMAIL } from "./notify.server";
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
async function db(path: string, method = "GET", body?: unknown) {
  const url = process.env["SUPABASE_URL"],
    key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) throw new Error("Database credentials are not configured");
  const res = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: key,
      ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }),
      "Content-Type": "application/json",
      Prefer: "resolution=ignore-duplicates,return=representation",
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Price storage failed (${res.status})`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}
export async function runPriceCheck(_trigger: string): Promise<PriceCheckResult> {
  const empty = { ran: false, plansChecked: 0, changes: [], emailSent: false };
  if (!process.env["FIRECRAWL_API_KEY"])
    return { ...empty, message: "Firecrawl is not configured. No prices were updated." };
  const lockId = crypto.randomUUID();
  let locked = false;
  try {
    locked = await db("rpc/claim_price_job", "POST", { request_id: lockId });
    if (!locked) return { ...empty, message: "A price check is already running." };
    const entries = (await readPublishedCatalog()) ?? initialCatalog();
    const before = activePlans(entries);
    const after = await scrapeOfficialPrices(before.length ? before : plans);
    const changes: PriceChange[] = [];
    after.forEach((p) => {
      const old = before.find((b) => b.id === p.id);
      if (!old) return;
      for (const field of ["priceMonthly", "promo"] as const) {
        if (JSON.stringify(old[field]) !== JSON.stringify(p[field]))
          changes.push({
            planId: p.id,
            planName: p.name,
            operator: p.operator,
            field,
            from: JSON.stringify(old[field]),
            to: JSON.stringify(p[field]),
          });
      }
    });
    if (changes.length) {
      const id = createHash("sha256").update(JSON.stringify(changes)).digest("hex");
      await db("price_alert_outbox", "POST", { id, payload: changes });
    }
    const merged = entries.map((e) => ({
      ...e,
      plan: after.find((p) => p.id === e.plan.id) ?? e.plan,
    }));
    await writePublishedCatalog({ version: 1, entries: merged });
    const pending = (await db(
      "price_alert_outbox?email_id=is.null&order=created_at.asc&limit=20",
    )) as { id: string; payload: PriceChange[] }[];
    let emailSent = false;
    let emailReason: string | undefined;
    for (const row of pending) {
      const text = row.payload
        .map((c) => `${c.operator} ${c.planName}: ${c.field} ${c.from} → ${c.to}`)
        .join("\n");
      const result = await deliverEmail({
        to: OWNER_EMAIL,
        subject: `URAdvisor — ${row.payload.length} official price changes`,
        text,
        html: emailShell(
          "Official price changes",
          `<pre style="white-space:pre-wrap">${escapeHtml(text)}</pre>`,
        ),
        idempotencyKey: `price-${row.id}`,
      });
      if (result.sent) {
        await db(`price_alert_outbox?id=eq.${row.id}`, "PATCH", { email_id: result.id });
        emailSent = true;
      } else emailReason = result.reason;
    }
    return {
      ran: true,
      plansChecked: after.length,
      changes,
      emailSent,
      ...(emailReason ? { emailReason } : {}),
      message: changes.length
        ? `${changes.length} verified price changes published.`
        : "Official sources checked. No price change detected.",
    };
  } catch (error) {
    return {
      ...empty,
      message: error instanceof Error ? error.message : "Price update failed; catalog retained.",
    };
  } finally {
    if (locked)
      await db("rpc/release_price_job", "POST", { request_id: lockId }).catch(() => undefined);
  }
}
