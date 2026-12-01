# FCG Signature Hero Redesign Report

23 October 2026 · Homepage hero only · **Local design/function verification PASS; production release HOLD; not deployed.**

## Result and actual weaknesses addressed

The maintained five-slide hero now uses an original FCG editorial design: clearer typography, graded technology photography, restrained ice-blue emphasis, quieter buttons and one compact media interface. It preserves the midnight-navy header, approved company logo, existing business services and theme settings. No Apple/Microsoft interface, component artwork, logo or brand font was copied.

Inspection found that the previous CSS reserved a large seven-em mobile description area and a 170px stacked-control footer, while mobile headings were only 30–36px. A separate `01 / 05` counter duplicated the five numbered indicators. The same overlay was used on every photograph, and the website/network images contained prominent third-party branding. These were actual implementation choices rather than a failed stylesheet download.

The new scoped hero CSS replaces the old hero block instead of appending conflicting overrides. The unnecessary counter markup/styles are removed. The mobile description reservation is reduced to three lines where content permits, while 320px layouts reserve the extra line the introduction needs. Stable title/paragraph/action slots keep CTAs and the following section from jumping when slides change. The three-line introduction necessarily establishes the heading-zone height; shorter headlines retain deliberate negative space within it.

The hero uses the same 1480px desktop maximum container and desktop/tablet outer margins as the shared header. Mobile copy uses 20px gutters, reduced to 16px at 320px. Existing Archivo display type, Manrope body type and IBM Plex Mono control labels remain local assets. At 1440px the headline is 72px; mobile uses `clamp(32px,9.6vw,44px)`, approximately 36px at 375px, 37px at 390px and 41px at 430px. The smaller 320px setting avoids clipping long words. Line height and letter spacing were reviewed across all requested widths.

The first title remains three intentional lines with a restrained ice-blue final line. The requested new service headlines/descriptions replace slides 2–5 without changing their actions. Primary/secondary buttons keep 48–50px height, modest corner radii, clear focus outlines and a subtle 2px arrow hover. Numbered indicators have slim segments, a thicker active underline and bold active text without a duplicate counter. The previous/next controls remain 44px; Play/Pause includes readable text. A temporary pause displays “Paused”; an explicit pause exposes “Play”.

Each photograph has documented restrained saturation/contrast/brightness/cool-tone grading and an image-specific desktop gradient. Mobile crops and overlays are separate from the desktop treatment. Pictures crossfade over 750ms; changed copy fades over 200ms at the same position. No animation runs on the initial H1. Reduced motion disables these effects and starts paused. No parallax, continuous effects, scrolling intervention, new section or animation library was added.

| Dark-theme hero width | Before height | Candidate height |
| --- | --- | --- |
| 390px | 716.6px | 698.6px |
| 768px | 790.0px | 744.0px |
| 1024px | 790.0px | 744.0px |
| 1440px | 790.0px | 744.0px |

These are measured section heights, not a promise that every control fits above the fold on every small phone. The primary phone CTA remains above 600px in the test matrix; the mobile hero uses its content height instead of forcing a desktop-sized minimum.

## Exact slide content and retained actions

The first eyebrow reads “IT • SECURITY • DIGITAL SOLUTIONS”. First-slide positioning, headline, description and CTA metadata remain unchanged in the maintained slide data.

| Slide | Headline | Description | Actual existing CTA destinations |
| --- | --- | --- | --- |
| 1 | Smarter Technology. Stronger Security. Better Business. | Integrated IT, security, networking and digital solutions to help South African businesses operate confidently and grow. | Explore Our Services: `/services/`<br>Get a Quotation: `#quote-form` |
| 2 | Digital Experiences Built for Business. | Professional website design and development that helps businesses build a stronger digital presence. | Explore Website Services: `/services/website-development/`<br>Request a Website Quote: `#quote-form` |
| 3 | Protection Designed Around You. | Professional CCTV, alarm and security solutions for homes and businesses. | Explore Security Solutions: `/services/security/`<br>Calculate CCTV Estimate: `/price-estimator/?type=cctv` |
| 4 | Technology That Keeps You Connected. | Reliable IT assistance, business networking and Wi-Fi infrastructure solutions. | Explore IT & Networking: `/services/it-support/`<br>Request IT Support: `/remote-support/` |
| 5 | Built to Connect Your Business. | Professional hosting, business email, cloud services and VoIP communications. | Explore Cloud Services: `/services/cloud-hosting/`<br>Explore VoIP Solutions: `/services/voip/` |

The website quote uses the existing `Website Design & Development` lead handover and preserves an existing message draft. The supported estimator query selects CCTV. IT support opens the original support form. The cloud CTA remains the internal service page, not an invented external provider URL. The original Discover anchor still points to `#services`. Local HTTP 200/workflow checks do not establish external Cloud provider availability or live email delivery.

## Image sources and permissions

All five sources were checked on official Unsplash photo pages on 23 October 2026. The [Unsplash License](https://unsplash.com/license) permits commercial use and modification without separate permission; attribution is optional. They are illustrative technology photographs, not claims of completed FCG projects, customers, premises or endorsements. The small “Illustrative imagery” label remains visible. No fictional reviews, installations, guarantees, prices or certifications were added.

| Image | Photographer | Verified photo page | Ten derivative files, bytes |
| --- | --- | --- | --- |
| corporate | imgix | [Official source](https://unsplash.com/photos/black-imgix-server-system-pgdaAwf6IJg) | 296,085 |
| website | Luca Bravo | [Official source](https://unsplash.com/photos/turned-on-gray-laptop-computer-XJXWbfSo2f0) | 339,718 |
| security | odalv | [Official source](https://unsplash.com/photos/a-security-camera-attached-to-the-side-of-a-building-UN6FJNMYCzo) | 1,036,664 |
| network | Albert Stoynov | [Official source](https://unsplash.com/photos/a-close-up-of-a-network-with-wires-connected-to-it-dyUp7WPu5q4) | 203,194 |
| cloud | Taylor Vick | [Official source](https://unsplash.com/photos/cable-network-M5tzZtFCOfs) | 850,602 |

The previous designer-website photo is replaced by Luca Bravo's coding workstation, avoiding the large third-party website branding. The network crop concentrates on cables and ports and excludes manufacturer labels. The server crop continues to exclude the large imgix branding. These are compositional crops and color treatment, not AI-generated installations or changes to equipment details. Small incidental product/software details in source photographs do not imply a brand affiliation.

`src/hero-imagery.json` records source/download URLs, original hashes, crop/focal settings, grading and quality parameters. `scripts/build-hero-images.py --originals-dir <folder>` verifies originals before generating assets; explicit `--download` only retrieves missing originals. Ordinary builds do not download stock images. Originals remain outside the public site. Derivatives are locally served under `/assets/hero/20261023-signature/`, with rights/variant hashes in its `credits.json`.

The 50 derivatives total **2,726,263 bytes**, compared with the prior set's 3,527,911 bytes. Desktop variants are 960×540, 1440×810 and 1920×1080; mobile portrait variants are 480×640 and 720×960, each in AVIF/WebP. The first mobile AVIF is **8,572 bytes at 480px** and **14,955 bytes at 720px**, compared with 13,811/25,249 bytes previously. The first desktop AVIFs are 10,091/18,169/28,800 bytes. These are measured payload reductions, not proof of a proportionate LCP improvement.

The first image stays in the initial HTML, eager and high priority with matching responsive AVIF preloads. Twenty cold width/theme cases fetched exactly one selected first image; later photographs remained inert metadata until needed. Later pictures decode before slide commitment and reuse the first picture's responsive recipe. WebP fallback, image-failure fallback, image-request races and repeated script initialization were verified. Older versioned images/styles are retained for cache/rollback compatibility, so the full ZIP is larger even though current image payloads are smaller.

## Interaction and accessibility

The existing 7,000ms autoplay, native previous/next/indicator controls, touch-emulated swipe, hidden-tab pause and offscreen pause remain. Any manual selection or interaction pauses persistently until explicit Play. Hover temporarily pauses. Keyboard focus anywhere within the slider prevents automatic progression; a keyboard Play request remains paused until focus leaves the slider, then starts a fresh interval. It does not resume after a manual pause without an explicit Play request. The playback text/icon reflects state without relying on color.

There is one shared H1. Inactive slide panels are hidden, inert and excluded from the accessibility tree; they expose no extra tab stops. Controls have accessible labels and 44px minimum targets; native Enter/Space, arrows, Home/End and visible focus were tested. Only manual slide changes update the polite status region; autoplay creates no repeated announcements. The enhancement guard prevents duplicate listeners, and request tokens prevent an older slow image from replacing a newer selection. A failed first-image marker is not copied into later pictures. The final interaction audit also caught a pending automatic image committing after Pause or a hidden-tab event. Version 2 rechecks rotation permission after decoding and before committing. Tests held the next image response, paused/hidden the slider, then released it: the current slide correctly remained at 0. Version 1 incorrectly advanced to 1; the before/after evidence is retained.

With JavaScript disabled, the first photograph/message and native service/quotation anchors remain. The quote anchor reaches the existing contact section; its summary opens the existing general-enquiry/email fallback. Guided quotation review remains the original JavaScript workflow. No duplicate form handler was added.

The exact extracted ZIP passed **100 width/theme/slide layouts**, **20 scoped axe scans with zero violations**, **eight unchanged outside-section comparisons**, and all interaction/fallback checks. Widths were 320, 375, 390, 430, 768, 1024, 1280, 1366, 1440 and 1920px in both themes, with all five slides. Headline/action/next-section geometry remained stable within one pixel for each width/theme. There was no text clipping, button overlap, horizontal overflow or local slider console/network error. Keyboard Play, focus-leave resume and duplicate enhancement were included in the maintained carousel contract tests.

Four additional tablet viewport/theme cases (768×1024 and 1024×768) exercised all five slides: 20 orientation/slide cases with stable hero height and no horizontal overflow. Four explicit user-pause captures, keyboard focus, active indicators, reduced motion, no-JavaScript and delayed-image states are included. Light/dark theme results are separate; the hero intentionally remains navy while the shared theme control and surrounding page keep their existing design.

At 400ms network latency and 750Kbps download, meaningful text/actions appeared before the first image arrived. Image arrival kept hero/next-section dimensions stable; the exact-package whole-page CLS measurement was 0.002388. This controlled test is separate from Lighthouse and does not claim production network behavior. Axe/accessibility-tree testing is not a physical screen-reader speech-output session.

## Performance evidence and limits

Lighthouse 13.5.0 ran three serial cold runs per mode, before and after, with identical settings and no competing browser tests. The baseline is the current cinematic slider candidate from this repository. Measurements use a local static PHP fixture, which does not reproduce Apache compression, production cache headers, Cloudflare or real hosting latency. DevTools MCP is unavailable; the existing Lighthouse/Playwright tooling was used, not a DevTools-MCP audit. TBT is not field INP.

| Median | Mobile before | Mobile candidate | Desktop before | Desktop candidate |
| --- | --- | --- | --- | --- |
| LCP (s) | 3.247 | 3.213 | 0.751 | 0.745 |
| FCP (s) | 2.233 | 2.243 | 0.544 | 0.544 |
| TBT (ms) | 167.5 | 190.0 | 21.5 | 27.0 |
| CLS | 0.000000 | 0.000000 | 0.000028 | 0.000000 |
| Lighthouse score | 89 | 88 | 99 | 99 |
| Transfer bytes | 406412 | 399072 | 535894 | 526433 |
| Requests | 22 | 22 | 26 | 26 |
| JS execution (ms) | 116.8 | 127.3 | 30.7 | 33.1 |

Mobile LCP raw runs: before 3.145 / 3.304 / 3.247s; after 3.511 / 3.096 / 3.213s. Desktop raw runs: before 0.756 / 0.751 / 0.747s; after 0.733 / 0.748 / 0.745s. All raw runs, settings, traces and summaries are preserved; the slow mobile after-run is not discarded.

The paired medians show no LCP/CLS regression: mobile LCP is 34ms lower, desktop 6ms lower, with fewer transferred bytes and the same request count. Differences this small and the visible run variance do not justify a claim of a statistically significant or real-world speed improvement. Mobile median TBT increased by 22.5ms and score fell one point; desktop score changed by 0 points. These are all reported, rather than selecting only favorable metrics.

**The existing 2.5s mobile LCP audit target remains FAIL**, at 3.213s. This redesign does not resolve the prior full-site performance release gate. No production-ready claim is made. Production compression/cache/CDN behavior, field INP and hosted mobile results remain unverified; no hosting configuration was changed to affect these numbers.

## Source, build and regression verification

Thirteen existing files were modified; **1,193 original files remain byte-identical**, including the shared header/footer, all 49 other public HTML pages, homepage HTML outside the hero, the maintained non-hero renderer, all 39 general regression sources, protected business JS/PHP and pricing/catalogue data. All 38 original main-content destinations, 70 HTML IDs and all ten hero CTA/prefill records remain. Homepage metadata, schema and sitemap are byte-identical; only the homepage content hash changes in SEO state. The 58-product catalogue and its source hashes are unchanged. No portal data, SMTP configuration, storage, hosting rules, dependency or new font was modified.

The maintained changes are in `src/hero-slides.json`, `src/hero-imagery.json`, `scripts/hero-slider.mjs`, `assets/hero-slider.js`, `assets/homepage2.css`, `scripts/build-hero-images.py` and the homepage script-version reference in `scripts/build-homepage.mjs`. Generated HTML/bundles/SEO state follow the normal pipeline. The existing carousel test is retained and extended for the new image version, tablet captures, single indicator set and keyboard playback behavior; a small signature-test wrapper calls that contract. New package/ZIP-test helpers and the single npm alias are included in the source inventory.

[Complete modified/new file inventory with hashes](docs/signature-hero-changed-files-2026-10-23.json). All 382 non-hero CSS selector entries retain their exact declarations, order and at-rule context. The full/pruned CSS regression passed. Two consecutive complete builds were byte-identical across 1262 source/output files, excluding retained dependencies/cache and this report/inventory. The inline complete homepage CSS matches its content-hashed asset exactly.

`npm run check` passed homepage, portfolio, SEO and estimator checks. The 39 general regression entrypoints below passed on local isolated SMTP/storage/browser fixtures. The five homepage/performance/public-action suites were rerun after the final pending-image pause correction; the full carousel contract was rerun on the exact version 2 archive. The new existing-carousel contract also passed on the extracted candidate. No real customer enquiry was sent, and both full/patch package fixtures recorded zero emails. The 57-file patch applied to its exact base produced a byte-identical 354-file candidate and passed four additional width/theme smoke cases with all five slides, the quotation, six bento cards and three timeline stages preserved.

| General regression entrypoint | Result | Seconds |
| --- | --- | --- |
| `test-chatbot.mjs` | PASS | 35.6s |
| `test-booking.mjs` | PASS | 27.2s |
| `test-estimator-calculations.mjs` | PASS | 0.7s |
| `test-estimator-api.mjs` | PASS | 3.9s |
| `test-navigation.mjs` | PASS | 73.3s |
| `test-homepage.mjs` | PASS | 172.8s |
| `test-estimator-browser.mjs` | PASS | 45.6s |
| `test-support-api.mjs` | PASS | 6.1s |
| `test-support-browser.mjs` | PASS | 23.4s |
| `test-order-calculations.mjs` | PASS | 0.5s |
| `test-portfolio.mjs` | PASS | 58.9s |
| `test-order-api.mjs` | PASS | 4.4s |
| `test-performance.mjs` | PASS | 30.6s |
| `test-order-browser.mjs` | PASS | 15.6s |
| `test-order-reliability.mjs` | PASS | 17.5s |
| `test-order-integrations.mjs` | PASS | 16.1s |
| `test-order-storage.mjs` | PASS | 1.8s |
| `test-homepage-css.mjs` | PASS | 81.1s |
| `test-review-api.mjs` | PASS | 6.8s |
| `test-review-storage.mjs` | PASS | 1.8s |
| `test-reviews-integrations.mjs` | PASS | 0.2s |
| `test-footer.mjs` | PASS | 146.2s |
| `test-reviews-browser.mjs` | PASS | 23.5s |
| `smoke-public-pages.mjs` | PASS | 83.1s |
| `test-helper-access.mjs` | PASS | 0.5s |
| `test-client-experiences.mjs` | PASS | 69.4s |
| `test-audit-reliability.mjs` | PASS | 14.1s |
| `test-public-actions.mjs` | PASS | 132.3s |
| `test-review-moderation.mjs` | PASS | 137.2s |
| `test-managed-calculations.mjs` | PASS | 0.6s |
| `test-header-refinement.mjs` | PASS | 83.8s |
| `test-managed-api.mjs` | PASS | 4.6s |
| `test-signature-header.mjs` | PASS | 57.9s |
| `test-managed-browser.mjs` | PASS | 75.3s |
| `test-tech-header-2.mjs` | PASS | 59.1s |
| `test-header-polish.mjs` | PASS | 28.5s |
| `test-homepage2.mjs` | PASS | 194.0s |
| `test-services-bento.mjs` | PASS | 93.0s |
| `test-process-timeline.mjs` | PASS | 65.6s |

## Review artifacts, backup and release

[Before/after gallery, all five desktop/mobile slides, both themes, tablet and interaction states](../hosting-upload-signature-hero-2026-10-23/signature-hero-review.html). Screenshots are from the exact extracted ZIP. Full viewport comparisons include the unchanged header; isolated hero captures hide fixed navigation only for capture, consistently before and after. The live homepage inspected read-only remains different from the reviewed repository candidate. No production upload, extraction, DNS/CDN action, deployment or live email test occurred.

| Artifact | ZIP | Runtime files | Bytes | SHA-256 |
| --- | --- | --- | --- | --- |
| candidate | `fcg-signature-hero-candidate-2026-10-23-v2.zip` | 354 | 9,806,196 | `aa8834f1bd04678760aaccb10e511de02d45740fa1e7ab843bee4dd2642c7770` |
| update | `fcg-signature-hero-update-2026-10-23-v2.zip` | 57 | 2,875,438 | `13056f4beef1f396928bb52e2af8951ff5b04838bba4f088f21384197895fa74` |

The minimal update requires the exact cinematic base `fcg-homepage-hero-slider-candidate-2026-10-23-v1.zip`, SHA-256 `9043438760a653938385abcde7b60b663992a01e964f487a952c0cacf543f345`. **Do not apply it to the older live website.** The full candidate includes earlier reviewed but undeployed work; migration from a different live base requires its own concrete review and approval. Version 2 supersedes the earlier Signature Hero version 1 review ZIPs in this folder; do not deploy version 1. Archives exclude private configs, portal/auth deployment, uploads/state, source scripts, dependencies and review material. SHA/CRC, safe unique paths, runtime-import closure, known private-value scan and catalogue checks passed. There are no deletions.

The verified development rollback backup is `C:/Users/admin/.codex/private/fcg-signature-hero-20261023/before-signature-hero.zip`: 1,206 files, 96,066,903 bytes, SHA-256 `aeb85a2d7fe386c7a04c9f1f6eb6a9f5c9c0b78f499c23901fb1aab8560586ba`, CRC PASS. It is **not a fresh hosting backup**. Never restore it wholesale over live private/runtime state. [Release and rollback procedure](../hosting-upload-signature-hero-2026-10-23/signature-hero-release-2026-10-23.md) describes the exact-base gate, fresh hosting backup, assets-first/index-last installation and restoring overwritten files while retaining versioned assets.

## Remaining gates

| Gate | Status | Evidence / remaining work |
| --- | --- | --- |
| Original signature design, responsive layout and accessible local interaction | PASS | 100 layouts, 20 axe scans, eight outside comparisons, 20 extra tablet cases |
| General business regression and candidate/patch behavior | PASS | 39 scripts plus carousel contracts; exact archive and overlay identity |
| Repeat builds, local rollback snapshot and package checks | PASS | Hash, CRC, safe paths, no deletions, unchanged protected source |
| Paired LCP/CLS comparison | PASS within these lab runs | Small median reductions; no statistical or production improvement claim |
| Existing 2.5s mobile LCP release target | FAIL | 3.213s local median |
| Fresh hosting backup and verified correct release base/prerequisites | BLOCKED | Not established for this candidate; live base differs |
| Inherited external Cloud/customer destinations and actual live enquiry receipt | NOT TESTED here | Prior release holds are not resolved by a local hero task; no URLs guessed |
| Physical iPhone/Safari, Android and assistive-technology speech output | NOT TESTED | Browser/touch emulation only; earlier device feedback does not cover this candidate |
| Deployment and post-deploy smoke tests | NOT TESTED | Explicit approval not provided; not deployed |

The result is ready for local design review, not production release. Explicit approval, the applicable hosting/rollback procedure and unresolved full-site release gates remain required.
