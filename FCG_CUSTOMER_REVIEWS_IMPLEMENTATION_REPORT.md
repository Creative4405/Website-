# FCG customer reviews implementation report

Date: **19 October 2026**. **Implemented locally; candidate prepared; NOT DEPLOYED. Full production-readiness sign-off remains BLOCKED.**

The owner's answer to the content/Google/retention question was “no”. Accordingly, **zero customer testimonials are published**, no Google review button or video section is displayed, and no customer ratings or results are invented. This report supplements the existing October 18 full audit and October 19 ordering post-deployment audit; it does not change their historical findings or claim this feature is live.

## Delivered behaviour

- New `/client-reviews/` page with the existing brand, shell, mobile navigation, themes, verification explanation and a clear zero-review state.
- A private feedback form with optional rating, service month and recommendation; separate contact/publication consent; anonymous, first-name, full-name or company display preferences; review/edit/cancel/confirm and reference receipt.
- The existing shared API/PHPMailer transport receives `kind: review`. Full submissions go to email-based private moderation. Submission or SMTP acceptance does not verify a customer and never publishes a review.
- Local staff tooling supports submitted, pending verification, verified, approved, rejected and withdrawn states. Authenticity evidence, exact wording, field-specific publication permission and an explicit publication command precede public output. Criticism alone cannot justify rejection.
- Nonempty public records must match the OS-restricted private authority. Forged/stale records fail the build. Exclusive transaction locks protect staff updates; an outstanding lock fails closed. Staff labels are audit metadata; actual access control is the operating system and existing deployment permissions.
- One compact homepage fallback inside the existing portfolio section links to reviews and sharing. Eight homepage sections remain. No reviews JavaScript loads on the homepage. Future authorised previews use at most three approval-date-sorted records, without filtering for positive ratings.
- The About page's 15 legacy five-star cards lacked provenance/permission records and are removed from the new source/output. Their useful legacy anchors remain. The replacement offers project/reference/review navigation and makes no unsupported endorsement.
- Existing client project pages gain clear challenge, solution, deliverables and documented-feature presentation, project evidence notes, related reviews/order/package links and a similar-project quotation handover. The extracted-package test caught and fixed a missing handover script before the final candidate.
- Shared navigation/footer, assistant review/success-story actions, privacy notice, metadata, canonical URL, breadcrumbs and sitemap include the feature. There is no fabricated Review/AggregateRating schema or promise of Google ranking.

## Review counts and provenance

| Item | Count/status |
|---|---|
| Genuine public testimonials | **0** |
| Genuine records imported into a local staff authority | **0**; no real authority was created by implementation |
| Live mailbox pending-review count | **UNKNOWN / NOT QUERIED**; do not mistake temporary synthetic test records for customers |
| Published testimonial sources and consent records | None; no text or permission was supplied |
| Verified Google review destination | None; absent button |
| Approved video testimonials or client review logos | None; absent |
| Approved review-email/private-verification retention policy | **BLOCKED — company approval missing** |

The existing approved portfolio records in `src/projects.json` and screenshot provenance in `docs/portfolio-assets.md` support these **five website project stories**, each at its existing route:

| Client | Existing route | Supported scope |
|---|---|---|
| CM Alarm Security | `/projects/cm-alarm-security/` | Security-service website, service navigation and quotation paths |
| Muhluri Bee Holdings | `/projects/muhluri-bee-holdings/` | Corporate website for its three business divisions |
| SK View Supplier | `/projects/sk-view-supplier/` | Product/security storefront presentation using the approved archived capture |
| Xikalichani Brands | `/projects/xikalichani-brands/` | Branding, wraps and print service website |
| Ntsako Innovative | `/projects/ntsako-innovative/` | Website presenting security/IT services and enquiry paths |

These are not endorsements or evidence that FCG installed those clients' CCTV systems. No new technology-stack, sales-growth or satisfaction claims were added. Missing approved mobile screenshots retain their existing explanatory treatment. The sixth, in-house FCG Cloud project and all existing external destinations remain; it is excluded from the client-story list and is not called a customer testimonial. External FCG Cloud systems were not modified.

## Email, privacy and security

The primary recipient defaults to **sales@futurecreativegroup.co.za** through existing SMTP. A valid optional private `reviews_recipient` override and `review_acknowledgement` flag are server-only; customers cannot set the destination. Existing quotation, booking, estimator, order and support recipient settings remain. Credentials were not added to public files, reports or the ZIP.

Validation enforces the shared service allowlist, required private identity/email, 20–3,000 Unicode characters, optional integer rating 1–5, bounded fields/date, separate permission flags and coherent display preferences. Feedback links/contact addresses are rejected; user text is rendered literally and escaped. Existing same-origin, CSRF, session, honeypot, minimum-delay and shared rate controls apply.

The website keeps a private hash-only duplicate ledger outside the document root: random references, delivery state, attempt count, acknowledgement state and expiry. It contains no raw review, name, email, phone or customer project reference. PHP sessions contain a review token/hash/expiry rather than raw feedback. Atomic locked writes preserve concurrent updates and fail closed on corruption. SMTP rejection permits at most three explicit same-reference attempts; ambiguous DATA acceptance blocks resends; failed acknowledgements never resend the primary message. Browser reload protection stores only a per-tab technical marker/reference/expiry, without feedback or contacts.

Temporary review authorisation expires after 30 minutes. Technical receipt expiry is seven days, matching the existing ordering retry-protection pattern. **This is not an approved mailbox/private-review-record retention policy.** The company must approve that policy before release; no legal-compliance assurance is made. Full email and deliberately imported staff evidence need their own authorised handling. Correction/withdrawal contacts and the need for a staff website update are explained publicly.

The two new PHP helpers deny direct HTTP access in their own code and hosting rules. `review-cleanup.php` is CLI-only. Its proposed hourly cron, first-run verification and private log are documented; the production job has **not** been installed.

## Validation

All automated suites below passed using the current source or the extracted final ZIP. All SMTP fixtures were isolated on loopback with synthetic data. **No new live review email was sent or verified in a mailbox.**

| Check | Status | Evidence/limits |
|---|---|---|
| Build and static regression checks | PASS | 49 public pages, 47 canonical sitemap entries; original service cards/legacy anchors, six-project portfolio, metadata, local references and estimator parity retained |
| Review API/security/delivery failures | PASS | 10 groups: strict validation, consent, CSRF/origin/spam, confirmed snapshot, dedupe/status, same-reference retries, ambiguous SMTP, acknowledgement isolation and data-minimised receipts |
| Private review receipt storage | PASS | 6 groups: 12 concurrent writers, expiry/orphan cleanup, corrupt-state failure, preserved prior commit, public-root rejection; Windows run, POSIX mode assertions conditional |
| Staff moderation/publication | PASS | 20 groups on final bytes: evidence/permission/exact-text gates, states/withdrawal, negative feedback, identity/logo controls, private projections, forged/stale output, Google validation and competing-command lock rejection |
| Reviews browser journey | PASS | 7 groups; 320/390/768/1440 light/dark, two axe scans with zero violations, safe text, validation, optional fields, consent/display, edit/retry, lost status/reload and no private browser persistence |
| Future approved rendering/filter fixtures | PASS | Separate synthetic temporary records only: unrated feedback has no stars, 1-star feedback remains eligible, markup stays literal, keyboard filters use actual populated categories |
| Review/project/assistant integration | PASS | Review/success-story intents precede broad project matching; quotation/order intent retained; five client stories, existing source facts, project-prefilled quotation, ordering and sitemap |
| Existing enquiry APIs and browsers | PASS | Quotation including all 13 services; all five booking types; both estimators; support including PNG/PDF upload/removal; order baskets/checkout and six integration groups. Local fixtures only |
| Existing calculation/recovery/storage tests | PASS | Ordering: 64 parity scenarios, private storage and three delivery/recovery cases. Estimator: 27 valid + 13 invalid parity cases. Existing assistant knowledge/quotation tests pass |
| Homepage/portfolio regression | PASS | 65 homepage layouts, 35 portfolio layouts, navigation/themes/forms/legacy fragments and existing accessibility scans |
| Existing public-action audit | PASS with exclusions | 49 pages; 5,418 controls: 4,064 PASS, 970 BLOCKED, 384 NOT TESTED, zero errors. Blocked/unexecuted external/authenticated/destructive/submission actions remain unverified, not silently counted as passed |
| Public route smoke test | PASS | 98 route/width checks at 320/1440, no application errors, failed local responses, loaded broken images or overflow. Two existing external Apollo localhost warnings recorded |
| Helper access | PASS | 30 GET/HEAD/POST requests denied across ten helpers independently of Apache; shared API still loads |
| Final extracted ZIP | PASS | CRC/safe paths/hash checks; 30 helper denials; review primary+ack, status/dedupe via retained PHPMailer; reviews page mobile/desktop assets and similar-project handover; existing extracted ordering backend also passes |
| PHP syntax and local cleanup | PASS | Four changed PHP files lint clean on local PHP 8.4; cleanup executes. Actual hosting PHP/cron execution for the new handler remains unverified |
| Protected paths and previous reports | PASS | All **106** baseline files under portal/fcgportal/auth, including retained dependencies, unchanged; historical audit/release reports unchanged |
| Actual new production mailbox receipt | NOT TESTED | Review handler has not been deployed; prior ordering/enquiry receipt evidence is historical and does not prove this new route |
| Physical iPhone/Safari | NOT TESTED | Prior owner “all working” response covered ordering, not this feature; Chromium device emulation is not Safari/hardware evidence |
| Physical Android | NOT TESTED | No device available |
| New production deployment / post-deployment smoke | NOT TESTED | No new feature approval or deployment; repeat tests and actual delivery checks after authorised release |

Machine-readable evidence and screenshots are under:
`C:/Users/admin/.codex/tmp/fcg-customer-reviews-20261019/`.
See `moderation-final.json`, `review-backend-final/`, `frontend-final/`, `regression-backend/`, `homepage/`, `portfolio/`, `audit/`, `performance-browser/`, `performance-css-final/`, `performance-comparison.json`, `package/` and `preservation.json`.

## Homepage performance

Three cold Lighthouse 13.5.0 simulated-mobile runs per version compared the verified prior ordering ZIP with this candidate on the same machine, serially and without competing browser tests. Both used loopback PHP development servers, without production compression/CDN. Medians:

| Metric | Before | After |
|---|---:|---:|
| Performance score | 84 | 84 |
| LCP | 3.166s | 3.161s |
| FCP | 2.192s | 2.203s |
| TBT | 231ms | 254ms |
| CLS | 0 | 0 |
| Requests | 20 | 20 |
| Transferred bytes | 316,205 | 317,144 |

No LCP regression is detected; this is not a field or production Core Web Vitals pass. Absolute local LCP remains above the [2.5-second target](https://web.dev/articles/lcp). Scores vary with underlying conditions, as described in [Lighthouse's scoring documentation](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring). The homepage retains complete inline CSS and deferred assistant/form loading; byte-exact inline/external cascade comparisons pass in both themes at four widths and without JavaScript. Chrome DevTools trace tools are unavailable, so that trace workflow is **NOT TESTED**. Previous live performance evidence remains in the ordering audit and is not substituted for a new production test.

## Package, backup and release decision

Final candidate: `../hosting-upload-customer-reviews-2026-10-19/fcg-customer-reviews-candidate-2026-10-19-v2.zip`.

- **238** public files; **3,217,881 bytes**.
- SHA-256: `45c2c0fe19288196ec1b75ebfcd2c8a844999605841a035efce3d3dbfcf6965c`.
- Catalogue revision remains `14feb06b8ce77a31093bc246277dff816200e4b0731d0440a4c5954d35742d63`.
- `customer-reviews-manifest.json` lists all public files, sizes and hashes. Every packaged public file matches current source. CRC, safe paths, module-import closure, private-path exclusions and actual private password leak checks pass.
- Portal/auth/dependencies, private settings/state/uploads/authority, source, staff tools, docs and backups are excluded. Keep existing PHPMailer dependencies on hosting.
- The first local candidate failed the similar-project handover check. It was superseded and moved to private QA storage; it must not be deployed.

Before implementation, a **737-file development snapshot** was created outside the website, CRC-checked and preserved: `before.zip` in the evidence directory; 84,863,792 bytes; SHA-256 `eefa71562a0ae5ca2231cc3cf13aa222d2463656115303a1733c6b636cf1e9a4`. It is a local source/public backup, **not a current production-host rollback backup**.

The existing before-ordering host backup has verified historical integrity in the post-deployment audit. Restoring it wholesale would remove the already-live ordering release. A **fresh before-reviews production backup**, restoration scope and current hosting prerequisites must be verified before this release. No production rollback rehearsal was performed.

Deployment/rollback instructions: `docs/customer-reviews-release-2026-10-19.md`. Staff procedure: `docs/customer-review-moderation.md`. Implementation plan: `docs/customer-reviews-implementation-plan-2026-10-19.md`. Complete modified/new-file inventory: `docs/customer-reviews-file-inventory-2026-10-19.json`.

**Decision: HOLD.** Required next approvals/evidence are the review email/private-record retention policy, authorised moderation ownership, fresh current production backup and hosting checks, and explicit approval of this exact candidate under the brief's section 27. The previous audit's FCG Cloud suspension/broken destinations and outstanding external/hosting verification items remain open; they were not guessed away or repaired by this feature. Actual new review delivery, physical iPhone checks and post-deployment critical smoke tests must be verified before a production-ready declaration.
