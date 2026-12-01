# FCG post-deployment audit — 19 October 2026

**The approved online-ordering release is LIVE. Full production-readiness sign-off remains BLOCKED.** FCG Cloud still displays suspension notices, and the remaining verification items below must not be counted as passed. The owner has now confirmed the requested iPhone Safari checks as working; device details remain unspecified.

Live ordering: <https://www.futurecreativegroup.co.za/order-online/>. The deployment was publicly verified by **02:41 SAST on 19 October 2026**. This report supersedes earlier “not deployed” statements for the ordering release; the original October 18 audit and earlier readiness reports remain historical records.

## Release and rollback evidence

| Item | Verified value |
|---|---|
| Deployed archive | `fcg-online-ordering-candidate-2026-10-19-v2.zip` |
| Archive size / entries | 3,164,208 bytes / 231 public files |
| Release SHA-256 | `b67ec41bb71ccdbc7631df045007f188d66317288c93095c80ee80453b0651b4` |
| Catalogue revision | `14feb06b8ce77a31093bc246277dff816200e4b0731d0440a4c5954d35742d63` |
| Document root | `/home/futurec2/domains/futurecreativegroup.co.za/public_html` |
| Current-production backup | `fcg-production-before-ordering-20261019.zip`, created outside public_html, downloaded and CRC-checked; 194,100,878 bytes / 1,016 entries |
| Backup SHA-256 | `b74e5c43c04148369f220b6859e2cc6f5c84c1f615abf6ff30ad0287b9930d1c` |
| Private local backup | `C:/Users/admin/.codex/private/fcg-hosting-release-20261019/fcg-production-before-ordering-20261019.zip` |
| Release method | Explicitly owner-authorised in-place merge into the verified document root. DirectAdmin reported “Archive extracted successfully.” |

The manually uploaded archive was downloaded and its exact approved SHA-256, CRC and 231-entry count verified before extraction. The merge excluded portal/, fcgportal/, auth/, private configuration/state/uploads, dependencies, tooling and reports. Root hosting rules matched the approved release after newline normalisation. Existing PHPMailer vendor files were retained.

After deployment, the release ZIP was moved to the domain parent outside public_html. Cloudflare initially retained a cached copy; that **single URL** was purged. Its public URL then returned **404**. No DNS records were changed. A separate deployment record accompanies the original immutable ZIP; the build-time manifest's historical HOLD label is not the current deployment decision.

## Acceptance results

| Check | Status | Evidence and limits |
|---|---|---|
| Production backup integrity | PASS | Downloaded current-host archive, valid CRC and hash, hidden root/chatbot rules and retained portal dependencies present. |
| Actual rollback rehearsal | NOT TESTED | No production rollback was performed. Archive integrity is not a claim that restoration was rehearsed. |
| Public deployment | PASS | New homepage navigation/runtime and `/order-online/` served successfully; all 171 packaged non-HTML static files matched their release hashes over HTTPS. Cloudflare transforms HTML email links/analytics, so HTML response hashes were not treated as raw origin-file hashes. |
| Public page smoke tests | PASS | 96 route/width checks across 48 public pages at 320 and 1440 pixels: no application console/page errors, failed site responses, loaded broken images or horizontal overflow. |
| Ordering catalogue and themes | PASS | All six categories rendered with 3/4/13/11/11/10 entries, totalling 52. Additional 390/1440 light/dark captures had no overflow or page errors. These are Chromium tests. |
| Live ordering journey | PASS | Browser catalogue selection, two-item basket, contact/requirements, server review and single confirmed submission completed. R750 monthly support remained separate from enquiry-only email hosting; once-off/annual charges were not invented. |
| Actual order delivery | PASS | Primary request and customer acknowledgement both received in the controlled **sales@futurecreativegroup.co.za INBOX**, with matching reference, internal test marker, R750 monthly amount, pending email-hosting scope and catalogue revision. Verified by read-only IMAP, not SMTP acceptance alone. |
| Durable receipt / duplicate protection | PASS | Private order directory 0700; lock and receipt files 0600. Receipt recorded accepted status, one attempt and accepted acknowledgement, without raw customer text. A fresh session recovered the same accepted reference; a duplicate submit returned that reference. Exactly two corresponding inbox messages remained. |
| Quotation / assistant-source delivery | PASS | Fresh authorised post-deployment synthetic request reviewed/submitted; actual primary received in sales INBOX. The mail identifies the virtual-assistant source. |
| Consultation delivery | PASS | Fresh synthetic request and acknowledgement both received in sales INBOX. Test text explicitly requests no appointment or fulfilment. |
| Website / CCTV estimator delivery | PASS | Both fresh synthetic reviewed requests produced actual primary messages in sales INBOX. |
| Support upload / review / removal | PASS | Inert labelled PNG accepted, attachment present in reviewed summary, then explicitly removed through the existing API. No new support request was sent in this check. |
| Fresh support primary after deployment | NOT TESTED | Five authorised new submissions already used the intended hourly test allowance. It was not bypassed or reset. Earlier actual support primary and attachment were owner-confirmed for `FCG-SUP-2026-AA5A056F9C5DEFEAEEEFA27AABB8741E`; that is pre-deployment evidence. |
| Server-helper restrictions | PASS | All eight server/cleanup helpers rejected GET, HEAD and POST with HTTP 403: 24/24 requests. The obsolete public `config.example.php` was moved outside public_html and restricted to 0600; its former URL now returns 404. |
| Private configuration and state | PASS | Existing SMTP configuration and enquiry state file restricted to 0600; private state/upload/order directories 0700. Existing API remained functional after tightening. Configuration contents were not opened in DirectAdmin or included in the release. |
| Hosting PHP CLI and filesystem | PASS | Actual scheduled preflight: PHP 8.1.34 at `/opt/alt/php81/usr/bin/php`; OpenSSL, session, JSON, Fileinfo, GD and zlib; vendor autoloader; private locking/write/flush/fsync/atomic rename all verified. Live mail and image upload exercised web-PHP dependencies. |
| Independent web-PHP limits/version | BLOCKED | CLI reported upload_max_filesize 1G, post_max_size 8M and session lifetime 1440 seconds. These values are not independently verified as the web SAPI's exact settings. Live advertised support limits were 2 MiB/file, 3 files, 6 MiB total. |
| Scheduled support and order cleanup | PASS | Actual private logs showed successful scheduled invocation for both. Support output: files 0, bytes 0, deleted 0. Order output: expired receipts 0, orphan files 0. Permanent schedules verified as every five minutes and minute 17 hourly. Temporary every-minute order verification was restored to hourly. |
| Production expiry-fixture deletion | NOT TESTED | Successful invocation with no expired files does not prove fixture deletion. Expiry/concurrency logic passed the earlier isolated tests; live accepted receipts were not altered to force expiry. |
| Physical PHP session cleanup | NOT TESTED | Host session path/lifetime reported; actual physical garbage collection was not demonstrated. Logical review expiry remains implemented. |
| Cloudflare TLS and API behaviour | PASS | Both proxied origin hostnames passed normal certificate-chain and hostname validation. SSL mode strengthened from Full to **Full (strict)** and read back as strict/active with no validation errors. Homepage, ordering, API and portal remained HTTP 200 afterwards. Always Use HTTPS on; Brotli on; Rocket Loader off. API response no-store/no-cache, CF DYNAMIC; Secure, HttpOnly, SameSite=Strict session cookie. Portal landing no-store. |
| Static origin cache-header policy | BLOCKED | Sampled `.mjs` was compressed but CF DYNAMIC without an explicit Cache-Control header. The intended root-rule static max-age policy is not proven effective at that origin path. Cloudflare browser TTL is 14,400 seconds. No broad cache rule was introduced around enquiry or portal traffic. |
| Mobile homepage LCP, lab | PASS | Three cold Lighthouse 13.5.0 mobile runs: LCP 2342.38 / 2497.76 / 2336.28 ms; median **2342.38 ms**. Performance scores **96 / 96 / 97**. All meet the project's 2500 ms target, although one run has little margin. |
| Homepage render-blocking follow-up | PASS for sampled lab audit | Render-blocking insight estimated 0 ms FCP/LCP saving; only Cloudflare's email decoder appeared. Existing homepage CSS optimisation was preserved in the deployed release. No unsupported additional CSS removal was made. |
| Field Core Web Vitals / INP | NOT TESTED | Lighthouse results are not real-user 75th-percentile or interaction measurements. |
| FCG Cloud destinations | FAIL | Both `https://fcgcloud.co.za/` and `https://portal.fcgcloud.co.za/` still return suspension notices. HTTP 200 does not mean that service is operational. Existing destinations were preserved; no replacement URLs were guessed. |
| Existing FCG Cloud broken links | FAIL | Previously recorded `/hosting`, `/email-hosting`, `/domains` and `/client-login` destinations were rechecked and all still return 404. [Current link evidence](docs/post-deployment-2026-10-19/cloud-links.json). No destinations were guessed or replaced. |
| FCG Cloud restoration | BLOCKED | The connected Cloudflare account exposes no `fcgcloud.co.za` zone. Provider/account restoration and confirmed customer destinations remain required; changing the main website cannot resolve the suspended service. |
| Real iPhone Safari checklist | PASS ? user-confirmed | Owner replied ?all working? for the requested mobile menu/theme, basket add/edit/remove, order review, consultation date input and support attachment picker checks. No failures reported. Model and iOS version were not supplied; this is user-reported functional evidence, not an independent device capture. [Confirmation](docs/post-deployment-2026-10-19/iphone-user-confirmation.json). |
| Real Android | NOT TESTED | Hardware unavailable. Chromium viewport emulation is not a physical Android test. |
| Portal preservation | PASS within deployment scope | Protected portal/auth trees excluded from the merge; public portal landing remains HTTP 200/no-store. Authenticated customer workflows, transactions and records were not exercised or modified. |
| Authenticated portal journeys | NOT TESTED | Public landing availability does not establish every authenticated portal function. |

## Actual received test references

| Workflow | Reference | Receipt evidence |
|---|---|---|
| New online order | `FCG-ORD-2026-20D00435BD7FCE7DD7CAD53D183DF453` | Primary and acknowledgement, sales INBOX |
| Quotation / assistant source | `FCG-ENQ-2026-B8A64FAF462DB1EBAE569D8DF48AE0B8` | Primary, sales INBOX |
| Consultation | `FCG-BKG-2026-8CC9A1DA6AFF16916BA7626D3A3A3F68` | Primary and acknowledgement, sales INBOX |
| Website estimator | `FCG-ENQ-2026-972FECCB53074F47CF126492BA1B05AD` | Primary, sales INBOX |
| CCTV estimator | `FCG-ENQ-2026-7938CF96C9029B00D16DF07AB6665D9D` | Primary, sales INBOX |

All five were labelled internal synthetic tests with no customer fulfilment requested. No payment, invoice, provider application, actual appointment or remote session was created. Legacy subjects do not include their references; mailbox verification therefore searched the exact reference in message text. No requests were resent while investigating search results. Only matching test messages were read.

## Evidence and remaining work

The [machine-readable release decision](docs/post-deployment-2026-10-19/release-decision.json), [order receipt verification](docs/post-deployment-2026-10-19/order-delivery.json), [legacy inbox verification](docs/post-deployment-2026-10-19/legacy-delivery.json), [support upload/review](docs/post-deployment-2026-10-19/support-upload-review.json), [public smoke results](docs/post-deployment-2026-10-19/public-smoke.json), [live static hashes](docs/post-deployment-2026-10-19/live-static-hashes.json), [mobile measurements](docs/post-deployment-2026-10-19/mobile-release-performance-summary.json) and [browser proof](docs/post-deployment-2026-10-19/browser-proof.json) are local audit artifacts excluded from the public ZIP. Additional private host/TLS/Cloudflare evidence is under `C:/Users/admin/.codex/tmp/fcg-online-ordering-20261019/`.

For full sign-off: restore and verify FCG Cloud with its provider; extend physical-device coverage to Android when hardware exists; conduct the remaining fresh support-delivery check after the natural quota window; verify web-SAPI/session-cleanup settings and the intended static cache policy with hosting evidence. Keep FAIL, BLOCKED and NOT TESTED items open until evidence changes them.

Rollback must preserve current private credentials, sessions, duplicate receipts and support uploads. Disable the new order entry point, restore the matched prior public files from the verified current-production backup, and move release-only public files absent from that backup outside public_html rather than leaving an orphan ordering route. Keep the obsolete configuration example private, retain strengthened TLS, purge only affected public URLs and repeat critical smoke tests. Do not restore stale private state, delete a receipt ledger or resend uncertain enquiries.

![Live ordering page](docs/post-deployment-2026-10-19/order-online-live.png)
