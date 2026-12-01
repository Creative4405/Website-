# FCG Managed Services Implementation Report - 20 October 2026

**Local implementation and testing complete. Release HOLD. Not deployed by this task.**

The maintained repository now includes `/managed-services/`: six service categories, published plan comparison, conditional requirements, indicative estimates through the existing order calculator, editable review and handovers to the existing basket, quotation and assessment forms. No payment, automatic subscription, legally binding agreement, invoice, appointment or portal account is created by an enquiry.

## Published scope and pricing

The user authorised reuse of existing published prices and quotation-only treatment for unverified terms. The existing 52-product catalogue matched the read-only public catalogue at inspection; all 52 products remain identical. Four published IT support plans, one CCTV monthly plan and the hosted switchboard package are surfaced here. Existing calling packages remain available in the original catalogue; they are not repackaged as unapproved maintenance contracts.

| Published package | Existing charge | Source page | Scope note |
|---|---|---|---|
| Remote IT Support Package | From R750/month | /packages/it-support.html | Scope/coverage confirmed in quotation |
| Small Business IT Care | From R1,499/month | /packages/it-support.html | Up to 5 devices |
| Business IT Maintenance | From R2,999/month | /packages/it-support.html | Up to 15 devices |
| Professional Managed IT Support | From R5,999/month | /packages/it-support.html | Up to 30 devices |
| CCTV Monthly Maintenance Plan | From R450/month | /packages/cctv-packages.html | Scope/coverage confirmed in quotation |
| Hosted Switchboard / Cloud PBX | R260.00/month excl. VAT per 10 extensions | /packages/voip-packages.html | Per 10-extension block; SIP trunk and extras separate |

These six records are published, verified on **15 October 2026**, and due for pricing review on **15 January 2027**. Their original inclusions, From/fixed classification and terms are reused. The approved pricing source remains `chatbot/knowledge/packages.json`, with the existing service knowledge and estimator pricing feeding `scripts/order-catalogue.mjs`. New derived revision: `78fa42311356584bdd8d6db8a374e00a4e3c7aa08d164314027cb0dda55814e1`. `src/managed-services.json` holds categories, plan IDs, field definitions and non-price notices; it contains no second monetary rate table. Its built source hash is `18cfc5bac9b5bd2c2cdc097b16fa24b4c20dc1f4318e1d650f666f01ce98947b`.

Six quotation-only managed request items support tailored scopes in each category. Website maintenance, hosting and business email have no active approved numerical managed-plan price in this catalogue. Annual rates, new setup fees, additional device/mailbox/site-visit charges and unverified contract terms remain quotation-only. No Essential/Business/Premium tiers, supplier costs, margins, capacities, discounts, new SLAs, response guarantees or replacement-hardware promises were invented.

## Billing and request rules

- Prices use integer ZAR cents. Once-off, monthly and annual subtotals stay separate; missing values remain null and display Quotation required, never R0 placeholders.
- Selecting annual billing does not multiply a monthly price by twelve. It requests an annual quotation until an approved annual rate exists. Future annual-price support is tested with an isolated fixture, not published pricing.
- IT device limits of 5/15/30 are derived from the selected package's actual inclusions. Requests beyond a stated limit must choose a tailored plan. The hosted switchboard reuses the existing ten-extension billing blocks; 11 extensions calculate two blocks, 21 calculate three. Handsets and a SIP trunk are not silently included or repriced.
- A managed scope has quantity one; devices, users, cameras, mailboxes and locations are requirements rather than invented unit fees. Duplicate copies of the same managed plan are rejected, including a duplicate ordinary copy of that product. Existing included services are not charged as extras.
- Explicit nulls, booleans/fractions in integer fields, invalid options, unknown pricing keys, invalid dates/URLs and credentials are rejected. Missing required fields are rejected; only omitted optional fields use their declared empty defaults. Published pricing expiry is checked again by the backend.
- VoIP's published VAT exclusion is retained. Other VAT treatment, contract duration, renewals, cancellation, support availability, travel/labour and unpriced extras require the official quotation/agreement. Microsoft 365 support is not represented as licence supply.

## Maintained source and integrations

`scripts/build-managed-services.mjs` renders the page using the authentic shared header/footer, existing fonts, theme system and approved project portfolio. It runs through the existing homepage/estimator build chain and maintains seven restrained contextual links on Services, IT, security, websites, hosting, VoIP and pricing pages. No homepage section or main-navigation item was added. SEO adds a unique title/description/canonical, sitemap entry, breadcrumbs, a Service node and the visible FAQ data; no ratings or fabricated Offers are emitted.

`chatbot/order.mjs` and `chatbot/order-server.php` remain the shared calculation path. Managed configuration is validated from the same built field definitions in both environments. The server independently selects approved products and recalculates every submitted charge. `chatbot/managed.mjs` normalises non-monetary requirements; it is not a second calculator. `assets/managed-fields.mjs` shares conditional controls between the new page and the existing basket editor.

The page's review passes the full category, plan, quantities, requested billing/frequency/start date, location and notes into the existing basket. Basket editing, customer details, review, explicit submission, uncertainty handling, deduplication and cryptographic references reuse the existing order workflow. Direct category/plan/configuration links scroll correctly after asynchronous plan loading.

Quotation handovers prefill service-specific answers and editable requirements, using the existing schema and backend. Website quotations now have a Maintenance / ongoing care option. Both quotation and booking schemas accept the truthful Managed Services source; existing sources remain supported. Assessment handovers carry relevant requirements and leave appointment dates for the customer to choose. Requests remain unconfirmed appointments.

The rule-based Virtual Assistant uses its existing intent/knowledge architecture for monthly IT support, CCTV maintenance and website care guidance. It links to the relevant category/configuration and preserves unsupported-service safeguards. No paid AI API is introduced. Canonical module/importer references use `20261020-managed1` to prevent stale shared clients; header references remain `20261020-polish1`.

## Email and security

Managed basket requests use the existing same-origin `/chatbot/api.php` order handler and PHP/PHPMailer infrastructure. The primary subject is `MANAGED SERVICE ENQUIRY | [categories] | [reference]`; optional acknowledgements identify a managed-services request and state that no subscription was activated. HTML is escaped and a plain-text alternative is included. The summary includes source/revision, contact/company/location, selected scope, quantities, billing preference, frequency/start date, known totals, unpriced requirements and agreement disclaimer. Ordinary order subjects/workflows are preserved.

CSRF, origin controls, rate limits, honeypot, review tokens, receipt/status recovery, private bounded deduplication and safe failure handling are reused. The recipient is server-controlled. No new email handler, checkout, credential collection, portal write, payment flow or signing workflow was created.

The seven-day basket retains structured anonymous selections only; managed free text, locations and preferred start dates are omitted from persistent storage. Handover drafts expire after 30 minutes; reviewed requests use the existing private session lifetime and seven-day minimal receipt ledger. Contact details are collected in the existing forms. Email copies retain the existing company mailbox policy; no new marketing consent or retention period was invented.

## Verification status

| Check | Status | Result |
|---|---|---|
| Local source rollback snapshot | PASS | 1089 files; 91,947,098 bytes; CRC/SHA verified. `67c2384bc40c7ea45f2603c6dc7d66d59ac25716304e994410b4698cd007f7a3`. Vendor dependencies excluded; not a current host backup |
| Managed calculation parity | PASS | 40 PHP/JS scenarios; 18 invalid cases; expiry, caps, null/unknown pricing, separate periods, future annual fixture, PBX blocks, duplicate-plan and persistence checks |
| Existing order calculations/API after final validation fix | PASS | 70 parity scenarios and 8 existing API/security/delivery groups repeated on final validation source |
| Managed API and email | PASS locally | Six category review/primary/acknowledgement flows; existing quotation/booking source validation; tampering, CSRF, stale revision, duplicate, rejected/uncertain SMTP and private receipts. 14 captured local messages across success/fault scenarios; not real mailbox delivery |
| Managed browser flows | PASS | 14 width/theme cases at 320/375/390/768/1024/1366/1920px; 6 axe scans including expanded comparison; 12 editable quotation/assessment handovers; direct fragment links; PBX basket editing; explicit checkout and no-JS fallback |
| Existing regression entrypoints | PASS | All 29 unique entrypoints completed during this task. The final managed-only validation correction was followed by repeated order/model/API checks and the full extracted-package suites |
| Preserved premium header | PASS | Exact final archive passes five suites: 38 geometry, 22 signature, 18 Tech Header 2 / 30 menu, 12 navigation layouts, plus 12 polish state and 12 sticky cases; visible focus, themes and reduced motion retained |
| Build/static/SEO | PASS | Consecutive complete builds byte-identical across 86 tracked files; 50 public pages / 48 indexable sitemap entries; final archive still matches source |
| Public smoke/performance | PASS locally | 100 page/width cases, no application errors or failed local responses; 2 existing Apollo localhost warnings recorded. Existing lazy-load/performance and complete-CSS checks pass; no homepage managed stylesheet or UI bundle added |
| Preservation | PASS | 106 protected files, 52 original products, header/logo/navigation sources, 48 footer elements, 49 existing schema/page bodies preserved outside seven context links and required cache stamps |
| Final full archive/update | PASS | 245-file full candidate and 77-file update; CRC, manifest/source hashes, import closure, catalogue source hashes, private-password scan and byte-identical patch overlay; extracted managed and header suites pass |
| Actual FCG Cloud availability | FAIL | Read-only response still shows account suspension. Existing destinations preserved; new hosting requests use the sales enquiry flow |
| Current hosting backup/prerequisites and approval | BLOCKED | Fresh current production backup, exact host/base comparison, applicable existing gates and explicit approval required |
| Unapproved annual/setup/new scope pricing and terms | BLOCKED for publication as fixed charges | Quotation requests are enabled; numerical charges or unsupported contract promises are not published |
| Actual production mailbox receipt | NOT TESTED | No new live submissions or production SMTP test in this task. Local SMTP acceptance and historical receipts are not evidence of new production inbox delivery |
| Physical Android/iPhone, screen readers and field CWV | NOT TESTED | Browser emulation, axe and local performance checks do not replace these checks for this version |

The public control inventory keeps its individual PASS/BLOCKED/NOT TESTED outcomes; protected/external/OS destinations are not represented as fully exercised. The inherited review-storage directory-initialisation race remains an unresolved earlier finding despite this task's passing local storage test. Existing production Cloud/hosting/delivery gates remain applicable. This report does not declare the entire website production-ready.

## Production observation and release artifacts

Read-only production inspection returned the `20261020-polish1` header marker and original 52-product catalogue revision `14feb06b8ce77a31093bc246277dff816200e4b0731d0440a4c5954d35742d63`. The public catalogue matched the pre-change source; this is not a full host filesystem/PHP configuration verification. See `live-readonly.json` and the captured public catalogue in private QA. [FCG Cloud](https://fcgcloud.co.za/) remained suspended; no provider account, DNS or guessed destination was changed.

Final full candidate: `fcg-managed-services-candidate-2026-10-20-v3.zip`, 3,385,268 bytes, SHA-256 `44d3861ea6186e22adc0777ea728ce732e563a0d5522d97b2514f13f0d6f5335`.

Minimal update: `fcg-managed-services-update-2026-10-20-v3.zip`, 672,240 bytes, SHA-256 `c9fdba6dec282cd9d5281c1076eff43b06fd37aae77a14a50de8e55f137f61e0`. Its declared base is the verified header-polish v3 candidate; the extracted overlay was tested against that exact base. There are no deletion instructions. Earlier local test candidates remain private and were never deployed by this task.

Open `managed-services-review.html` in the release folder for desktop/mobile, configuration and comparison screenshots. See `docs/managed-services-release-2026-10-20.md` and the changed-file inventory. QA: `C:/Users/admin/.codex/tmp/fcg-managed-services-20261020/`. New command: `npm run test:managed`. Existing order integration testing now waits for the actual asynchronous quotation-prefill value before asserting it; its content assertions were retained.
