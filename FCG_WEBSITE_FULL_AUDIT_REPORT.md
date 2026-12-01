# Future Creative Group — full website audit

**Audit date:** 18 October 2026, Africa/Johannesburg.  
**Production assessment: NOT YET VERIFIED AS PRODUCTION-READY.**

## Executive summary

The existing public website was audited and corrected in place. Thirteen confirmed local defects were fixed: quotation recovery after unavailable pricing; unsafe VoIP review HTML; VoIP add-on selection and keyboard access; duplicate VoIP submission; misleading VoIP success; catalogue rejection handling and data loss; an off-screen catalogue theme control; three assistant knowledge/intent errors; incorrect department selection without JavaScript; dark VoIP backgrounds behind dark text in the light theme; and a build that dropped seven existing support footer links. Focused reproduction evidence and the final regression results are linked below. No new service, price, payment system or paid API was introduced.

The main production pages respond, and a read-only enquiry session check succeeds. The new audit fixes have **not** been deployed. Several live JavaScript files still match the pre-audit snapshot. Production SMTP acceptance and mailbox receipt were not tested; all email-producing tests used a localhost SMTP sink and synthetic customers.

The largest external issue is FCG Cloud: both its public domain and portal domain display the hosting provider's suspension page, while four linked product/login paths return 404. No FCG Cloud, portal, DNS or mail records were changed. Correct destinations/restoration require the owner. AnyDesk remains visibly pending technician licence confirmation.

## Scope, environment and rollback

- Static HTML, CSS and JavaScript ES modules; Node build scripts; one PHP enquiry API using PHPMailer. No public enquiry database or paid AI API.
- 47 public HTML routes; 45 indexable sitemap entries. The complete route and control inventories are attached, including duplicate instances and controls not exercised.
- Local environment: Windows, Node 26.7.0, PHP 8.4.24, Microsoft Edge/Chromium, Playwright, axe and Lighthouse 13.5.0. Browser device profiles are emulation, **not physical Android/iPhone or Safari tests**.
- No Git repository exists at this location, so no commit or feature branch could be recorded. A pre-edit ZIP and SHA-256 manifest provide the rollback point.
- Backup: `C:/Users/admin/.codex/tmp/fcg-full-audit-20261018/before.zip`; its companion hash manifests and [baseline report](docs/audit-2026-10-18/baseline.md) were created before runtime fixes.
- The 106 files under `portal/`, `fcgportal/` and `auth/` were hashed only for preservation. No portal application, records or credentials were audited or altered. PHPMailer library version metadata was checked because the public mailer uses its existing autoloader.
- No staging or DirectAdmin access was supplied or used in this audit. Isolated local PHP servers and private synthetic SMTP fixtures supplied the test environment. Root and chatbot `.htaccess` files and private SMTP configuration were preserved.

## System and endpoint inventory

| Component | Entry points / dependencies |
|---|---|
| Public pages | All 47 routes and source filenames are in `inventory-baseline.json`; 45 canonical URLs are in the sitemap. Node scripts generate homepage, projects, booking, estimators, support and SEO/assets. |
| Shared enquiry API | `GET /chatbot/api.php`: private session/CSRF/date/upload capabilities. `POST`: quotation, booking or support with review, submit and status; support also has upload/removeUpload. No customer-data download endpoint. |
| Questions / prices / assistant | Public `quotation.json`, `booking.json`, `support.json`, `estimator-pricing.json`, approved knowledge JSON and its hashed bundle; rule engine, lazy widget and form ES modules. No external AI inference service. |
| Backend helpers | `server.php`, `quotation-server.php`, `booking-server.php`, `estimator-server.php`, `support-server.php`; intended to be denied direct HTTP access. Private configuration/storage must be outside the public root. |
| Upload cleanup | `chatbot/support-cleanup.php`, CLI only; host cron required. PHP GD/Fileinfo and private writable storage are dependencies for accepted uploads. |
| Email transport | PHPMailer 6.12.0 in the existing vendor tree; no portal bootstrap/database. Production host, encryption, sender, login and private configuration are hosting dependencies; their values are not included here. |
| External form transport | Existing FormSubmit for General/Support/Accounts/Admin and VoIP application; catalogue uses its AJAX endpoint. Activation, provider filtering/attachment handling and delivery require external verification. |
| Other external actions | WhatsApp, mailto, tel, official software vendors, live project sites, social/review links and Apollo tracker. OS actions/transactions were not completed. |
| Boundaries | Client portal/auth and FCG Cloud are separate applications excluded from modification. Portal library reuse does not authorise portal/customer-data access. |
| Build/test dependencies | Locked PostCSS, Lighthouse, Playwright and axe development packages; no new production JavaScript dependency. Root/chatbot `.htaccess`, hosting server and Cloudflare provide caching/HTTPS/HTTP restrictions. |

## Test status and evidence limits

**PASS** means the stated test actually succeeded. **FAIL** means a reproduced defect or unmet measured requirement. **BLOCKED** means access, infrastructure or an external prerequisite prevented verification. **NOT TESTED** means that particular test/instance was not executed. A local PASS does not establish a production PASS.

The [control inventory](docs/audit-2026-10-18/public-actions.json) records a status and evidence for every collected anchor, button and summary. Destination checks establish HTTP/fragment validity, not receipt of messages or completion of a purchase. Repeated button instances are not automatically marked passed merely because a shared action family passed. Hidden controls and unexercised instances remain NOT TESTED. External and OS actions remain BLOCKED where they would require sending a message, placing a call, authenticating or completing a transaction.

## Confirmed defects and retests

| ID | Priority | Reproduction / impact | Correction | Local retest |
|---|---|---|---|---|
| QA-01 | P1 | Pricing lookup failure during estimator handover rejected an already mounted quotation form; reopening mounted a second form and lost the pending handover. | Keep one mounted UI and the original transfer in memory; offer an explicit retry that restores estimate and contact details. | PASS: one UI before/after retry; original email and configuration restored. |
| QA-02 | P2 security | An inert HTML marker entered as a VoIP company name became an HTML element in the review. No remotely supplied attack source was established. | Escape review values as text before constructing review HTML. | PASS: markup remains literal text; no injected element. |
| QA-03 | P2 | Clicking a VoIP add-on checked its checkbox but left the selected-services array empty; native choices were also unavailable to keyboard focus. | Use the native change event and checked state once; retain visually hidden, focusable choices and visible focus outlines. | PASS: pointer selection and keyboard deselection agree with submitted data. |
| QA-04 | P2 | Repeated VoIP submit calls produced two provider navigations. | Guard in-flight submission; restore controls on a caught failure or back/forward-cache return. | PASS: repeated calls produce one navigation in a safe form-submit double. Provider delivery deduplication is still unverified. |
| QA-05 | P2 | Opening a URL containing `submitted` displayed an acceptance/review claim without server evidence. | Display a neutral status-check screen and identify the reference as a browser tracking reference. | PASS: forged return URLs cannot claim verified acceptance or mailbox delivery. |
| QA-06 | P1 | Catalogue provider returned HTTP 200 with `success:false`; the page still showed success and erased customer details/basket. | Use the [documented AJAX endpoint](https://formsubmit.co/ajax-documentation), require explicit success, bound the request timeout, block in-flight double-clicks and preserve data on errors. | PASS: provider rejection leaves the customer and basket intact and restores the button. |
| QA-07 | P2 | Catalogue mobile theme control was positioned outside the 390px viewport. | Keep theme/menu controls in the shared navigation layout. | PASS: bounds and theme interaction at 320, 390, 540 and 768px; alias route also checked. |
| QA-08 | P2 | “Tell me about Future Creative Group” returned an unknown-information fallback despite approved company facts. | Add precise company-name question variants to the existing intent data. | PASS: approved company description returned. |
| QA-09 | P2 | “Software development” returned device repair questions. | Add an approved software-scope FAQ using the existing IT service/quotation information. | PASS: software scope and quotation guidance; no repair-device question. |
| QA-10 | P2 | Unsupported vehicle camera cost questions returned general CCTV package prices. | Match unsupported camera categories and gate/fibre availability before generic pricing. | PASS: vehicle/PTZ/Wi-Fi camera, gate and fibre questions return verified-information/availability guidance without package prices. |
| QA-11 | P2 | With JavaScript disabled, customers could select Sales/Support/Accounts/Admin while the native action still sent to General Enquiries. | Enable those choices only with the routing handler; explain the general fallback and provide direct sales/department contacts without JavaScript. | PASS: no-JS destination and disabled choices asserted; normal five-department routing retested. |
| QA-12 | P2 | Visual inspection showed VoIP light-theme hero/review headings on hard-coded dark gradients. | Use light-theme hero/card surfaces while retaining the existing layout and dark theme. | PASS: final screenshot review and large-heading contrast checks. |
| QA-13 | P2 | The normal build regenerated seven project pages from a footer template without their existing Remote Support links. | Preserve the link in the shared footer template and assert it in portfolio checks. | PASS: all original anchor occurrences preserved after repeated builds; full regression rerun. |

Evidence: [original six failing regressions](docs/audit-2026-10-18/reliability-before.json), [mobile control reproduction](docs/audit-2026-10-18/nav-before.json), [original assistant topic responses](docs/audit-2026-10-18/assistant-topics-before.json), [no-JS reproduction](docs/audit-2026-10-18/nojs-before.json), [lost footer links](docs/audit-2026-10-18/preservation-before-footer-fix.json), and final suite logs/results below. Before/after light-theme screenshots were visually reviewed; the final image is in the visual evidence directory. Source changes are listed in [changes.json](docs/audit-2026-10-18/changes.json). No P0 defect was confirmed in the tested public scope; this is not a guarantee that none exists.

## Feature test matrix

| Feature | Test performed | Result | Evidence / practical limit |
|---|---|---|---|
| Public pages / images | Every inventoried route at 320 and 1440px; HTTP, loaded images, overflow, application errors. | PASS | Final public-smoke report; 47 routes × 2 widths. |
| Shared navigation | Mobile open/Escape, theme change/restore, contact-menu destinations on all applicable pages; unique public destination/fragment requests. | PASS | Final public-actions report; the thank-you page is standalone and the Fanvil package URL intentionally redirects to the catalogue. |
| Buttons / links | Catalogue filters, sort, comparison, gallery, quantities, remove, modal Escape; homepage/project actions, form review/edit/cancel/send, estimator actions and assistant actions. | PASS | Feature-specific suites plus the per-instance control inventory. Unexercised instances are explicitly NOT TESTED. |
| Contact form frontend | Required/invalid fields, department selection, native field visibility and original destinations. | PASS | Homepage and quotation browser checks. Sales uses the shared API; the other departments retain FormSubmit. |
| Non-sales contact backend / inbox | Real FormSubmit processing, destination activation, provider spam controls, backend errors and final receipt. | BLOCKED | No live messages sent. Routing checks do not verify provider or mailbox delivery. |
| Quotation | All 13 published services through review, explicit confirmation, SMTP DATA, service/reference content, uniqueness and repeated submission. Multiple services and edited details also tested. | PASS | Synthetic SMTP sink; API and browser tests include malformed fields, unsupported service/source, escaped HTML and rejection/retry/uncertain outcomes. |
| Virtual Assistant | Approved services/projects, company facts, prices/expiry, languages, launch/restart/Escape, session capture and editable quotation handover. Unsupported services/prices tested. | PASS | Rule-based engine and quotation browser tests; 10 welcome actions preserved. No paid AI service. |
| Consultation / assessment | All five booking types; onsite address rules, remote fields, dates, alternative date, contact validation, summaries, source, references and confirmation. | PASS | Each type generated sink mail and opted-in acknowledgement. Status remains Request Received, pending staff confirmation. |
| Website estimator | Six website types; verified bases, inclusions, excess/missing rates, multiple options, recurring/VAT rules, currency and repeated edits. | PASS | JS/PHP calculation parity and invalid/expired fixtures; browser quotation transfer preserves contacts through configuration edits. |
| CCTV estimator | 4/8/16/32-channel options, IP/analogue compatibility, capacity, storage/cabling/labour uncertainty, solar PT features and assessment flags. | PASS | Unverified Wi-Fi-only/vehicle/PTZ products are not sold as approved estimator options. Missing rates require a custom quotation. |
| Estimator integrations | Website and CCTV → quotation → confirmation → sink mail; CCTV → onsite booking. Tampered totals and changed pricing revision. | PASS | Full configuration/source/reference verified; server recalculates and requires review after pricing changes. Estimates remain nonbinding. |
| Remote support | All 13 categories reviewed; contact/device/OS/urgency validation, review/edit/cancel, submit, reference, mail and optional acknowledgement. | PASS | Support sink tests; default published support recipient, private override and approved sales fallback tested. Actual support inbox remains unverified. |
| Support attachments | Complete inert one-page PDF, PNG, JPG/JPEG, WebP; type spoof, dangerous names, oversized/active/unsupported files; private access, session ownership, quotas, remove, expiry and accepted/deduplicated cleanup. | PASS | Only inert fixtures were used. Image re-encoding and conservative PDF checks are not a full antivirus/sandbox guarantee. Hosting cleanup schedule is BLOCKED. |
| Support software | Official vendor pages, approval gating, visible consent/security notices, no auto-download/install. | PASS | [UltraViewer permits free basic commercial use](https://www.ultraviewer.net/en/200000177-use-the-free-version-of-ultraviewer-for-commercial-purposes-the-differences-between-free-and-paid-versions.html); its download is Windows-only. [AnyDesk technician licensing](https://support.anydesk.com/docs/how-does-the-anydesk-licensing-model-work) remains unconfirmed: its button is intentionally BLOCKED. |
| Catalogue / VoIP provider submission | Synthetic rejection and duplicate-navigation tests; UI actions and review escaping. | PASS | No real application, identity document, payment or order was sent. External acceptance, provider attachment handling and mailbox receipt remain BLOCKED. |
| Projects / lightbox | All seven portfolio routes at five widths; filters, gallery arrows/close/focus, project destinations, no-JS content. | PASS | 35 layouts and four scoped axe audits. Live external project sites checked read-only; no transactions or changes. |
| Branding / responsive layout | Homepage/detail pages at five widths; form, estimator and support states; dark/light screenshots and scoped accessibility checks. | PASS | Emulated Chromium. Physical phones, iOS Safari, assistive-technology user testing and every visual pixel: NOT TESTED. |
| SEO | Titles/descriptions, canonical, JSON-LD contracts, robots, sitemap, headings, image metadata and references; seven mobile service FAQs and catalogue schema. | PASS | 47 pages / 45 sitemap URLs. Live canonical redirect samples pass without loops; Google Rich Results/Search Console indexing is NOT TESTED. |
| FCG Cloud | Four product/login destinations plus domain/portal content checked read-only. | FAIL | Four HTTP 404s; both domains display suspension notices despite HTTP 200. Correct URLs/restoration BLOCKED on owner action. |
| Protected portal | Existing links retained; protected-file preservation verified. | PASS | Authenticated application behavior deliberately NOT TESTED; no portal work authorized. |

## Email audit

The PHP mailer enforces an approved company sender, uses PHPMailer with encrypted SMTP outside explicit localhost test mode, sets Reply-To from validated customer details, and suppresses debug/credential output. External private configuration and the existing PHPMailer autoloader were preserved. The public API uses a reviewed snapshot and random references; hash-based duplicate reservations prevent repeat primary sends. Unknown SMTP DATA outcomes produce status-check guidance rather than automatic resending.

| Source | Application / generation | SMTP acceptance | Mailbox delivery |
|---|---|---|---|
| Manual quotation — all 13 services | PASS locally | PASS by synthetic sink | BLOCKED live |
| Assistant quotation | PASS locally; captured/editable requirements and source | PASS by synthetic sink | BLOCKED live |
| Online/telephone/project consultation | PASS locally | PASS by synthetic sink | BLOCKED live |
| Onsite assessment / technical survey | PASS locally | PASS by synthetic sink | BLOCKED live |
| Website / CCTV estimator enquiry | PASS locally | PASS by synthetic sink | BLOCKED live |
| Remote support | PASS locally | PASS by synthetic sink | BLOCKED live |
| Booking/support acknowledgements | PASS / PASS locally; name/reference/service/summary and failure behavior checked | PASS / PASS by sink; primary request is not resent on acknowledgement failure | BLOCKED live |
| Other contact departments, catalogue, VoIP signup | Frontend/routing and controlled doubles only | BLOCKED external provider | BLOCKED live |

Sales enquiries in the shared handler target `sales@futurecreativegroup.co.za`. Support's configurable published mailbox and explicit blank-configuration sales fallback were tested. Recipient, sender, Reply-To, subject, source, timestamp/reference, escaped synthetic customer content and branded HTML/plain text were checked in the sink fixtures. No automatic official quotation is issued. A normal quotation acknowledgement is not implemented and was not added.

**No production SMTP send was attempted.** A live API session being available does not prove SMTP login, acceptance or inbox receipt. Customer acknowledgement “accepted” in tests means the sink accepted it, not that a recipient read or received it. FormSubmit acknowledgement configuration is not evidence of delivery.

## Security audit

| Area | Result | Verification / remaining risk |
|---|---|---|
| CSRF, same-origin, honeypot, minimum completion time, method/content-size/type checks | PASS locally | Safe fixture requests and existing API negative tests. No disruptive live testing. |
| Server validation / escaping / recipient restrictions | PASS locally | Invalid names/email/phone/services, tampering and synthetic HTML; QA-02 closes the separate VoIP DOM insertion. |
| Duplicate, retry, status, rate limits | PASS locally | Repeated/concurrent requests, retryable SMTP failure, uncertain DATA, independent review tokens and private hash-only state. External FormSubmit deduplication remains BLOCKED. |
| Upload boundary | PASS locally | Opaque session tokens, independent MIME checks, image re-encoding, conservative PDFs, private path/quota/expiry controls. Not a malware scan or universal PDF sanitizer. |
| Public database / SQL injection | Not applicable to these handlers | No SQL/database connection in the public enquiry stack. Portal/database internals deliberately NOT TESTED. |
| Credentials / payload packaging | PASS | Public allowlist excludes private settings, portal, source, tests, backups and configuration examples; configured password values checked only in memory. |
| npm dependencies | PASS | `npm audit --json`: zero reported advisories for the locked 122-package development dependency graph at audit time. No npm production framework is shipped. |
| PHPMailer dependency | PASS for checked local version | 6.12.0 is outside all 14 affected ranges returned by [Packagist's advisory API](https://packagist.org/api/security-advisories/?packages%5B%5D=phpmailer/phpmailer). This is not a full portal Composer audit or a production-library version check. |
| Live session / cache | PASS for read-only GET | Secure + HttpOnly + SameSite=Strict; `/chatbot/` cookie path; API Cache-Control no-store/no-cache/must-revalidate and Cloudflare DYNAMIC. CSRF values were not retained in evidence. |
| Live helper restrictions / static caching | FAIL against expected deployment policy | `chatbot/server.php` returned empty HTTP 200 instead of the repository's deny rule. Several module/JSON responses had no explicit origin Cache-Control; no source disclosure was observed. Host must confirm nested `.htaccess` enforcement and merge existing handlers safely. |
| HTTPS / origin certificate validation | PASS for edge HTTPS; BLOCKED for origin verification | HTTP redirects to HTTPS; Cloudflare setting is `full`, not `strict`. Do not change it until the hosting origin certificate has been checked. |

Static public pages lacked CSP/HSTS headers in the sampled responses. These are follow-up hardening items, not proof of exploitation. A global CSP/HSTS change was not applied blindly across the excluded portal and cloud systems. No secrets, real enquiry records or raw production SMTP errors are included here.

## Cloudflare and hosting review

[Read-only settings](docs/audit-2026-10-18/cloudflare-readonly.json): active Free Website plan; HTTPS, Brotli, HTTP/2 and HTTP/3 enabled; Rocket Loader and development mode disabled; browser TTL 14,400 seconds; no Page Rules or custom cache ruleset listed. No settings or DNS/MX/SPF/DKIM/DMARC records were changed.

All 47 public routes returned HTTP 200 using an identified read-only audit client. A default Python client received Cloudflare 403 responses; the browser/search observer can also differ. This establishes client-dependent access, not the particular blocking rule or an outage for every visitor. Live forms have not been proven through that layer. [Redirect samples](docs/audit-2026-10-18/live-redirects.json) cover HTTP/apex/www, directory slash and `index.html`, without loops; HTTP apex currently takes two redirects.

The live read-only API reports attachment processing available, 2 MiB per file, 6 MiB combined, three files and 30-minute retention. Production PHP/Apache settings, write permissions, scheduled cleanup, SMTP, logs and post-deployment form behavior still require hosting access. The cleanup command must run from CLI on hosting; its HTTP endpoint is not a scheduler.

[Sampled live static headers](docs/audit-2026-10-18/live-static-headers.json) return usable JavaScript, CSS and JSON MIME types. That check does not establish a completed live browser enquiry. Confirm trusted client-IP restoration on hosting before assuming production per-IP rate budgets behave the same as localhost; do not blindly trust visitor-supplied forwarded headers.

## Error handling and resilience

| Failure | Result | Evidence / limit |
|---|---|---|
| SMTP rejection / lost DATA response / acknowledgement failure | PASS | API and browser sink fixtures preserve inputs, keep stable references, offer safe retry/status and avoid repeat primary sends. |
| Unavailable quote stylesheet | PASS | Temporary CSS failure and retry preserve customer fields. |
| Missing estimator pricing during quotation handover | PASS | QA-01 regression: one form, retained transfer, explicit retry. |
| Missing/invalid/expired pricing / incompatible CCTV selection | PASS | Pure JS/PHP and API tests reject invalid data or withhold prices/inclusions; no invented zero-cost extras. |
| Upload failure, session ownership and expiry | PASS | Rejection/removal/retry and retained fields; expired files cannot become a new accepted request. |
| Session / CSRF / review binding | PASS for tested invalid tokens and changed snapshots | Invalid-CSRF and modified review snapshots are rejected. Review time-expiry enforcement was reviewed in code; a clock-expiry end-to-end browser test and production long-idle recovery are NOT TESTED. |
| Unknown assistant question / unsupported service | PASS | Verified fallback or availability enquiry, with no invented price. |
| JavaScript unavailable | PASS for tested fallbacks | Portfolio remains readable; booking/support explanatory alternatives and disabled inactive submits checked where covered. Homepage permits only clearly identified General Enquiries without JavaScript and supplies direct sales contacts. Backend FormSubmit behavior is BLOCKED. |
| Real network timeouts / browser shutdown during external sends | NOT TESTED end to end | Shared POST and catalogue/upload calls are bounded and use cautious error text; provider processing after a lost connection cannot be verified locally. |

## Performance audit

These are **localhost lab measurements**, not production or field results. Lighthouse used separate cold headless Edge processes, mobile simulated throttling and desktop preset. Homepage values use three-run medians; other pages use single runs. No competing browser suite ran during measurements. Local PHP does not reproduce DirectAdmin compression, CDN geography or production latency. Scores vary between runs.

| Page | Mode | Score before → after | LCP seconds before → after | TBT ms before → after | CLS after | Target result (lab) |
|---|---|---|---|---|---|---|
| home | mobile | 84 → 86 | 3.164 → 3.166 | 311 → 262 | <0.00001 | FAIL: score, LCP |
| home | desktop | 99 → 100 | 0.792 → 0.755 | 57 → 30 | <0.00001 | PASS |
| booking | mobile | 91 → 92 | 3.090 → 3.086 | 42 → 7 | 0.0000 | FAIL: LCP |
| booking | desktop | 100 → 100 | 0.673 → 0.670 | 0 → 14 | 0.0000 | PASS |
| estimator | mobile | NOT TESTED → 92 | NOT TESTED → 3.085 | NOT TESTED → 12 | 0.0000 | FAIL: LCP |
| estimator | desktop | NOT TESTED → 99 | NOT TESTED → 0.756 | NOT TESTED → 2 | 0.0391 | PASS |
| support | mobile | NOT TESTED → 93 | NOT TESTED → 2.861 | NOT TESTED → 0 | 0.0000 | FAIL: LCP |
| support | desktop | NOT TESTED → 100 | NOT TESTED → 0.631 | NOT TESTED → 0 | 0.0000 | PASS |

| Page / mode | FCP ms | Simulated TTFB ms / local server response ms | Transfer KiB | Requests | JS execution ms |
|---|---|---|---|---|---|
| home / mobile | 2266 | 455 / 2 | 308.8 | 21 | 96.4 |
| home / desktop | 516 | 125 / 2 | 430.0 | 25 | 26.0 |
| booking / mobile | 2186 | 454 / 1 | 306.1 | 19 | 124.9 |
| booking / desktop | 510 | 123 / 1 | 320.4 | 20 | 33.1 |
| estimator / mobile | 2110 | 453 / 2 | 328.4 | 17 | 143.2 |
| estimator / desktop | 652 | 123 / 1 | 328.4 | 17 | 112.4 |
| support / mobile | 2111 | 454 / 1 | 283.9 | 16 | 65.2 |
| support / desktop | 475 | 124 / 1 | 298.2 | 17 | 19.9 |

Full numbers, run counts and scope: [performance-comparison.json](docs/audit-2026-10-18/performance-comparison.json). TTFB above is Lighthouse's simulated metric, not a measured production server response. Homepage mobile LCP remains above target and its score remains below 90. Desktop targets pass. Small score changes may be ordinary run variation; no production improvement is asserted.

The existing render-blocking homepage CSS remains the main measured LCP opportunity (about 650ms estimated savings in the baseline insight). Off-screen project reveal registration was deferred until scrolling, preserving visible content and navigation. Measurement results, including any remaining target misses, are reported above without attributing normal run variance to a guaranteed improvement. No content or interactive feature was removed to raise a score.

**Field INP: BLOCKED.** PageSpeed's public request returned HTTP 429 and no CrUX field sample. Lab TBT is not field INP; [Web Vitals guidance distinguishes field and lab measurement](https://web.dev/articles/vitals). No real-user INP or production performance score is claimed. Targets are LCP ≤2.5s, CLS ≤0.1, mobile score 90+, desktop 95+; unmet targets remain follow-up work.

## Automated regression results

| Suite | Result | Evidence |
|---|---|---|
| check | PASS | [command log](docs/audit-2026-10-18/final/check/command.log) |
| chatbot-quotation | PASS | [command log](docs/audit-2026-10-18/final/chatbot-quotation/command.log) |
| booking | PASS | [command log](docs/audit-2026-10-18/final/booking/command.log) |
| estimator-api | PASS | [command log](docs/audit-2026-10-18/final/estimator-api/command.log) |
| support-api | PASS | [command log](docs/audit-2026-10-18/final/support-api/command.log) |
| support-browser | PASS | [command log](docs/audit-2026-10-18/final/support-browser/command.log) |
| estimator-browser | PASS | [command log](docs/audit-2026-10-18/final/estimator-browser/command.log) |
| homepage | PASS | [command log](docs/audit-2026-10-18/final/homepage/command.log) |
| portfolio | PASS | [command log](docs/audit-2026-10-18/final/portfolio/command.log) |
| performance | PASS | [command log](docs/audit-2026-10-18/final/performance/command.log) |
| public-smoke | PASS | [command log](docs/audit-2026-10-18/final/public-smoke/command.log) |
| audit-reliability | PASS | [command log](docs/audit-2026-10-18/final/audit-reliability/command.log) |
| public-actions | PASS | [command log](docs/audit-2026-10-18/final/public-actions/command.log) |

Control inventory: 4,918 collected instances — 3,613 PASS, 855 BLOCKED, 367 NOT TESTED, 83 FAIL. Counts include repeated and hidden instances; NOT TESTED instances are not claimed as passing. External destinations remain subject to the separate FAIL/BLOCKED findings.

The pre-fix run passed all 11 existing suites; the added reproduction tests revealed gaps in that coverage. The final run includes the added reliability and all-page control suites, expanded all-service SMTP checks and a complete positive PDF fixture. Browser console/page/application HTTP errors are asserted by the relevant suites. Existing Apollo localhost HTTP 400 warnings are recorded separately and do not demonstrate that its production analytics integration works.

An additional [focused quotation boundary run](docs/audit-2026-10-18/quotation-bounds/command.log) passed missing name/service, malformed phone and excessive requirement-length cases, then repeated the isolated SMTP/reference checks. No live email was sent.

## Changes made

- `assets/quotation-form.mjs`: preserve and retry a failed estimate handover without remounting.
- `src/quote-form.html` and `assets/enquiry.js`: prevent wrong-department selection without JavaScript and explain direct contact alternatives.
- `src/site-footer.html`: preserve the existing support action through project regeneration; portfolio checker now enforces it.
- `voip-signup.html`: review escaping, add-on/native keyboard behavior, submission guard, neutral return status, keyboard-operable review edit buttons.
- `phone-catalogue/index.html`: truthful provider-response handling, AJAX destination/timeout/in-flight guard, retained error data and mobile navigation positioning.
- `chatbot/knowledge/intents.json` and `faq.json`: correct three reproduced intent/availability gaps using existing approved information. Bundled knowledge regenerated.
- `assets/portfolio.js`: defer decorative off-screen reveal setup; normal-motion scroll behavior retested.
- Public module/script references and relevant build sources use `20261018-qa1` so corrected code can refresh. HTML, CSS bundles, sitemap/state and the knowledge bundle were regenerated; these are the bulk of mechanically modified files.
- Tests added: `test-audit-reliability.mjs`, `test-public-actions.mjs`; quotation/chatbot/support tests expanded. `npm run test:audit` added. Performance runner now accepts estimator/support routes. `package-audit.py` prepares an allowlisted public ZIP.
- No SMTP credential, backend recipient policy, portal/auth file, root/chatbot `.htaccess`, DNS record or FCG Cloud file was changed. No new homepage section was added.

The [change manifest](docs/audit-2026-10-18/changes.json) records every modified/added/removed file and protected-file verification. [Reproduction/run instructions](docs/audit-2026-10-18/README.md) explain the environment and evidence locations.

## Remaining actions and release gate

1. **P1 external / FAIL:** FCG Cloud account owner must resolve the suspension and verify hosting/email/domain/login destinations. Existing links were preserved because substituting an unrelated provider or guessed address would be unsafe.
2. **BLOCKED:** Have the hosting/mail administrator verify the configured sales/support inboxes and perform a controlled, explicitly authorised test of each live enquiry source and opted-in acknowledgement. Record application acceptance, SMTP acceptance and actual mailbox receipt separately.
3. **BLOCKED:** Confirm DirectAdmin PHP, PHPMailer, GD/Fileinfo, private writable storage, scheduled `support-cleanup.php` every five minutes, and the actual `.htaccess`/cache behavior. Preserve live PHP handler directives when merging the ZIP's rules. Do not upload the repository, audit evidence or private settings into `public_html`.
4. **BLOCKED:** Confirm the FCG technician's AnyDesk commercial licence before enabling that download action. UltraViewer remains the currently enabled approved vendor download.
5. **NOT TESTED:** Physical devices/Safari, screen-reader user testing, every unexercised button instance, provider-side contact/catalogue/VoIP failures and uploads, production logs and Google Search Console/Rich Results.
6. Review the prepared ZIP and deploy with a hosting rollback backup. The audit did not deploy it. After deployment, smoke-test the critical pages, navigation, cache versions, helper restrictions and enquiry journeys; only send approved synthetic enquiries to controlled recipients.
7. Re-measure production performance, resolve remaining mobile LCP/TBT work and obtain representative field INP data. Verify the origin certificate before considering Full (strict) TLS or broader security-header changes.

Prepared public update: `hosting-upload-2026-10-18/fcg-audited-public-update-2026-10-18.zip` — 222 files, 3,082,173 bytes. SHA-256: `c65cdc3c90f511ab1b445507b0902fa8423ef04f0c6639f1e9b56b98d5949461`. [DirectAdmin instructions](docs/audit-deployment-2026-10-18.md). Archive integrity, runtime import closure, file hashes, protected-path exclusions and configured-password leak checks passed. Deployment is BLOCKED/unverified; the ZIP does not contain the portal, private SMTP settings or audit evidence.

Local correction and test evidence are complete only to the stated scope. Outstanding external failures, unverified live mail and the undeployed audit update mean **NOT YET VERIFIED AS PRODUCTION-READY** remains the release decision.
