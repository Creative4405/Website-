# FCG website release-readiness audit — 19 October 2026

**Release decision: HOLD — NOT VERIFIED AS PRODUCTION-READY. No deployment was performed.**

This is the status update to the 18 October full audit. Live enquiry delivery has now been verified with authorised synthetic submissions. FCG Cloud remains suspended, four service destinations still return 404, hosting rollback/storage evidence is incomplete, scheduled cleanup is missing, and physical-device results are outstanding. The prepared public candidate is reviewable but must not be deployed until the release gates pass.

All dates use Africa/Johannesburg (UTC+02:00). Evidence timestamps near 22:xx UTC on 18 October are after midnight on 19 October locally. Live delivery tests exercised the existing production build, whose runtime still matches the pre-audit `20261017-rs1` source. They do not validate deployment of either audited candidate.

## Status matrix

| Area | Status | Evidence / remaining work |
|---|---|---|
| October 18 production ZIP integrity | PASS | 222 files; CRC, SHA-256 and manifest/workspace comparisons passed before edits |
| Local rollback archive | PASS, local scope only | 409 archived public/source files match their recorded hashes; CRC valid; 31 historical .bak/.backup copies intentionally excluded |
| Current production rollback backup and restore access | BLOCKED | No hosting backup has been inspected or restore procedure exercised on the host |
| Five live request submissions | PASS | Real HTTPS review/confirm, SMTP transport and actual primary receipt checked as described below |
| Sales mailbox receipt | PASS | Four primary messages and two acknowledgements matched exact references in INBOX using read-only TLS IMAP |
| Support primary/attachment receipt | PASS, user verified | User confirmed the specific primary support reference and synthetic PNG; independent support IMAP was not available |
| Production assistant/form UI through final submit | NOT TESTED independently end to end | Production submissions used the real API; assistant source was exercised as quotation data. Local browser suite covers visible workflows; no extra live sends were made beyond the five-request limit |
| Both FCG Cloud domains | FAIL | HTTP 200 bodies contain hosting suspension notices, not working services |
| Four FCG Cloud service routes | FAIL | /hosting, /email-hosting, /domains and /client-login return 404; links preserved |
| Other checked public/external URLs | PASS for HTTP reachability | 66 HEAD requests: 62 returned 200, four returned 404. A 200 does not prove an external service works |
| Production helper access restrictions | FAIL | server.php, estimator-server.php, support-server.php and config.example.php returned empty 200; no source/secrets observed. Cleanup returned 403 |
| Candidate PHP helper guards | PASS locally | Five helpers now deny direct web execution even without .htaccess; 18 GET/HEAD/POST helper/cleanup checks passed, API includes still work |
| API session/cache policy | PASS for observed responses | GET no-store/no-cache, Cloudflare DYNAMIC; Secure, HttpOnly, SameSite=Strict cookies |
| SMTP authentication / existing PHPMailer | PASS for current deployment | Validated TLS SMTP authentication and real production sends succeeded |
| PHP exact version/extensions/limits | BLOCKED, partial functional PASS | API and small PNG upload work. Web/CLI version, zlib and effective full-size limits still require host evidence |
| Private storage/path/permissions/quota | BLOCKED | API accepted a synthetic PNG; no host filesystem inspection, public-alias or quota proof |
| Scheduled cleanup | FAIL | Authenticated DirectAdmin Cron Jobs page shows zero jobs / ?No items to show?; expiry deletion is not scheduled there |
| Expired fixture removal / cleanup execution | BLOCKED | No verified manual execution, run log or physical deletion evidence |
| Cloudflare configuration | PASS for read-only inspection | Active zone, HTTPS/Brotli/HTTP2/3 on; Rocket Loader/development mode off; no custom cache/Page Rules observed; no changes made |
| Origin certificate | PASS for tested hostname | TLS 1.3 certificate handshake validates www.futurecreativegroup.co.za; expires 13 December 2026. Full (strict) was not enabled; other names/host policy remain unchecked |
| Mobile homepage LCP <2.5 s | FAIL | Candidate local median 2.96 s, improved from 3.16 s |
| Mobile homepage performance score >=90 | FAIL | Candidate median 89, baseline 87 |
| Desktop performance and CLS | PASS locally | Desktop score 100; CLS well below 0.1 in the measured runs |
| Production field INP | NOT TESTED | No current real-user dataset was verified; lab TBT is not INP |
| Physical iPhone / Safari | NOT TESTED | iPhone is available; user acknowledged the checklist, but model/iOS/results have not been provided |
| Physical Android | NOT TESTED | User reports only an iPhone available |
| Post-deployment smoke tests | NOT TESTED | Deployment withheld; must be repeated against the actual deployed candidate |

PASS denotes the specific verified scope, not overall release approval. BLOCKED requires hosting access/evidence or external recovery. NOT TESTED is not a pass.

## Release package and rollback

The immutable October 18 ZIP SHA-256 remains `c65cdc3c90f511ab1b445507b0902fa8423ef04f0c6639f1e9b56b98d5949461`. The local pre-audit rollback SHA-256 is `db0aed1b43f16c4f77eceb568b4550e329ce20e8f32d8b95452da84dddfb8882`. Its archive is valid for its documented development/public-source scope and must never be extracted wholesale into public_html. Neither archive substitutes for a fresh backup of the currently served hosting files.

New candidate: **`fcg-release-candidate-2026-10-19.zip`**, 3,101,640 bytes, 222 files. SHA-256: `25241a5c5f1523516ac6ba4b32762a06ce91178fc6b8a1a625060c656a163314`. It includes hidden root/chatbot rules and public runtime files, excludes portal/fcgportal/auth, private config, source, scripts, reports and backups, and requires the existing hosting PHPMailer autoloader. ZIP CRC, individual file hashes, module closure, protected-path exclusions and private-password leak checks passed. The candidate has not been deployed.

A fresh pre-readiness local snapshot is retained outside the public root at `C:/Users/admin/.codex/tmp/fcg-release-20261019/pre-readiness.zip`. Historical October 18 reports/releases remain unchanged. Follow [the dated deployment and rollback procedure](docs/deployment-release-readiness-2026-10-19.md); its hosting prerequisites are mandatory before any upload.

## Actual live email delivery

Correlation: `FCG-LIVE-QA-20261019-MVEENLTC`. Five synthetic requests went through the real production HTTPS API after review and explicit confirmation, using existing destinations. No appointment, customer order or remote connection was requested. Rate limits were respected; the quotation used the virtual-assistant source so it covered the shared quotation/assistant delivery path without a sixth primary send.

| Request | Status | Exact reference | Receipt evidence |
|---|---|---|---|
| Quotation / virtual assistant source | PASS | `FCG-ENQ-2026-A412053640D1F9820D4F4EE7023DE709` | Primary message in sales INBOX via IMAP |
| Consultation booking | PASS | `FCG-BKG-2026-10B2672CD25D9786DA0FA587EA270876` | Primary message in sales INBOX via IMAP |
| Website estimator | PASS | `FCG-ENQ-2026-25D7B7D1814E5EECBEE6EEE132A728E7` | Primary message in sales INBOX via IMAP |
| CCTV estimator | PASS | `FCG-ENQ-2026-456115E3F2A4A41952E5733499CAF721` | Primary message in sales INBOX via IMAP |
| Remote support | PASS | `FCG-SUP-2026-AA5A056F9C5DEFEAEEEFA27AABB8741E` | Primary and PNG confirmed by user in support; acknowledgement in sales via IMAP |

Read-only IMAP used validated TLS and BODY.PEEK. Only messages matching the synthetic correlation/reference terms were fetched, with no mailbox changes. Recorded evidence contains message IDs, UIDs, exact references and message hashes, not passwords or unrelated message bodies. Sales INBOX UIDs 2838/2839/2841/2842 are the four primary messages; 2840 and 2843 are booking/support acknowledgements. **The support acknowledgement in sales is not the primary support message.** The user separately confirmed its primary reference and PNG in support@; no forwarding rule or recipient setting was changed.

The first support review correctly rejected an unlisted synthetic device value. A later fixture read used Windows' default encoding and produced an invalid urgency value; the fixture was corrected to UTF-8/live schema before its single successful submit. These were test-fixture validation failures, not customer form defects. Two small synthetic PNG uploads were staged: one abandoned during validation and one attached to the accepted request. The abandoned fixture had a 30-minute expiry; actual physical deletion and cron execution remain unverified. The host must confirm removal and accepted-file cleanup.

See [submission results](docs/release-readiness-2026-10-19/live-delivery.json), [actual inbox receipts](docs/release-readiness-2026-10-19/actual-inbox-receipt.json), [SMTP preflight](docs/release-readiness-2026-10-19/mail-preflight.json) and [specific support receipt confirmation](docs/release-readiness-2026-10-19/support-receipt-confirmation.json). Final future deployment still requires new authorised smoke submissions and receipt checks. Legacy catalogue/department/VoIP FormSubmit provider delivery was not independently retested by these five API submissions.

## FCG Cloud and hosting investigation

Both https://fcgcloud.co.za/ and https://portal.fcgcloud.co.za/ returned the Webway suspension page. The four linked paths above returned 404. The account-specific cause cannot be established from a public notice; billing, account status and provider action require the authenticated hosting account/provider. No relevant suspension/invoice/ticket result was found in the connected Gmail search. Public DNS resolves both FCG Cloud domains to 102.208.231.35, while the working company mail/hosting server uses 102.208.231.58. This identifies different endpoints, not a justified DNS replacement. The connected Cloudflare account returns no accessible matching fcgcloud.co.za zone. No replacement URLs, DNS records, recipient settings or Cloudflare configuration were guessed or changed.

The supplied DirectAdmin address is reachable. After the user manually selected DirectAdmin, screenshot-backed navigation allowed authenticated inspection of account futurec2 / futurecreativegroup.co.za. The dashboard reports 1.15 GB used of 3 GB and nine email accounts. The Cron Jobs view shows **zero jobs / ?No items to show?**, confirming that scheduled cleanup is missing in this account. The PHP Settings view opened, but its Add New Override defaults are not evidence of applied settings. Automatic approval review then stopped navigation to the observed PHP selector URL because it could not confidently verify the current browser URL; computer use ended for the turn and no further UI action was attempted. The separate unauthenticated HTTP request to the product URL redirects to Webway login. Actual hosting backup/restore, effective PHP web/CLI configuration, private storage and deletion still remain unverified. No hosting configuration was edited.

Cloudflare currently uses Full mode and a four-hour browser cache setting. The API session response is DYNAMIC/no-store; no custom cache/Page Rules were observed. The successful www origin certificate handshake is recorded without changing SSL mode or bypassing Cloudflare for website content. Trusted real-IP restoration and all protected-portal effects remain host checks. [Cloudflare Full (strict) documentation](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/) explains the additional certificate validation; it was not enabled by this work.

See [live probes](docs/release-readiness-2026-10-19/live-probes.json), [66-URL recheck](docs/release-readiness-2026-10-19/link-recheck.json), [runtime comparison](docs/release-readiness-2026-10-19/live-runtime-comparison.json), [Cloudflare settings](docs/release-readiness-2026-10-19/cloudflare-settings.json) and [hosting/TLS evidence](docs/release-readiness-2026-10-19/hosting-access.json) and [authenticated DirectAdmin findings](docs/release-readiness-2026-10-19/directadmin-prerequisites.json). The probe of /chatbot/remote-support.mjs was an unlinked diagnostic typo; the actual /assets/remote-support.mjs returned 200 and is recorded separately. It is not counted as a broken customer-facing link.

## Candidate changes, performance and preservation

The homepage now embeds one complete copy of its generated CSS at the original cascade position. Its CSS bytes/selectors/declarations remain unchanged; there is no delayed styling or JavaScript requirement. The render-blocking CSS request is removed. Partial critical-CSS/background loading and earlier-font-preload trials were not selected because they did not improve the measured result sufficiently. Larger HTML reduces reuse of a separate warm CSS cache entry, so real hosting compression and cold/warm visits still need checking. Other pages keep external cacheable stylesheets.

Repeated builds also exposed pre-existing duplicate navigation stylesheet links hidden inside restored performance markers. The builder now checks restored sources, and the optimizer keeps only the last navigation stylesheet occurrence, preserving its final cascade position. Two consecutive builds were checked for stable output and single navigation references. This removes 12,872 redundant CSS bytes on each of 23 public pages; this byte saving is not a production timing claim. [Navigation CSS byte evidence](docs/release-readiness-2026-10-19/navigation-css-savings.json) records the per-page comparison. PHP-level guards now deny direct execution of server.php, quotation-server.php, booking-server.php, estimator-server.php and support-server.php while allowing API/CLI includes. Host .htaccess restrictions, including config files, must still be verified after release.

| Local three-run medians | Baseline | Candidate |
|---|---:|---:|
| Mobile performance | 87 | 89 |
| Mobile LCP | 3.160 s | 2.962 s |
| Mobile FCP | 2.260 s | 2.188 s |
| Mobile TBT | 215 ms | 203 ms |
| Mobile transfer / requests | 316,170 B / 21 | 316,010 B / 20 |
| Desktop performance | 100 | 100 |
| Desktop LCP | 0.754 s | 0.646 s |

These are serial local Lighthouse/Edge lab results with simulated throttling, not production scores or field INP. Mobile LCP improved about 6.3% but the 2.5-second/90-score targets remain unmet. CPU timing varies between runs. [CSS performance guidance](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/CSS) and the measured render-blocking evidence informed the change. [Performance evidence](docs/release-readiness-2026-10-19/performance-comparison.json) binds the final homepage hash to the candidate.

All 15 final regression groups pass after the test expectation correction and final build. They cover static/SEO/calculation parity, helper denial, CSS equivalence in eight viewport/theme combinations and without JavaScript, quotation/assistant, booking, estimators, support/uploads, homepage/project layouts, lazy loading, 47-page smoke checks, public controls and the October 18 reliability cases. These local commands do not override the known external FAIL/BLOCKED statuses. An initial added CSS test failed only because its expected font fallback list omitted Manrope; visual comparisons already matched and the corrected test passed.

Protected portal/auth files: **106 unchanged**. Existing anchor destinations: **none removed**. Approved estimator prices, highlighted packages and support software/licence gates are unchanged. Existing services, projects, forms, assistant, buttons, portal links and pricing remain. [Preservation evidence](docs/release-readiness-2026-10-19/preservation.json), [changed files](docs/release-readiness-2026-10-19/changes.json), [final regression results](docs/release-readiness-2026-10-19/final-regression-results.json) and [build stability](docs/release-readiness-2026-10-19/build-stability.json) provide the review record.

## Work required to lift HOLD

1. Inspect the authenticated hosting account; capture and validate the actual current public_html rollback backup; verify safe restoration, staging/root paths and PHP handler preservation.
2. Resolve the FCG Cloud suspension with the account owner/provider and verify the four intended service routes. Retest customer destinations without guessing replacements.
3. Verify PHP web/CLI configuration, full-size upload limits, private storage permissions/quota and real-IP behavior. Configure the missing five-minute cleanup job using the verified PHP binary/private paths, execute it once and verify its scheduled run and physical deletion, including the synthetic fixture.
4. Complete physical iPhone Safari checks with model/iOS/results; record Android as NOT TESTED until hardware is available. Continue mobile LCP work and measure the real host's compression/cache behavior.
5. Deploy only after prerequisites are verified. Repeat the dated procedure's critical production smoke tests, actual primary/acknowledgement receipts, helper denial, upload deletion, external links, phone checks and logs. Update this status matrix with deployed hash/time and evidence.

The October 18 full report remains the detailed baseline. This update deliberately does not declare the website production-ready.
