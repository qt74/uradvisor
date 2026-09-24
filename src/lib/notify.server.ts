/**
 * Single outbound-email choke point.
 *
 * The project's sender domain is not verified yet, so nothing can physically
 * leave the server. Every feature still calls through here and records the
 * attempt, so wiring the verified domain in only touches this file.
 */

export const OWNER_EMAIL = "abouzoora@gmail.com";

export interface DeliveryResult {
  sent: boolean;
  reason?: string;
}

export interface OutboundEmail {
  to: string;
  subject: string;
  html: string;
  text: string;
  idempotencyKey?: string;
}

export async function deliverEmail(email: OutboundEmail): Promise<DeliveryResult> {
  console.info(
    `[email] queued but not sent (sender domain unverified): "${email.subject}" -> ${email.to}`,
  );
  await Promise.resolve();
  return { sent: false, reason: "email_domain_not_configured" };
}

export const emailShell = (title: string, body: string) => `<!doctype html>
<html><body style="margin:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#1c1917">
<div style="max-width:620px;margin:0 auto;padding:28px 24px">
<h1 style="font-size:20px;margin:0 0 16px">${title}</h1>
${body}
<p style="margin-top:28px;font-size:12px;color:#7c6a58">Plan Advisor — Qatar mobile plan comparison. Prices as published by Ooredoo and Vodafone.</p>
</div></body></html>`;
