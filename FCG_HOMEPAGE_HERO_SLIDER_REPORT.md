# FCG Homepage Hero Slider Report

23 October 2026 · Homepage hero only · **Local functional verification PASS. Performance/release HOLD. Not deployed.**

## Result and release decision

The maintained homepage now has five distinct full-width technology photographs, the exact requested messages, ten working actions, a seven-second user-controlled slideshow and a stable responsive layout. Existing shared header/logo/navigation, services bento, process timeline, projects, footer and business workflows are preserved.

**This candidate is not production-ready.** The local mobile median LCP increased by 262ms (8.7%) from 3.016s to 3.278s. The existing 2.5s mobile target is unmet. This is a measured failure of the performance release gate, despite passing functional/accessibility checks. Further LCP work and a new frozen performance/package check are required before release approval. Inherited hosting, external destination and live enquiry gates remain unresolved by this local visual task.

The before state is the **reviewed Process Timeline repository candidate**, including prior Homepage 2.0 and Services Bento work. The older live homepage inspected read-only on this task returned 200 and lacked these markers. The update ZIP cannot be overlaid on that older live site. No hosting, DNS, Cloudflare, SMTP, portal or private-upload settings were changed, and no live customer enquiry was sent.

## Maintained implementation and preservation

`src/hero-slides.json` owns slide content and CTA metadata. `scripts/hero-slider.mjs` renders the semantic first slide, all five description/action panels, controls and responsive preload hints. `scripts/homepage2.mjs` calls this renderer; only the old hero expression and decorative technology illustration were replaced. `scripts/build-homepage.mjs` includes the homepage-only enhancement script and image preloads. `assets/homepage2.css` owns the scoped `#hero` presentation. `assets/hero-slider.js` supplies the dependency-free enhancement.

The old hero occupied an asymmetric illustration/copy grid. Its 61 obsolete hero selector entries were removed; mixed selector rules retain their unrelated selectors. 382 non-hero selector entries retain their exact order, declarations and at-rule context. The new hero uses the existing fonts/buttons and midnight-navy/corporate-blue palette, a constrained left-aligned copy area, distinct photography, controlled navy shading and a 750ms opacity-only crossfade. It is not a second homepage section or a new application.

The primary title, descriptions and CTA geometry reserve space across slides. Buttons stack on phones; the footer controls wrap into two rows. No horizontal scrolling, text clipping or control overlap was found at 320, 375, 390, 430, 768, 1024, 1280, 1366, 1440 and 1920 CSS pixels in either theme, for all five slides. The hero stays navy in both themes. The shared theme control and surrounding page keep their existing behavior.

Source/hash checks found **1,125 original files unchanged**, including all **49 other public HTML pages**. Shared header/footer and homepage HTML outside the hero are byte-identical. All 36 original main-content destinations remain. Homepage title, description, canonical, metadata and structured data are unchanged. Sitemap/SEO state change only the homepage content hash and legitimate lastmod from 22 to 23 October. The only removed HTML IDs were two obsolete decorative SVG gradient definitions, `hp2-plane` and `hp2-edge`. Business JS/PHP, authentication, form handlers, review policy, managed pricing and the 58-product order catalogue are unchanged. No dependencies were added.

Four existing browser tests now select `.hp-hero a[href="#quote-form"]:visible`, because the second slide introduces another server-rendered but inactive quote link. Their other assertions are unchanged. A complete modified/new-file inventory with hashes is in [docs/hero-slider-changed-files-2026-10-23.json](docs/hero-slider-changed-files-2026-10-23.json).

## Slide content and actual CTA destinations

| Slide | Headline | Description | Existing actions |
| --- | --- | --- | --- |
| 1 | Smarter Technology. Stronger Security. Better Business. | Integrated IT, security, networking and digital solutions to help South African businesses operate confidently and grow. | Explore Our Services: `/services/`<br> Get a Quotation: `#quote-form`<br> |
| 2 | Websites Designed to Grow Your Business. | Modern, responsive and professional websites that help your business establish a stronger digital presence. | Explore Website Services: `/services/website-development/`<br> Request a Website Quote: `#quote-form`<br> |
| 3 | Smarter Security. Greater Peace of Mind. | Professional CCTV, alarm, access control and security solutions designed around your property and business requirements. | Explore Security Solutions: `/services/security/`<br> Calculate CCTV Estimate: `/price-estimator/?type=cctv`<br> |
| 4 | Reliable Technology. Seamless Connectivity. | Professional IT support, Wi-Fi, network infrastructure and technical solutions that keep your business connected. | Explore IT & Networking: `/services/it-support/`<br> Request IT Support: `/remote-support/`<br> |
| 5 | Connect Your Business to More Possibilities. | Professional hosting, business email, cloud and VoIP solutions to support modern business communication. | Explore Cloud Services: `/services/cloud-hosting/`<br> Explore VoIP Solutions: `/services/voip/`<br> |

The website quote uses the existing `.lead-cta` handover with `Website Design & Development`; an existing message draft is preserved. No duplicate quotation handler was created. The CCTV link uses the estimator's supported `?type=cctv` selector, verified in the browser. The support link opens the existing Remote Support form. The Cloud action uses the existing internal service page `/services/cloud-hosting/`, which returned 200 locally; it does not replace or guess an external FCG Cloud customer destination. Service routes are tested against the candidate, not asserted as proof of external provider availability. The original Discover action still targets `#services`.

## Photography, usage rights and delivery

Five actual stock photographs were verified on their official Unsplash photo pages on 23 October 2026 and are licensed under the [Unsplash License](https://unsplash.com/license). It permits commercial use and modification; attribution is optional. These are illustrative technology images, not representations of FCG premises, completed installations, clients or endorsements. A visible “Illustrative imagery” label makes that distinction. No invented project, rating, certification, price or guarantee was added.

| Slide image | Photographer | Verified source | Ten variants, total bytes |
| --- | --- | --- | --- |
| corporate | imgix | [Official photo page](https://unsplash.com/photos/black-imgix-server-system-pgdaAwf6IJg) | 407,047 |
| website | Team Nocoloco | [Official photo page](https://unsplash.com/photos/black-flat-screen-computer-monitor-on-gray-table-kaP9EcVeEc8) | 411,274 |
| security | odalv | [Official photo page](https://unsplash.com/photos/a-security-camera-attached-to-the-side-of-a-building-UN6FJNMYCzo) | 1,320,541 |
| network | Albert Stoynov | [Official photo page](https://unsplash.com/photos/a-close-up-of-a-network-with-wires-connected-to-it-dyUp7WPu5q4) | 324,728 |
| cloud | Taylor Vick | [Official photo page](https://unsplash.com/photos/cable-network-M5tzZtFCOfs) | 1,064,321 |

`src/hero-imagery.json` records original source URLs, hashes, crop/focal settings and rights provenance. `scripts/build-hero-images.py --originals-dir <external-folder>` reproduces 50 derivatives after verifying original hashes; `--download` is explicit and only fetches missing originals. Ordinary website builds never download stock imagery. EXIF is removed by decode/transpose/RGB conversion. The first photo's source crop excludes vendor branding without altering the photographed infrastructure. All files are served locally.

Each image has desktop 960×540, 1600×900 and 1920×1080 variants plus mobile 480×640 and 800×1067 crops, in AVIF and WebP. The complete variant set is 3,527,911 bytes. The first mobile AVIF is 13,811 bytes at 480px and 25,249 at 800px; desktop AVIF is 15,909, 30,576 and 41,316 bytes. Full derivative hashes/bytes are in `assets/hero/20261023/credits.json`. Inert metadata for later pictures reuses the first picture's responsive recipe rather than transferring five complete recipes in initial HTML.

The first image is in the initial HTML, eager, `fetchpriority="high"`, asynchronously decoded and matched by responsive AVIF preloads. Twenty cold width/theme cases requested **exactly one first-slide image**; the four later photos were not fetched until selection or autoplay needed them. Later images decode before slide commitment and are then reused. A request token prevents a delayed earlier image from overwriting a newer selection. WebP fallback and failed-image text/action fallback were verified. No third-party image CDN is contacted at runtime.

## Slideshow and accessibility checks

The first full message and working native service/quotation links render without JavaScript. The native quotation anchor reaches the existing contact section; its summary opens the existing general-enquiry/email fallback. The guided quotation review remains the existing JavaScript workflow. There is one shared homepage H1. Four inactive panels are `hidden`, `inert` and `aria-hidden`; inactive CTA labels are absent from the accessibility tree. Controls remain hidden/inert without JavaScript while reserving layout space.

The enhancement uses the real 7,000ms timer. Previous/next, five native indicators and the play/pause control have accessible names and 44px minimum targets. A counter and a thick indicator underline distinguish position without relying only on color. Keyboard arrows, Home, End, Enter, Space and native Tab order work. Focus is visible. Manual selection or content focus pauses persistently until Play; hover temporarily pauses; hidden tabs and an offscreen hero suspend the timer. Returning restarts a fresh interval. Reduced motion starts paused and removes the crossfade. Explicit Play remains available. Touch-emulated horizontal swipes work without intercepting links, vertical scrolling or browser-edge gestures.

Only manual changes update the polite status region; autoplay makes no repetitive announcements. Native controls, named slide groups and a named carousel region are used. No screen-reader speech output or physical-device assistive technology session was performed; axe/accessibility-tree checks are evidence within that limit.

The exact extracted candidate passed **100 layout cases, 20 scoped axe scans with zero violations and eight outside-section comparisons**, plus autoplay/pause, keyboard, quote draft/prefill, CCTV selection, support/service destinations, reduced motion, hidden/offscreen behavior, touch emulation, no-JavaScript fallback, WebP fallback, failed image, out-of-order image decoding and duplicate enhancement checks. The patch over its exact declared base was byte-identical to the full candidate and passed four additional width/theme smoke cases, including the quote, bento and timeline. Package fixtures recorded **zero emails**.

Under controlled 400ms latency / 750Kbps download, the first headline/actions remained visible before the image arrived. Delayed image arrival left hero/next-section dimensions stable; observed whole-page CLS was 0.000925. An earlier test exposed ~0.02 CLS when enabling the controls moved Discover. Reserving their layout before enhancement removed that shift; minor existing startup/font movements remain. Screenshots of the slow-image, no-JS, focus and reduced-motion states are included.

## Performance measurements and unresolved gate

Lighthouse 13.5.0 ran serially against the same local static PHP fixture: three cold runs per mode before and after, identical configuration, no competing browser tests, no run warnings. These are lab measurements; the fixture does not reproduce production compression, HTTP caching, Cloudflare or network conditions. DevTools MCP was unavailable, so the existing Lighthouse runner and Playwright/CDP were used; no DevTools-MCP trace or field INP measurement is claimed.

| Median metric | Mobile before | Mobile candidate | Desktop before | Desktop candidate |
| --- | --- | --- | --- | --- |
| LCP (s) | 3.016 | 3.278 | 0.690 | 0.749 |
| FCP (s) | 2.226 | 2.238 | 0.536 | 0.541 |
| TBT (ms) | 187.0 | 169.5 | 10.0 | 19.5 |
| CLS | 0.000009 | 0.000000 | 0.000002 | 0.000028 |
| Performance score | 89 | 88 | 100 | 99 |
| Transferred bytes | 368677 | 406405 | 492835 | 535892 |
| Requests | 20 | 22 | 24 | 26 |

Mobile raw LCP runs: before 3.406 / 3.016 / 3.012s; candidate 3.261 / 3.612 / 3.278s. Desktop raw runs: before 0.690 / 0.689 / 0.693s; candidate 0.742 / 0.749 / 0.755s. The LCP element changes from the original headline to the first background photograph, which adds real image payload; both represent user-visible largest content. The headline still renders from HTML immediately.

An initial implementation measured 3.411s mobile median. Deduplicating the four deferred responsive recipes reduced it to 3.270s in an interim comparison; the frozen candidate measurements after the status-region correction are above. An early-head preload experiment did not improve loading and was reverted; no duplicate preload/download is shipped. The first image has high priority and all later full-resolution downloads are deferred. Nevertheless, the remaining +262ms mobile regression and 2.5s target failure are explicitly **FAIL**, and require further performance work before approval. A separate uncommitted prototype deferred enhancement until window load and two animation frames. Its single mobile run measured 3.168s LCP (score 89); this still missed 2.5s and did not establish that the regression was resolved. It would also delay control availability until the load event, so it was not shipped. The maintained candidate retains the tested deferred script. See [load event documentation](https://developer.mozilla.org/en-US/docs/Web/API/Window/load_event) and [animation-frame documentation](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) for those scheduling semantics. Desktop remains under 1s, with negligible CLS. TBT is a lab metric, not field INP. Raw reports, traces/settings and summaries are in [audit-evidence](../hosting-upload-hero-slider-2026-10-23/audit-evidence/performance-comparison.json).

## Regression and build results

Thirty-nine established regression entrypoints passed on local fixtures. The first homepage2 run caught a one-pixel out-of-container box for the new clipped screen-reader status paragraph. A scoped inset/margin correction fixed it; the unchanged homepage2 assertions and the full/pruned CSS comparison both passed on rerun. The initial failure log is retained. API tests used isolated synthetic SMTP/storage, not real mailbox delivery. Browser groups had separate PHP fixtures. Existing legacy release packages were not re-deployed. Results do not establish live SMTP receipt, an active FCG Cloud subscription or production PHP/storage behavior.

| Entrypoint | Result | Duration |
| --- | --- | --- |
| `test-chatbot.mjs` | PASS | 32.8s |
| `test-booking.mjs` | PASS | 24.7s |
| `test-estimator-calculations.mjs` | PASS | 0.6s |
| `test-estimator-api.mjs` | PASS | 3.6s |
| `test-navigation.mjs` | PASS | 68.1s |
| `test-homepage.mjs` | PASS | 81.0s |
| `test-estimator-browser.mjs` | PASS | 45.3s |
| `test-support-api.mjs` | PASS | 6.0s |
| `test-support-browser.mjs` | PASS | 23.1s |
| `test-order-calculations.mjs` | PASS | 0.5s |
| `test-portfolio.mjs` | PASS | 58.8s |
| `test-order-api.mjs` | PASS | 4.0s |
| `test-performance.mjs` | PASS | 15.3s |
| `test-order-browser.mjs` | PASS | 15.5s |
| `test-order-reliability.mjs` | PASS | 17.1s |
| `test-order-integrations.mjs` | PASS | 14.7s |
| `test-order-storage.mjs` | PASS | 1.3s |
| `test-review-api.mjs` | PASS | 6.0s |
| `test-review-storage.mjs` | PASS | 1.7s |
| `test-homepage-css.mjs` | PASS | 80.8s |
| `test-reviews-integrations.mjs` | PASS | 0.2s |
| `test-footer.mjs` | PASS | 144.9s |
| `test-reviews-browser.mjs` | PASS | 24.9s |
| `smoke-public-pages.mjs` | PASS | 82.8s |
| `test-helper-access.mjs` | PASS | 0.4s |
| `test-client-experiences.mjs` | PASS | 68.3s |
| `test-audit-reliability.mjs` | PASS | 13.5s |
| `test-review-moderation.mjs` | PASS | 127.7s |
| `test-public-actions.mjs` | PASS | 64.3s |
| `test-managed-calculations.mjs` | PASS | 0.6s |
| `test-managed-api.mjs` | PASS | 4.5s |
| `test-header-refinement.mjs` | PASS | 82.0s |
| `test-signature-header.mjs` | PASS | 58.6s |
| `test-managed-browser.mjs` | PASS | 74.1s |
| `test-homepage2.mjs` | PASS | 103.0s |
| `test-tech-header-2.mjs` | PASS | 61.1s |
| `test-header-polish.mjs` | PASS | 28.6s |
| `test-services-bento.mjs` | PASS | 90.5s |
| `test-process-timeline.mjs` | PASS | 67.2s |

`npm run check` passed the existing source/portfolio/SEO/estimator checks. Two consecutive complete website builds were byte-identical across 1204 maintained source/output files, excluding dependencies/cache and this report/inventory. The optimized inline homepage stylesheet matches its content-hashed asset exactly. Both ZIPs passed CRC, unique/safe path, SHA-256, runtime-import closure, catalogue/source integrity and private-value leak checks. No private config, portal/auth deployment, uploads, build source or review materials are inside either public runtime ZIP.

## Screenshots and review artifacts

[Open the before/after gallery and all five slides in desktop/mobile, both themes](../hosting-upload-hero-slider-2026-10-23/hero-slider-review.html). The after images come from the exact extracted candidate, not a separate mockup. Before captures additionally cover 768/1024px; the full final layout matrix is recorded in browser evidence. Physical iPhone/Safari and Android testing of this slider is **NOT TESTED**. Earlier user device confirmation applied to older work and is not reused as evidence for this candidate.

| Artifact | Filename | Files | ZIP bytes | SHA-256 |
| --- | --- | --- | --- | --- |
| candidate | `fcg-homepage-hero-slider-candidate-2026-10-23-v1.zip` | 302 | 7,037,945 | `9043438760a653938385abcde7b60b663992a01e964f487a952c0cacf543f345` |
| update | `fcg-homepage-hero-slider-update-2026-10-23-v1.zip` | 58 | 3,660,550 | `3c0a6b4d5674930ff7429e19fa42d123cc945cfd19dfb65eebe68cf77f4789af` |

The update requires the exact Process Timeline base `fcg-process-timeline-candidate-2026-10-22-v1.zip`, SHA-256 `479a2de90e263f535db37fc71dc0601c8c9d17f9137b34d91dbb56e6d5a86743`. It has no deletions. The full candidate includes prior reviewed but undeployed homepage work and is not permission to replace a live host with a different base. See [release and rollback procedure](../hosting-upload-hero-slider-2026-10-23/hero-slider-release-2026-10-23.md).

The verified local development snapshot is `C:/Users/admin/.codex/private/fcg-hero-slider-20261023/fcg-development-before-hero-20261023.zip`: 1,139 files, 92,354,624 bytes, SHA-256 `24099569cf07e8489a39615c69b7e672436108fcedb752dfd70f34f99f1d4937`, CRC PASS. It is a development rollback backup, **not a fresh validated hosting backup**, and must not be restored wholesale over production uploads or private state.

## Gate summary

| Gate | Status | Evidence or remaining work |
| --- | --- | --- |
| Maintained source, responsive slider, accessibility and existing local workflows | PASS | 100 layouts, 20 axe scans, eight outside comparisons; 39 regression entrypoints |
| Repeatable builds, ZIP identity and local rollback snapshot | PASS | Byte/SHA/CRC and exact extracted archive tests |
| Mobile LCP and no performance regression | FAIL | 3.278s median; +262ms versus baseline; 2.5s target unmet |
| Fresh hosting backup, correct deployment base and hosting prerequisites | BLOCKED | Not established for this candidate; older live homepage differs |
| External FCG Cloud/customer destination failures | BLOCKED | Inherited release gate; preserved destinations; no replacement guessed |
| Actual live enquiry receipt for critical workflows | BLOCKED | No new live submissions/receipt verification in this local design task |
| Physical iPhone/Safari and Android slider checks | NOT TESTED | Browser/touch emulation only |
| Production deployment and post-deploy smoke tests | NOT TESTED | Explicit approval not provided for this candidate; no deployment performed |

Release remains on hold until performance, inherited external/hosting/live-delivery gates and review/approval are resolved. No production-ready claim is made.
