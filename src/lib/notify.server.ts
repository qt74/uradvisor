export const OWNER_EMAIL = "abouzoora@gmail.com";
export interface DeliveryResult {
  sent: boolean;
  reason?: string;
  id?: string;
}
export interface OutboundEmail {
  to: string;
  subject: string;
  html: string;
  text: string;
  idempotencyKey?: string;
  replyTo?: string;
}
export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** sent means accepted by the provider; delivery is verified separately by email ID. */
export async function deliverEmail(email: OutboundEmail): Promise<DeliveryResult> {
  const key = process.env["RESEND_API_KEY"];
  const from = process.env["EMAIL_FROM"];
  if (!key || !from) return { sent: false, reason: "email_not_configured" };
  if (email.to !== OWNER_EMAIL) return { sent: false, reason: "recipient_not_allowed" };
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        ...(email.idempotencyKey ? { "Idempotency-Key": email.idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from,
        to: [OWNER_EMAIL],
        subject: email.subject.replace(/[\r\n]/g, " "),
        html: email.html,
        text: email.text,
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return { sent: false, reason: `email_provider_${response.status}` };
    const body = (await response.json()) as { id?: string };
    return body.id
      ? { sent: true, id: body.id }
      : { sent: false, reason: "email_provider_invalid_response" };
  } catch {
    return { sent: false, reason: "email_provider_unavailable" };
  }
}
export const emailShell = (title: string, body: string, lang: "en" | "ar" = "en") =>
  `<!doctype html><html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"><body style="font-family:Arial,sans-serif;color:#1c1917"><main style="max-width:620px;margin:auto;padding:24px"><h1>${escapeHtml(title)}</h1>${body}<p>URAdvisor · ${lang === "ar" ? "مقارنة باقات الجوال في قطر" : "Qatar mobile plan comparison"}</p></main></body></html>`;
