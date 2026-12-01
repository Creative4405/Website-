# FCG How We Work Timeline Report

22 October 2026 · Homepage How We Work section only · **Local implementation/package verification PASS; release HOLD; not deployed.**

## Overview and preserved process

The homepage now has a connected horizontal timeline at 900px and above and a continuous vertical sequence below 900px. All three approved stages remain, in the same order and with their **exact existing titles and descriptions**. Testing, handover and agreed support remain within Deliver; no extra stage, free maintenance, unlimited support, guaranteed date or universal site-assessment promise was invented.

| Stage | Preserved title | Preserved description |
| --- | --- | --- |
| 01 | Understand | We discuss your requirements and assess your project, systems or site. |
| 02 | Plan | We prepare a suitable solution, clear scope and quotation. |
| 03 | Deliver | We implement, test and provide the agreed handover and support. |

The heading is “From your vision. To a working solution.” A concise introduction and the qualification “Depending on the service and agreed project scope” frame the existing process. The original Our approach destination remains `/about/#process`. The dedicated About page, including its more detailed process wording, is byte-identical.

The baseline is the maintained **Services Bento candidate**, including the previous Homepage 2.0 work, not the older live public homepage. The live page inspected read-only on 22 October lacks the Homepage 2.0, bento and timeline markers. That difference is a release-base gate, not a reason to replace current maintained content with guessed copy.

## Design and interaction

The old `.hp-steps` CSS defined separate three-column lists with individual top borders, switching to disconnected mobile rows. The stylesheet was present. This change replaces that presentation with an ordered timeline, not a new application or a missing-CSS workaround. Fifteen old selector entries were removed; mixed rules retain their unrelated selectors.

The component uses existing midnight-navy/light-theme tokens, existing fonts/button components, restrained outlined SVG icons, 48px numbered markers and thin connectors aligned precisely through their centres. The layout has no enclosing generic stage cards, carousel, progress percentages or live-project state. All descriptions are visible without interaction. Hover highlights a marker, icon and its outgoing connector over 180ms without moving content. It does not imply actual project progress.

Stages are not actionable and add no keyboard stops. They use semantic ordered-list markup; decorative numbers/icons are hidden from assistive technology, and screen-reader labels identify Step 1–3. Existing links have visible focus. No overlay, expansion panel, aria-expanded state or Escape handler is needed. Reduced motion disables transitions. No new browser JavaScript, image/font download, external library, form or email handler was added.

## CTA destinations and workflow verification

| Action | Destination | Local browser result | Read-only production destination check |
| --- | --- | --- | --- |
| Our approach | `/about/#process` | PASS: original section opens | HTTP 200; `#process` exists |
| Start Your Project | `#quote-form` | PASS: native anchor triggers existing enquiry handler, opens reviewed quotation, selects Quotation / New Service and `/chatbot/api.php`; a draft survives reopening | Homepage HTTP 200; `#quote-form` exists. New CTA is not deployed. |
| Book a Consultation | `/book-consultation/` | PASS: original booking request page/form opens by keyboard and touch emulation | HTTP 200 at unchanged URL |

No production submission was made. Package tests generated **zero emails**. Existing API regressions use isolated local SMTP/storage fixtures; they do not prove live mailbox receipt or confirmed appointments. With JavaScript disabled, all process content and native links remain available and the existing quotation summary can be opened manually. The pre-existing honest no-JavaScript general-enquiry/contact fallback is preserved; reviewed quotations and department routing still need JavaScript as before.

## Before-and-after visual review

[Open the complete screenshot gallery](../hosting-upload-process-timeline-2026-10-22/process-timeline-review.html). It contains eight before/after pairs, all 20 requested width/theme captures, four tablet orientation captures and hover, focus, reduced-motion, no-JavaScript and enlarged-text states. After screenshots were generated from the exact extracted release ZIP. Fixed navigation/contact widgets are hidden only for isolated section screenshots; runtime behaviour remains unchanged.

| State | Before | After |
| --- | --- | --- |
| Desktop dark, 1440px | [PNG](../hosting-upload-process-timeline-2026-10-22/review-screenshots/before/process-1440-dark.png) | [PNG](../hosting-upload-process-timeline-2026-10-22/review-screenshots/after/process-1440-dark.png) |
| Desktop light, 1440px | [PNG](../hosting-upload-process-timeline-2026-10-22/review-screenshots/before/process-1440-light.png) | [PNG](../hosting-upload-process-timeline-2026-10-22/review-screenshots/after/process-1440-light.png) |
| Phone dark, 390px | [PNG](../hosting-upload-process-timeline-2026-10-22/review-screenshots/before/process-390-dark.png) | [PNG](../hosting-upload-process-timeline-2026-10-22/review-screenshots/after/process-390-dark.png) |
| Phone light, 390px | [PNG](../hosting-upload-process-timeline-2026-10-22/review-screenshots/before/process-390-light.png) | [PNG](../hosting-upload-process-timeline-2026-10-22/review-screenshots/after/process-390-light.png) |
| Tablet, 768px | [PNG](../hosting-upload-process-timeline-2026-10-22/review-screenshots/before/process-768-light.png) | [PNG](../hosting-upload-process-timeline-2026-10-22/review-screenshots/after/tablet-portrait-light.png) |
| Tablet, 1024px | [PNG](../hosting-upload-process-timeline-2026-10-22/review-screenshots/before/process-1024-light.png) | [PNG](../hosting-upload-process-timeline-2026-10-22/review-screenshots/after/tablet-landscape-light.png) |

Actual screenshots were inspected in both desktop themes, phone dark/light, 320px, tablet portrait/landscape, hover and keyboard focus. The process remains readable, connectors are continuous between the nodes, actions do not overlap and no copy is clipped. Standard matrix captures use 1000px viewport height; extra tablet captures use 768×1024 and 1024×768.

Measured section heights, including the newly requested CTA area:

| Width | Before | After |
| --- | --- | --- |
| 390px | 577px | 870px |
| 768px | 354px | 721px |
| 1024px | 338px | 500px |
| 1440px | 387px | 562px |

## Responsive and accessibility checks

| Width | Timeline | Dark | Light | Overflow / connector alignment |
| --- | --- | --- | --- | --- |
| 320px | Vertical | PASS | PASS | PASS |
| 375px | Vertical | PASS | PASS | PASS |
| 390px | Vertical | PASS | PASS | PASS |
| 430px | Vertical | PASS | PASS | PASS |
| 768px | Vertical | PASS | PASS | PASS |
| 1024px | Horizontal | PASS | PASS | PASS |
| 1280px | Horizontal | PASS | PASS | PASS |
| 1366px | Horizontal | PASS | PASS | PASS |
| 1440px | Horizontal | PASS | PASS | PASS |
| 1920px | Horizontal | PASS | PASS | PASS |

Twenty width/theme cases pass. Four additional portrait/landscape tablet cases pass. Each of the two connector rectangles is checked against both adjacent marker centres, in both orientations, with 1.5px tolerance. Stage order, exact content, native list semantics, three hidden non-focusable icons, no decorative keyboard stops, visible CTA focus, Tab/Shift+Tab order, keyboard activation, touch-emulated CTA operation, unchanged draft and no-JavaScript access pass.

Six scoped axe scans (390/768/1440px, both themes) report zero violations. This is evidence for the section, not complete WCAG certification or a manual screen-reader audit. The 640 CSSpx reflow/enlarged-text stress passes, representing the CSS reflow of a 1280px viewport at 200% zoom; physical browser/OS zoom was not separately exercised. No console page errors or local HTTP errors were recorded. Hover geometry is compared at the same scroll position, avoiding browser auto-scroll being mistaken for a layout change.

Eight exact outside-section comparisons at 390/768/1024/1440px in both themes pass. Header/footer and all other homepage elements retain their x position, width, height and measured styles. Later sections naturally move down with the new timeline height; that page position change is expected.

## Source and build verification

| File | Change |
| --- | --- |
| `scripts/process-timeline.mjs` | New maintained renderer and frozen three-stage content moved intact from the original template; compact static icons. |
| `scripts/homepage2.mjs` | Imports the renderer and replaces only the process-section expression. |
| `assets/homepage2.css` | Replaces obsolete process selectors with scoped `#process` rules, responsive connectors/states and section-only intrinsic-size estimates. |
| `scripts/test-process-timeline.mjs` | Section content/geometry, preservation, accessibility, CTA, keyboard/touch, motion and no-JS checks. |
| `scripts/package-process-timeline.py` | Immutable exact-base public packages, manifests, checksums and private-value checks. |
| `scripts/test-process-timeline-package.mjs` | Full extracted candidate and exact base/update-overlay verification. |
| `package.json` | Adds only `test:process-timeline`; dependencies/other commands unchanged. |
| `index.html`, `assets/homepage-bundle.css`, `assets/homepage-bundle.optimized.css` | Generated homepage and matching CSS. |
| `assets/performance/styles-c7532f6709a9f146.css` | New complete hashed CSS; byte-identical to matching inline homepage CSS. |
| `src/seo-state.json` | Build-generated homepage hash; sitemap/public metadata remain unchanged. |
| `docs/process-timeline-release-2026-10-22.md` | Release/base gates and rollback. |
| `docs/process-timeline-changed-files-2026-10-22.json` | Original/new file inventory and hashes. |

Only seven pre-existing files changed; 1,123 original files remain byte-identical. All 407 non-process CSS selector entries retain their order, media/support ancestry and declarations exactly. All 49 other public pages, the homepage main content outside Process (including the entire bento), header/footer, metadata/JSON-LD, browser script tags and protected business runtime are unchanged. All 36 original main destinations and 65 original IDs remain. The 58-product catalogue, pricing source hashes, original business forms and dependencies are unchanged.

Two consecutive complete builds produced identical hashes across **1,137 source/output files**, excluding retained dependencies/cache and this generated report/inventory. `npm run check` passes homepage, portfolio, SEO and estimator calculations. Source backup CRC/SHA and inline/hashed CSS identity pass. No original file was deleted.

## Local performance impact

Lighthouse 13.5.0 CLI, three cold serial runs per mode before and after, same local PHP server, identical simulated settings and no competing browser tests. Mobile uses 150ms RTT / 1.6Mbps / 4× CPU; desktop uses the same preset on both sides. No run was discarded. This is local lab evidence, not production field Core Web Vitals, INP or physical-device testing.

| Three-run median | Before mobile | After mobile | Before desktop | After desktop |
| --- | --- | --- | --- | --- |
| Score | 88 | 89 | 100 | 100 |
| LCP | 3.029s | 3.025s | 0.696s | 0.701s |
| TBT | 215.0ms | 204.0ms | 12.0ms | 17.0ms |
| CLS | 0.00000905 | 0.00000905 | 0.00000201 | 0.00000201 |
| Bytes | 363,613 | 368,677 | 487,764 | 492,832 |
| Requests | 20 | 20 | 24 | 24 |

Raw scores: mobile [89, 88, 87] → [74, 89, 89]; desktop [100, 100, 100] → [100, 100, 100]. The first after-mobile run scored 74 with 460ms TBT and is retained. Median LCP is essentially unchanged (mobile −3.6ms; desktop +5.4ms); this does not establish a production performance improvement. The inherited **2.5s mobile LCP target remains unmet**.

Homepage bytes: 213,726 → 218,793 (+5,067); complete CSS: 109,548 → 112,449 (+2,901). Offline gzip estimates: 40,144 → 41,004 (+860); these are not observed hosting compression. No new browser JavaScript, requests, fonts, raster images or dependencies.

## Existing regression results

All **38 existing entrypoints** completed successfully after this change. The initial concurrent run had two 30-second local navigation/network-idle timeouts in `test-header-polish.mjs` and `test-homepage2.mjs`. Both passed a serial rerun with unchanged application code, tests and timeouts. Initial failure logs and `regression-initial-summary.json` are retained; no assertions were weakened. Local SMTP/storage fixtures validate application behaviour without sending production mail or modifying customer data.

| Entrypoint | Result | Elapsed (final attempt) |
| --- | --- | --- |
| `test-chatbot.mjs` | PASS | 35.8s |
| `test-booking.mjs` | PASS | 28.1s |
| `test-estimator-calculations.mjs` | PASS | 0.8s |
| `test-navigation.mjs` | PASS | 66.7s |
| `test-estimator-api.mjs` | PASS | 4.1s |
| `test-homepage.mjs` | PASS | 86.5s |
| `test-estimator-browser.mjs` | PASS | 46.7s |
| `test-support-api.mjs` | PASS | 6.3s |
| `test-support-browser.mjs` | PASS | 25.2s |
| `test-order-calculations.mjs` | PASS | 0.6s |
| `test-portfolio.mjs` | PASS | 61.4s |
| `test-order-api.mjs` | PASS | 4.2s |
| `test-performance.mjs` | PASS | 16.2s |
| `test-order-browser.mjs` | PASS | 14.9s |
| `test-order-reliability.mjs` | PASS | 16.9s |
| `test-order-integrations.mjs` | PASS | 14.6s |
| `test-order-storage.mjs` | PASS | 1.2s |
| `test-homepage-css.mjs` | PASS | 38.5s |
| `test-review-api.mjs` | PASS | 6.4s |
| `test-review-storage.mjs` | PASS | 1.6s |
| `test-reviews-integrations.mjs` | PASS | 0.2s |
| `test-footer.mjs` | PASS | 145.6s |
| `test-reviews-browser.mjs` | PASS | 22.6s |
| `test-client-experiences.mjs` | PASS | 65.2s |
| `smoke-public-pages.mjs` | PASS | 80.8s |
| `test-helper-access.mjs` | PASS | 0.4s |
| `test-audit-reliability.mjs` | PASS | 12.6s |
| `test-header-refinement.mjs` | PASS | 79.8s |
| `test-review-moderation.mjs` | PASS | 129.0s |
| `test-public-actions.mjs` | PASS | 64.5s |
| `test-managed-calculations.mjs` | PASS | 0.6s |
| `test-managed-api.mjs` | PASS | 4.5s |
| `test-signature-header.mjs` | PASS | 62.7s |
| `test-managed-browser.mjs` | PASS | 83.0s |
| `test-tech-header-2.mjs` | PASS | 71.7s |
| `test-header-polish.mjs` | PASS | 30.3s |
| `test-homepage2.mjs` | PASS | 97.4s |
| `test-services-bento.mjs` | PASS | 99.6s |

The exact extracted full ZIP repeats the 20 requested layouts, four tablet cases, six axe scans, eight outside comparisons and existing CTA workflows. The minimal update over the exact base produces the same 249 runtime files byte-for-byte, and four additional overlay viewport/theme cases pass, retaining all six bento cards. CRC, safe paths, import closure, unchanged catalogue sources and private-value absence pass. Package tests send zero emails.

## Deployment status and limitations

| Item | Status | Detail |
| --- | --- | --- |
| Timeline implementation, browser checks, regression/build/package verification | PASS | Evidence above; local/emulated scope. |
| Read-only existing CTA destinations | PASS | HTTP 200 and relevant quotation/about anchors present. No submission. |
| Physical iPhone/Safari or Android | NOT TESTED | No physical-device result for this exact candidate. Earlier availability/earlier-feature results are not validation of this change. |
| Manual screen reader and physical browser zoom | NOT TESTED | Automated semantics/axe and equivalent reflow stress passed; no manual device claim. |
| Production deployment and post-release smoke tests | NOT TESTED | No upload, hosting, DNS, SMTP, FCG Cloud, Cloudflare or portal changes. |
| Fresh hosting backup, exact production base/prerequisites and release approval | BLOCKED | Must be verified before deployment. Local source snapshot is not a current host backup. |
| Inherited external suspension/live enquiry-delivery gates | BLOCKED | Not resolved or reverified by this presentation task; current actual mailbox receipt not claimed. |
| Inherited 2.5s mobile lab LCP target | FAIL | Still above target before and after; no entire-site production-ready claim. |

**Not deployed.** Review [release and rollback instructions](docs/process-timeline-release-2026-10-22.md). The minimal update requires exactly `fcg-services-bento-candidate-2026-10-22-v1.zip`, SHA-256 `efd81311ebb886073e64ab9c4f0a584eba30eb0780bc1e6a606d8d440e58989f`. It is not a patch for the older unverified live homepage. The full candidate inherits earlier Homepage 2.0/bento work and needs separate scope review/approval if that base is not already present.

| Artifact | Files | Bytes | SHA-256 |
| --- | --- | --- | --- |
| [Full candidate](../hosting-upload-process-timeline-2026-10-22/fcg-process-timeline-candidate-2026-10-22-v1.zip) | 249 | 3,481,327 | `479a2de90e263f535db37fc71dc0601c8c9d17f9137b34d91dbb56e6d5a86743` |
| [Minimal update](../hosting-upload-process-timeline-2026-10-22/fcg-process-timeline-update-2026-10-22-v1.zip) | 5 | 129,679 | `638d33de31cccf423a9988443dd5c2718effdb7bb2c0f8a7edf1b6b167c69b67` |

The five update files are the homepage, two compiled CSS bundles, maintained homepage stylesheet and matching hashed CSS. No deletions. Public archives exclude source, scripts, review artifacts, private configuration/state, portal applications and retained dependencies. The valid local development backup has 1,130 files / 92,280,871 bytes, SHA-256 `738833893d512fc271eede849f3f6dbe77eb90a27fcdcd0f67062b16b414efc9`, CRC PASS. It supports targeted local rollback, not production restore validation.

Before release: verify the actual host/base and prerequisites, download and validate a fresh current hosting backup, address applicable existing external/delivery gates, review this candidate and obtain explicit approval. Restore only affected public files from that fresh backup if production smoke tests fail, preserving all newer customer/private state and unrelated applications. No production restore was rehearsed here.

Raw evidence: `C:/Users/admin/.codex/tmp/fcg-process-timeline-20261022/`, including `before/`, `visual/`, `package/`, `regression/`, `regression-summary.json`, `performance-before/`, `performance-after/`, `performance-comparison.json`, `production-cta-checks.json`, `source-preservation.json` and `build-stability.json`.
