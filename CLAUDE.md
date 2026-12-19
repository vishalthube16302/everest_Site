# Everest V2 redesign

Rebuild of everesthps.com on branch `redesign/v2`. Start with `docs/STATUS.md`, then open only the file the task needs. `docs/README.md` says which one.

## Rules that never bend

- The live site must not stop. Never merge to `main` or change the live domain until the owner says so.
- Live Supabase project `vbemwnwmssuzmzxyozmp` is read-only. All work goes to Everest V2, `gnnqwuwaojttcwfzdrko`.
- Stay on the free Supabase plan.
- Leads go only to Salesforce (FW3 org), through the website form and Apex endpoint `WebsiteInquiryApi`. No other lead store.
- The repo is public. No passwords, keys, customer data or product prices in any file.
- Publish only claims listed in `docs/content/verified-facts.md`.
- Show no other brand anywhere on the site, including product photos and quoted reviews.
- Screw compressors stay off the home page hero.
- SEO and AI SEO come in Phase 4.
- Do not use `everest_Clone` or Remotion.

## Working habits

- Finish a step, then update `docs/STATUS.md` and the phase checklist.
- Record each decision in `docs/DECISIONS.md`.
- Keep each fact in one file. Link to it from other files.
- Keep docs short, around 100 lines per file.
- Commit only when the owner asks.
