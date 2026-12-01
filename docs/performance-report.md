# Website performance optimisation — 17 October 2026

The existing static website has been optimised directly. Its public content, design, service/package information, project screenshots, URLs, SEO data and enquiry workflows are preserved. No framework replacement, paid service, database, portal modification or production infrastructure change was introduced.

## Measurements

<!-- PERFORMANCE_TABLES:START -->
### Mobile

| Page | Score | LCP (s) | TBT (ms) | CLS | Transferred (KB) | Requests |
|---|---:|---:|---:|---:|---:|---:|
| Homepage | 75 → 89 | 3.84 → 3.01 | 514 → 193 | 0.0000 → 0.0000 | 398.0 → 293.8 | 26 → 21 |
| IT support service | 87 → 92 | 3.39 → 3.08 | 0 → 0 | 0.0000 → 0.0000 | 395.0 → 362.6 | 21 → 14 |
| Packages | 86 → 97 | 2.96 → 2.40 | 0 → 94 | 0.0000 → 0.0000 | 240.2 → 229.8 | 15 → 11 |
| Projects index | 88 → 90 | 3.39 → 3.24 | 0 → 13 | 0.0038 → 0.0038 | 402.5 → 385.2 | 24 → 18 |
| FCG Cloud project | 87 → 87 | 3.63 → 3.68 | 0 → 12 | 0.0006 → 0.0006 | 442.3 → 425.1 | 24 → 18 |
| Contact | 90 → 97 | 2.96 → 2.48 | 0 → 66 | 0.0002 → 0.0000 | 258.0 → 242.0 | 18 → 12 |
| Consultation booking | 87 → 93 | 3.17 → 2.93 | 202 → 0 | 0.0000 → 0.0000 | 328.0 → 310.8 | 25 → 19 |
| Phone catalogue | 80 → 84 | 3.76 → 3.61 | 0 → 205 | 0.0039 → 0.0000 | 435.9 → 426.2 | 17 → 15 |

### Desktop

| Page | Score | LCP (s) | TBT (ms) | CLS | Transferred (KB) | Requests |
|---|---:|---:|---:|---:|---:|---:|
| Homepage | 99 → 100 | 1.01 → 0.73 | 2 → 13 | 0.0000 → 0.0000 | 489.1 → 418.1 | 29 → 25 |
| IT support service | 100 → 100 | 0.69 → 0.69 | 0 → 0 | 0.0000 → 0.0000 | 395.0 → 362.6 | 21 → 14 |
| Packages | 96 → 100 | 0.97 → 0.52 | 0 → 7 | 0.0073 → 0.0000 | 255.5 → 244.5 | 16 → 12 |
| Projects index | 99 → 100 | 0.75 → 0.77 | 0 → 3 | 0.0044 → 0.0044 | 506.7 → 489.5 | 27 → 21 |
| FCG Cloud project | 99 → 100 | 0.79 → 0.73 | 30 → 0 | 0.0000 → 0.0000 | 430.7 → 413.4 | 24 → 18 |
| Contact | 97 → 100 | 0.96 → 0.54 | 0 → 0 | 0.0023 → 0.0000 | 257.9 → 242.0 | 18 → 12 |
| Consultation booking | 99 → 100 | 0.75 → 0.69 | 25 → 4 | 0.0000 → 0.0000 | 342.7 → 325.5 | 26 → 20 |
| Phone catalogue | 90 → 99 | 1.10 → 0.77 | 0 → 21 | 0.1214 → 0.0000 | 518.5 → 508.1 | 20 → 18 |

Homepage mobile medians: LCP improved 21.6%, TBT fell 62.5%, and initial transferred bytes fell 26.2%. Score range: [67, 78] before and [73, 90] after; TBT range: [289, 623] ms before and [192, 786] ms after. The outlier remains visible in these results.

<!-- PERFORMANCE_TABLES:END -->

Lighthouse 13.5.0 ran in headless Microsoft Edge against the same local PHP 8.4.24 server, cold browser profiles, serially and without concurrent browser test suites. Mobile: 412 × 823, device scale 1.75, simulated 150 ms RTT, 1,638.4 Kbps throughput and 4× CPU slowdown. Desktop: 1,350 × 940, scale 1, 40 ms RTT, 10,240 Kbps and 1× CPU. Each homepage profile has three samples; every other route/profile has one. Homepage table values are independent medians. All raw samples, warnings, exact settings, FCP, Speed Index, simulated TTFB, origin response time, transfer bytes, requests, script execution and main-thread work are retained in [performance-results.json](performance-results.json) and [performance-environment.json](performance-environment.json).

These are lab measurements over localhost HTTP/1.1 without origin compression, Apache caching directives or the live CDN. Scores vary with CPU/network conditions and third-party tracking. They are evidence of a local improvement, not a guarantee for visitors. The initial after-homepage sample had a substantial blocking-time outlier; it is included rather than discarded. Some baseline runs also reported Lighthouse CPU calibration warnings. Small single-sample changes on other pages should not be interpreted as statistically established gains.

**Field INP is unavailable.** PageSpeed Insights returned HTTP 429; an automated live homepage HEAD request returned Cloudflare HTTP 403. No CrUX/Search Console dataset was available. TBT is a lab diagnostic, not field INP. The optional local Web Vitals tool can observe an individual interaction visit but does not establish aggregated real-user Core Web Vitals.

## Bottlenecks addressed

- **Forced synchronous layout:** the floating contact widget previously appended its DOM and immediately read `scrollY`. The baseline trace attributes approximately 326 ms of forced reflow to this startup call. The scroll read now runs in a frame after startup writes; `pageshow` also handles restored positions. The after trace no longer reports that forced reflow. Closed contact menus also avoid repeated identical attribute writes.
- **Offscreen rendering:** supporting browsers can skip rendering homepage sections away from the viewport using `content-visibility:auto`, with remembered intrinsic sizes and responsive initial estimates. The hero remains eager, content stays in the DOM/accessibility tree, and print renders everything. Scroll-to-section, anchors, form opening and responsive layout are verified. Unsupported browsers retain normal rendering.
- **Closed quotation form startup:** the form's CSS, module and question schema load when the panel opens, a direct quotation fragment is visited, or the assistant prepares it. Loading status, explicit retry after a temporary stylesheet failure, preserved input and a guarded advance action remain available. Styles are owned by the shared quotation entry point, so direct assistant handover works too.
- **Assistant loading:** the responsive launcher uses 1.6 KB of CSS; full chat styling and code wait until first open. Eight separate public knowledge JSON requests become one minified, content-hashed request containing the exact same eight datasets. Reopening reuses the mounted assistant. Booking, chat and quotation now import the same versioned quotation module, avoiding duplicate schema requests. Sales submission still uses the existing server-side endpoint and fixed sales destination.
- **CSS delivery:** the build combines compatible local stylesheet groups and removes serialization whitespace/comments without rewriting selectors, declarations, specificity or cascade order. It never combines across inline styles. Homepage pruning additionally removes classes absent from both its HTML and runtime sources, while retaining functional/attribute selectors and generated form/widget states. The responsive/interactive suites verify the result. Content-hashed output URLs make changed styles independent of old cached URLs.
- **Fonts:** Google font stylesheet/connection dependencies are replaced with self-hosted WOFF2 files for the same established families and weights. The Manrope binary is identical to the existing local font. Relevant legacy display fonts are preloaded, duplicate preloads are removed, `font-display:swap` and system fallbacks remain, and original font licences are retained. Original-font pages and both themes were visually compared. Sources and hashes are recorded in [performance-font-sources.json](performance-font-sources.json).
- **Scroll work:** service pages no longer read every section's layout on each scroll when the shared navigation has no local-section links. The retained legacy section-link path batches reads and writes once per frame.
- **Narrow utility page:** the legacy thank-you logo now keeps its intrinsic aspect ratio and fits its container at 320 px. Its decorative reveal/pulse effects also respect reduced motion. Content and its existing redirect behavior are unchanged.
- **Images:** existing genuine WebP project screenshots, responsive variants, image dimensions, alt text, high-resolution originals, asynchronous decoding and below-fold lazy loading are preserved. Eight remaining phone PNG references on the VoIP service/signup pages now use their existing high-quality WebP counterparts: linked asset bytes fall from 3,228,602 to 189,220 (94.1%); this is an asset total, not a full-page network measurement. Original image files remain intact. The homepage's LCP element is text, not a hero image. Its offscreen project imagery is no longer downloaded prematurely just to render distant content. The real above-fold project image retains eager/high-priority loading. No client screenshots were replaced or recompressed.

## Reliability and preservation

The public website uses static HTML/CSS/JavaScript and a PHP enquiry endpoint, with no public-site database. PHP API/mailer files, private SMTP configuration and portal/auth files are unchanged. No PHP version, session policy, mail routing, payment system, customer database or email hosting configuration was changed. Production error logs and OPcache settings were inaccessible; local quotation/booking fixture logs had no PHP warnings/errors.

Cloudflare was reviewed read-only. Brotli, HTTP/2 and HTTP/3 are already enabled on its Free Website plan. No DNS, MX, SPF, DKIM, DMARC, subdomain, cache or security rule was changed. The existing one-week public-asset origin policy remains; no caching of HTML, session tokens, submission results or personal records was introduced. Live origin/header verification remains necessary.

Automated comparison against the pre-change backup confirms the same marketing text, metadata, structured data, links, controls, form contracts and image alt text on all 45 public HTML pages. The sitemap still has 43 indexable canonical URLs, with the same two noindex utility pages. Only modification dates reflect changed public files. Identical rebuilding is stable.

Verification includes 65 homepage/detail responsive checks; 35 portfolio checks; a further 90 checks across every public page at 320 and 1,440 px with no application console/page errors, failed local responses, loaded broken images or horizontal overflow; navigation, themes, dropdowns, Escape/focus behavior, project filtering and gallery controls; dark/light accessibility scans; all quotation/assistant scenarios and all five booking types. Thirty-two fully rendered visual comparisons preserve page heights and typography, with at most 0.035% of pixels differing by more than 10 intensity levels. The suites cover review/edit/cancel, validation, source attribution, editable assistant handover, correct sales routing, references, duplicate suppression, safe retry, uncertain-send status checks, optional acknowledgements and clean PHP fixture logs. Additional performance tests verify lazy requests, schema sharing, reopen caching, draft preservation after a load failure, actual scrolling into deferred sections and the opt-in diagnostic.

SMTP tests use a local fixture with synthetic details and **send no new live emails**. Existing production delivery is not newly verified. Pixel 7 and iPhone 13 viewport/touch emulation uses Chromium/Edge; physical Android/iPhone hardware and Safari/WebKit were not available. External project-link URLs and target/security attributes are preserved; external site availability is not a hosting guarantee. The existing Apollo tracker returned HTTP 400 for some localhost tracking requests during the console sweep. Those external integration warnings are recorded separately; tracking was preserved and its production acceptance remains unverified.

## Remaining work and deployment

Several mobile pages, including the homepage and project detail, still miss the 2.5-second LCP goal. Typography, stylesheet/font delivery and project-image rendering remain relevant costs, and the homepage's first-run blocking outlier warrants repeat production profiling. Some individual TBT or LCP measurements also increased; compare the complete tables rather than assuming every metric improved. The goal is improved usability with preserved behavior; neither a score nor field Core Web Vitals is guaranteed. Production compression/cache delivery, server latency, mail receipt, redirects and real-user INP must be checked after upload.

See [deployment, rollback, repeatable audit and private local monitoring instructions](performance-deployment.md). The prepared ZIP is an overlay for the existing DirectAdmin public website. Local implementation and automated regression checks do not imply that production has been updated. [Changes and verification manifest](performance-changes.json) records protected-file checks and modified source files.

References: [INP and field/lab diagnosis](https://web.dev/articles/optimize-inp), [content-visibility behavior](https://web.dev/articles/content-visibility), [Web Vitals library](https://github.com/GoogleChrome/web-vitals).
