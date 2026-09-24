# Alerts, history, demand dashboard, contact & shareable email

Five features that all need something the app doesn't have yet: a backend to store data and a verified sender domain to send email. Right now everything runs in the browser with prices bundled into the app, so there is no price history, no click tracking, and no way to send mail.

## What gets set up first

1. **Lovable Cloud** — built-in database + server code. Needed for price history, click tracking, contact messages.
2. **Sender domain** — email can only be sent from a domain you own. `uradvisor.com` is already being connected, so we use a sending subdomain on it. Nothing sends until its DNS is verified.

## 1. Price alerts to abouzoora@gmail.com

- A daily job compares today's plan prices against the last saved snapshot.
- If anything changed (price, promo, allowance), it emails you a summary: plan, old price, new price.
- If nothing changed, no email.
- Manual "Run check now" button on an admin page so you can trigger it and confirm the email arrives.

**Important limitation:** the app has no live feed from ooredoo.qa / vodafone.qa — both sites block automated reading. So the daily check compares against the prices bundled in the app (official tariffs, 20 September 2026). It will catch changes when I update the tariffs, but it cannot discover an operator price change on its own. Reading their sites automatically needs a paid scraping service connected — tell me and I'll set that up as a follow-up.

## 2. Publish + live price history chart

- Publish so the daily job runs on the live site.
- New "Price history" section on the admin page: line chart of each plan's price over time, built from the saved daily snapshots.
- It starts with one point (today) and fills in as days pass.

## 3. Demand dashboard

- Track, anonymously, which plans people open, compare, and get recommended, plus the answers they gave (budget, data, minutes).
- Dashboard shows:
  - Most-clicked plans, ranked
  - Most-recommended plans
  - A heatmap grid of budget range vs data need, showing where demand concentrates
- No personal data is recorded — the homepage privacy note stays true: no answers are stored. Only anonymous counts of plan interactions.

## 4. Contact form on the homepage

- Short form under the recommendation: name, email, message, plus the recommended plan automatically attached.
- Saves the message and emails it to abouzoora@gmail.com.
- Sends the customer a confirmation email that their question was received.
- Spam protection: rate limit per visitor, input length limits.

## 5. Shareable recommendation email

- "Email this to someone" button on the recommendation.
- Sends a branded email containing the recommended plan, the runner-up, and the side-by-side comparison table.
- Same charcoal/ivory/brass look as the app.
- One recipient per send, rate limited.

## Technical notes

- Cloud tables: `price_snapshots`, `plan_events` (anonymous clicks/recommendations), `contact_messages`. Public insert policies scoped tightly; admin reads behind a role check.
- Daily job: scheduled server route under `/api/public/` with a shared-secret header.
- Email: React Email templates + Lovable's managed sending (alert, contact-received, contact-confirmation, share-recommendation).
- Admin page `/admin` gated by login + admin role, holding the history chart, demand dashboard and manual run button.
- Recharts for the chart and heatmap (already in the stack).

## Order of work

1. Enable Cloud + set up the sender domain (needs your DNS action)
2. Tables + tracking + snapshot job
3. Email templates + alert send + manual run
4. Admin page: history chart + demand dashboard
5. Contact form + emails
6. Share-by-email button
7. Publish and verify a real email lands in your inbox
