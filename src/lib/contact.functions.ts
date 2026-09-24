import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  message: z.string().trim().min(5).max(2000),
  planId: z.string().trim().max(80).optional(),
  planName: z.string().trim().max(120).optional(),
  lang: z.enum(["en", "ar"]).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;

export const submitContactMessage = createServerFn({ method: "POST" })
  .validator((data: unknown) => contactSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { deliverEmail, emailShell, OWNER_EMAIL } = await import("./notify.server");

    // Rate limit: at most 3 messages per email address every 15 minutes.
    const windowStart = new Date(Date.now() - 15 * 60_000).toISOString();
    const { count } = await supabaseAdmin
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("email", data.email)
      .gte("created_at", windowStart);

    if ((count ?? 0) >= 3) {
      return { ok: false as const, reason: "rate_limited" as const };
    }

    const { data: row, error } = await supabaseAdmin
      .from("contact_messages")
      .insert({
        name: data.name,
        email: data.email,
        message: data.message,
        plan_id: data.planId ?? null,
        plan_name: data.planName ?? null,
        lang: data.lang ?? "en",
      })
      .select("id")
      .single();

    if (error) {
      console.error("contact insert failed", error.message);
      return { ok: false as const, reason: "storage_failed" as const };
    }

    const escape = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    const owner = await deliverEmail({
      to: OWNER_EMAIL,
      subject: `Plan Advisor question from ${data.name}`,
      html: emailShell(
        "New question from the Advisor",
        `<p><strong>${escape(data.name)}</strong> (${escape(data.email)})</p>
         ${data.planName ? `<p>About: <strong>${escape(data.planName)}</strong></p>` : ""}
         <p style="white-space:pre-wrap">${escape(data.message)}</p>`,
      ),
      text: `${data.name} (${data.email})\n${data.planName ?? ""}\n\n${data.message}`,
      idempotencyKey: `contact-owner-${row.id}`,
    });

    await deliverEmail({
      to: data.email,
      subject: "We got your question — Plan Advisor",
      html: emailShell(
        "Thanks, your question is with us",
        `<p>Hi ${escape(data.name)},</p><p>We received your question${data.planName ? ` about <strong>${escape(data.planName)}</strong>` : ""} and will reply to this address.</p>
         <p style="white-space:pre-wrap;color:#7c6a58">${escape(data.message)}</p>`,
      ),
      text: `Hi ${data.name}, we received your question and will reply to this address.`,
      idempotencyKey: `contact-confirm-${row.id}`,
    });

    if (owner.sent) {
      await supabaseAdmin.from("contact_messages").update({ emailed: true }).eq("id", row.id);
    }

    return { ok: true as const, emailed: owner.sent, reason: owner.reason ?? null };
  });

const shareSchema = z.object({
  to: z.string().trim().email().max(255),
  fromName: z.string().trim().max(100).optional(),
  subjectLine: z.string().trim().max(160),
  intro: z.string().trim().max(400),
  rowsHtml: z.string().max(20_000),
  rowsText: z.string().max(8_000),
});

export const shareRecommendation = createServerFn({ method: "POST" })
  .validator((data: unknown) => shareSchema.parse(data))
  .handler(async ({ data }) => {
    const { deliverEmail, emailShell } = await import("./notify.server");
    const result = await deliverEmail({
      to: data.to,
      subject: data.subjectLine,
      html: emailShell(
        data.subjectLine,
        `<p>${data.intro}</p>${data.rowsHtml}<p style="font-size:12px;color:#7c6a58">Shared from Plan Advisor${data.fromName ? ` by ${data.fromName}` : ""}.</p>`,
      ),
      text: `${data.intro}\n\n${data.rowsText}`,
    });
    return { ok: result.sent, reason: result.reason ?? null };
  });
