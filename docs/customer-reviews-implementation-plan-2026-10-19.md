# Customer reviews implementation plan — 19 October 2026

## Inspected baseline

- Existing static website uses Node build scripts and generated public HTML, shared CSS/navigation, project galleries and the PHP/PHPMailer enquiry API. Preserve this architecture, all existing services and the portal/auth trees.
- Production was checked directly: homepage and ordering are HTTP 200 with the current ordering runtime; `/client-reviews/` is HTTP 404. New reviews functionality is not deployed.
- The latest post-deployment audit records working live ordering/email and unresolved FCG Cloud suspension, hosting/cache/session verification and some live/device checks. Those blockers remain open.
- A local source/public snapshot and hashes are under `C:/Users/admin/.codex/tmp/fcg-customer-reviews-20261019/`. This is not a fresh production-host backup.
- No approved testimonial corpus, official Google review URL or approved review-record/mailbox retention period was found. The owner replied “no” when asked. Initial published testimonials and videos must therefore be zero; no Google review button or aggregate rating.
- About currently renders 15 legacy five-star testimonials without approval evidence. Replace the source and generated section with truthful review/reference navigation, retaining `#testimonials` and existing useful destinations. Do not treat old claims as approved content.
- Existing approved portfolio records/screenshots support five client website case studies. Reuse their current routes; do not invent installation work, stacks, quantified results or quotes. FCG Cloud is an in-house project, not a client endorsement.

## Implementation

1. Add `/client-reviews/` using the current shell, heading, brand, themes and accessible components. Render an honest zero-review state, verification/moderation explanation, five existing client project cards and a Share Your Experience form. Add filters only when there are enough actual published categories; optional video/Google sections remain absent without approved inputs.
2. Add one compact homepage review link/preview inside the current portfolio section; retain eight main sections and no homepage review-specific JavaScript. Show at most three approved reviews in approval-date order when real approved records exist, with no positive-rating filter.
3. Add a shared review schema and a `kind: review` handler through the existing API security/SMTP transport. Keep all current handler paths operational. Use review/submit/status, explicit confirmation, strict validation, safe literal rendering, same-origin/CSRF/spam/rate controls, optional genuine rating and separate contact/publication consent.
4. Store full feedback in the existing private sales mailbox as an explicitly labelled email-based moderation queue. Store only hashed identities/status/references in an atomic private receipt ledger. Preserve durable acceptance, same-reference rejection retries, ambiguous-send blocking, duplicate protection and acknowledgement isolation. Add a guarded CLI receipt cleanup helper; document its future hosting schedule.
5. Implement a local-only private moderation/publication tool, outside the public upload allowlist. Staff with authorised filesystem/deployment access record submitted, pending_verification, verified, approved, rejected and withdrawn states plus evidence and approval dates. No HTTP dashboard or portal changes. A staff label is audit metadata, not authentication.
6. Require verification evidence, approved exact text, field-specific publication consent and explicit staff publication before generating allowlisted public records. Never export private names/contact fields/customer references/evidence/moderation notes. Nonempty public output must match the explicit private authority used for build/publication; fail closed on invalid or missing approval. Empty public output builds without private customer records. Withdrawal removes published output on the next explicit build/deployment.
7. Keep privacy notices accurate: temporary web review data and technical receipt expiry are distinct from mailbox/private moderation retention. No invented company retention period or legal-compliance claim. Company policy approval remains an explicit release item.
8. Integrate existing project pages, service/category-prefilled quotation links, ordering category links, assistant review intent and shared navigation. Add canonical/metadata/breadcrumbs/sitemap; no invented Review/AggregateRating schema.

## Shared submission contract

`version: 1`; private `name`, optional `company`, required `email`, optional `phone`, `service`, optional `projectReference`, `review` (20–3000 Unicode characters), optional integer `rating` (1–5), optional `serviceDate` (YYYY-MM), optional `recommend` (`yes`, `no`, `prefer_not_say`), required `contactConsent`, separate optional `publicationConsent`, `display: {mode: full|first|company|anonymous, showCompany: boolean, logoRequested: boolean}`, and `acknowledgement: boolean`.

Anonymous display excludes company/logo identity. Company display requires the supplied company and company-publication preference. A logo request does not grant image permission. Missing publication consent keeps feedback private; staff can later obtain and record separate authorisation. Form review/confirmation does not establish customer verification.

## Ownership and checks

- Backend: new schema/handler/cleanup plus narrow shared API/config changes and isolated SMTP/security/reliability tests.
- Frontend: reviews generator, page-specific CSS/JS and browser tests, consuming approved public projection. No generated-page hand edits as the sole source of truth.
- Private publication: CLI/library, empty initial public source/settings, moderation state/consent tests and staff documentation.
- Integration: homepage/About source and build wiring, project enhancements, assistant, SEO, helper guards, regression coordination and packaging/report.

Run all new tests, existing regression groups serially where they mutate catalogue files, build/check, extracted-package verification and protected-file hashes. Test 320/390/768/1440 light/dark layouts, keyboard/accessible review flow, no raw PII in public output and no homepage performance regression. All SMTP fixtures are isolated; no live review messages or customer feedback are published as implementation tests. Prior physical iPhone results do not cover this feature.

## Release boundary

Prepare a separate minimal allowlisted ZIP and `FCG_CUSTOMER_REVIEWS_IMPLEMENTATION_REPORT.md`, with checksums, created/modified inventory, source/consent counts, test evidence, deployment prerequisites and rollback procedure. Retain earlier releases/audits unchanged. Before production deployment obtain a fresh host backup and resolve applicable prerequisites. **This new feature requires its own explicit deployment approval after review; earlier ordering approval does not authorise this release.**
