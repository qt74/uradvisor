import { deliverEmail, emailShell, escapeHtml, OWNER_EMAIL } from "./notify.server";
export async function sendOwnerMessage(data: {
  requestId: string;
  website: string;
  lang: "en" | "ar";
  subject: string;
  text: string;
  replyTo?: string;
}) {
  if (data.website) return { ok: false, reason: "invalid_request" };
  if (!process.env["RESEND_API_KEY"] || !process.env["EMAIL_FROM"])
    return { ok: false, reason: "email_not_configured" };
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) return { ok: false, reason: "storage_not_configured" };
  try {
    const limit = await fetch(`${url}/rest/v1/rpc/claim_owner_email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: key,
        ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }),
      },
      body: JSON.stringify({ request_id: data.requestId }),
      signal: AbortSignal.timeout(5000),
    });
    if (!limit.ok) return { ok: false, reason: "storage_unavailable" };
    if (!(await limit.json())) return { ok: false, reason: "rate_limited" };
    const result = await deliverEmail({
      to: OWNER_EMAIL,
      subject: data.subject,
      text: data.text,
      html: emailShell(
        data.subject,
        `<p style="white-space:pre-wrap">${escapeHtml(data.text)}</p>`,
        data.lang,
      ),
      ...(data.replyTo ? { replyTo: data.replyTo } : {}),
      idempotencyKey: `owner-${data.requestId}`,
    });
    return { ok: result.sent, reason: result.reason, emailId: result.id };
  } catch {
    return { ok: false, reason: "storage_unavailable" };
  }
}
