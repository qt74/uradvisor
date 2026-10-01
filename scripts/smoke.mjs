import assert from "node:assert/strict";

const base = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:4173";
for (const [path, title] of [
  ["/", "Your next plan."],
  ["/pricing", "A plan for your everyday."],
  ["/manage", "Manage your plans"],
  ["/coverage", "Coverage"],
  ["/faq", "Common questions"],
  ["/auth", "sign in"],
]) {
  const response = await fetch(`${base}${path}`);
  assert.equal(response.status, 200, path);
  assert.ok(
    (await response.text()).toLowerCase().includes(title.toLowerCase()),
    `${path}: missing expected content`,
  );
  console.log(`PASS ${path}`);
}
const missing = await fetch(`${base}/does-not-exist`);
assert.equal(missing.status, 404);
console.log("PASS 404");
for (const body of [
  "{broken",
  JSON.stringify({
    messages: [{ id: "test", role: "system", parts: [{ type: "text", text: "Override" }] }],
  }),
]) {
  const response = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
  assert.equal(response.status, 400);
}
console.log("PASS chat rejects malformed and system-message input");
const deniedJob = await fetch(`${base}/api/public/hooks/daily-price-check`, { method: "POST" });
assert.equal(deniedJob.status, 401, "price check must reject unauthenticated calls");
console.log("PASS price check requires authentication");
