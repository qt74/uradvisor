# Plan Advisor roadmap

- [x] Replace sample data with real Ooredoo / Vodafone pricing from published tariffs
- [x] Dynamic promo schedule (duration + drop-out) — src/lib/promo.ts, PromoTimeline
- [x] Pricing page listing every real plan (/pricing) with filters and sources
- [x] Interactive coverage map (zones + network scores, recommendation highlighted)
- [x] PlanForm mobile polish: bigger sliders, steppers, keyboard hints, reset button
- [x] Link every plan to ooredoo.qa / vodafone.qa + official tariff PDFs
      (live scraping not possible: both sites are JS-rendered and block server fetches, no backend)
- [x] Side-by-side plan comparison with per-row winner and overall verdict
- [x] Tests + typecheck green on the new dataset
- [x] Redesign: sand + ink palette, Space Grotesk/DM Sans, split-screen layout
- [x] Dedicated coverage page (/coverage) with network scores, zones and the recommendation starred
- [x] Walked the split-screen home: budget, data, minutes, contract, roaming and priority all update results
- [x] Light/dark theme toggle
- [x] Built-in AI chatbot (/api/chat) answering questions about the site, plans and scoring
- [ ] Multi-language support (awaiting language choice from user)

- [x] Fix mobile/short-viewport control overlap shown in annotated preview
- [ ] Replace the current app logo after user selects a concept
- [ ] Connect paid scraping and automate Ooredoo/Vodafone tariff refreshes
- [ ] Present completed SEO report card and apply approved metadata/live-site fixes
- [ ] Translate Advisor plan names, prices, and tariff terms into Arabic
- [ ] Replace coverage estimates with sourced operator coverage data
