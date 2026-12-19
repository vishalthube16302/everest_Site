# Environments

Never store passwords or private keys here.

| Item | Live | V2 |
|---|---|---|
| Git branch | `main` | `redesign/v2` |
| Domain | everesthps.com | Noindex preview, not set up yet |
| Supabase project | `vbemwnwmssuzmzxyozmp` | `gnnqwuwaojttcwfzdrko` |
| Supabase region | Sydney | Mumbai |
| Access rule | Read only | Work here |

## Local run

From `web/`: copy `.env.example` to `.env.local`, then `npm run build` and `npx serve out -l 4173`. Copy films into `web/public/films/`; that folder is not in git.

## Local folder

Branch from `origin/main`, because local `main` was 9 commits behind on 2026-11-01.

## Salesforce

Plain HTML form on `/contact` (`web/src/components/EnquiryForm.tsx`). It shows at once and posts JSON as `text/plain` (no CORS preflight) to the Apex REST endpoint in `web/src/lib/enquiry.ts`:
`/External/services/apexrest/website-inquiry` on the FW3 Experience site, class `WebsiteInquiryApi` (FW3 project).

- The endpoint calls `WebsiteInquiryController.saveInquiry`: same checks, honeypot and Enquiry -> Opportunity (LeadSource "Web") flow as the old Lightning form. Posts made in under 2.5 seconds are dropped as bots.
- Allowed origins (answer readable): everesthps.com, www, everest-site.pages.dev and its previews, localhost:3000. Add new ones in `WebsiteInquiryApi.cls`.
- Product list in `lib/enquiry.ts` must match the active values of Opportunity `Product_Category__c`.
- On a send error the form shows the reason and a WhatsApp link. A successful send fires GA4 event `generate_lead`.
- The old Lightning Out app (`c:WebsiteInquiryApp`) stays in Salesforce, unused by the site.
- Developer Edition org: the owner must log in at least once every 30 days or it can be locked.
## Other public listings

- IndiaMART site: everesthps.in
- Google Business: EVEREST Air Compressor & Material Handling Equipment

## Known temporary items

- `http` extension on Everest V2: remove before launch.
- Everest V2 images now load from the Everest V2 bucket in Mumbai (done in Phase 2).
- Everest V2 can pause after 1 week idle. It can be restored.

## Branches and hosting

- `redesign/v2` is the working branch. Work goes through feature branches and pull requests into it.
- `main` is not touched until the owner's customer gives the final go-ahead.
- Cloudflare is not connected. The owner connects `redesign/v2` after that confirmation.
