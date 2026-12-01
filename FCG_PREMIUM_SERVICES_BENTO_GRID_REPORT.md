# FCG Premium Services Bento Grid Report

Date: 22 October 2026 · Scope: homepage Core Services only · **Status: local implementation and package verification PASS; release HOLD; not deployed.**

## Result and design

The maintained homepage now renders an asymmetric 12-column bento at widths of 1200px and above: Website / IT / CCTV span **6–3–3**, followed by Networks / Cloud / VoIP at **3–3–6**. At 601–1199px it becomes two equal columns; at 600px and below it stacks in reading order. Cards have 18px corners, responsive typography, existing brand tokens, subtle surfaces and borders, existing service icons and six compact static SVG motifs. The two wide cards have proportionate illustrations, not extra service claims.

The section heading is “Integrated technology. Built around your business.” The existing approved introduction and all six approved titles, descriptions and destinations are retained. Explore All Services links to `/services/`; the existing branding/digital marketing link remains `/services/branding-digital/`. Each card is one accessible native anchor covering its entire surface, with a meaningful title and description, a Learn More indicator and a visible 3px focus ring. Hover moves the card by only 2px over 200ms. Reduced motion disables transforms/transitions. No diagnostic dashboard, customer screenshot, CCTV footage, hosting specification, live call effect or testimonial has been invented.

The implementation is based on the repository's **existing, undeployed Homepage 2.0 candidate**. Read-only public inspection found the earlier live homepage, without the Homepage 2.0 or bento markers. The live site is not the screenshot baseline. Cloudflare-transformed responses cannot prove exact hosting file identity.

## Before-and-after review

[Open the complete visual review](../hosting-upload-services-bento-2026-10-22/services-bento-review.html). It contains paired desktop, tablet and phone captures in both themes, links to all 22 requested after captures, plus hover, focus and enlarged-text states. After images were captured from the exact extracted candidate ZIP. Fixed navigation/contact/assistant/back-to-top controls are hidden only for isolated section screenshots where specified; the website runtime is not changed.

| Capture | Before | After |
| --- | --- | --- |
| Desktop dark, 1440px | [PNG](../hosting-upload-services-bento-2026-10-22/review-screenshots/before/services-1440-dark.png) | [PNG](../hosting-upload-services-bento-2026-10-22/review-screenshots/after/services-1440-dark.png) |
| Desktop light, 1440px | [PNG](../hosting-upload-services-bento-2026-10-22/review-screenshots/before/services-1440-light.png) | [PNG](../hosting-upload-services-bento-2026-10-22/review-screenshots/after/services-1440-light.png) |
| Tablet light, 768px | [PNG](../hosting-upload-services-bento-2026-10-22/review-screenshots/before/services-768-light.png) | [PNG](../hosting-upload-services-bento-2026-10-22/review-screenshots/after/services-768-light.png) |
| Phone dark, 390px | [PNG](../hosting-upload-services-bento-2026-10-22/review-screenshots/before/services-390-dark.png) | [PNG](../hosting-upload-services-bento-2026-10-22/review-screenshots/after/services-390-dark.png) |
| Phone light, 390px | [PNG](../hosting-upload-services-bento-2026-10-22/review-screenshots/before/services-390-light.png) | [PNG](../hosting-upload-services-bento-2026-10-22/review-screenshots/after/services-390-light.png) |

Actual screenshots were visually inspected at desktop dark/light, tablet light, phone dark/light and 320px, plus keyboard focus and hover. Titles wrap within their cards; SVGs occupy separate layout space. The card areas have no clipped copy or decorative/text collisions. The section has no empty grid cells and keeps the original homepage's other sections intact.

Measured section heights (same content outside this section):

| Width | Before | After |
| --- | --- | --- |
| 390px | 1587px | 1673px |
| 768px | 1092px | 1077px |
| 1440px | 903px | 1018px |

## Preserved service inventory

Each existing production service URL returned HTTP 200 at its original URL during read-only inspection; local and extracted-candidate checks also returned 200. This verifies these six internal service pages, not every external destination linked from them.

| Existing title | Preserved destination | Preserved description |
| --- | --- | --- |
| Website Design & Development | `/services/website-development/` | Business websites, e-commerce and digital experiences, built around your brand. |
| IT Support & Maintenance | `/services/it-support/` | Support, repairs and maintenance for your team and everyday technology. |
| CCTV & Security Solutions | `/services/security/` | CCTV, alarms and access control for your people and premises. |
| Wi-Fi & Network Infrastructure | `/services/networking/` | Wi-Fi, structured cabling and networks for a connected workplace. |
| Cloud, Hosting & Business Email | `/services/cloud-hosting/` | Hosting, domains and business email through our FCG Cloud division. |
| VoIP & Communication Systems | `/services/voip/` | Business calling and hosted switchboards that connect your team and customers. |

## Maintained sources and generated outputs

| File | Change |
| --- | --- |
| `scripts/services-bento.mjs` | New maintained static renderer; imports no new dependency and receives the existing icon function. |
| `scripts/homepage2.mjs` | Replaces only the previous Core Services template with the maintained renderer. |
| `assets/homepage2.css` | Replaces the old service rules with a single scoped bento style block and responsive states. Removes 29 old service selector entries while preserving mixed-selector non-service declarations. |
| `scripts/test-services-bento.mjs` | Adds geometry, preservation, whole-card, navigation, accessibility, motion and no-JS tests. |
| `scripts/package-services-bento.py` | Immutable allowlisted public packages, checksums, dependency closure and private-value scan. |
| `scripts/test-services-bento-package.mjs` | Extracted-candidate and exact base/update-overlay verification. |
| `package.json` | Adds only `test:services-bento`; dependencies and other commands unchanged. |
| `index.html`, `assets/homepage-bundle.css`, `assets/homepage-bundle.optimized.css` | Regenerated homepage and matching CSS. |
| `assets/performance/styles-379db49796c19c01.css` | New complete hashed CSS, matching the homepage's inline CSS byte-for-byte. |
| `src/seo-state.json` | Build-generated homepage content hash; public sitemap dates/configuration unchanged. |
| `docs/services-bento-release-2026-10-22.md` | Release/base gate and targeted rollback instructions. |
| `docs/services-bento-changed-files-2026-10-22.json` | Per-file source change hashes, new files and public-update membership. |

Seven pre-existing source/output files changed; 1,112 original snapshot files remain byte-identical. The public minimal update contains only five files. No original files were deleted. The unchanged `src/homepage-services.json` remains the source of the six card titles, descriptions and routes. No new fonts, raster assets, browser JavaScript, third-party libraries or runtime dependencies were introduced. Intermediate build hashes are not shipped unless already retained in the declared base.

## Verification results

| Check | Status | Evidence / limit |
| --- | --- | --- |
| Build and existing `npm run check` | PASS | Homepage, portfolio, SEO and estimator checks completed. |
| Two consecutive complete builds | PASS | 1,128 source/output hashes identical; this report/inventory and retained dependencies/cache excluded. |
| Exact six card inventory | PASS | Maintained source and recorded before-DOM titles/descriptions/URLs match. |
| All requested viewport widths, both themes | PASS | 22 layout cases; no horizontal overflow, card overlaps, clipped text or diagram/copy collisions. |
| Whole-card interaction | PASS | Five hit-test points × six cards × 22 layouts = 660 points; link/article bounds match. All six blank-corner clicks and all six keyboard Enter activations reach their original pages. |
| Accessibility | PASS | Six scoped axe scans at 390/768/1440px in both themes; zero violations. Semantic H2, unique homepage H1, meaningful link names, visible focus, DOM/Tab order and hidden non-focusable SVGs checked. This is not a complete WCAG certification. |
| Motion and touch | PASS | Reduced-motion transform none/transition 0s; normal hover −2px after 240ms; touch-emulated card navigation passes. |
| Reflow/enlarged text | PASS | 640 CSSpx reflow equivalent to a 1280px viewport at 200% zoom, plus doubled title/body/action font stress; no overflow or illustration collisions. Physical browser/OS zoom was not separately exercised. |
| No-JavaScript navigation | PASS | All six cards visible at 320px; native card click reaches the service page. |
| Console/resource errors | PASS | No page errors or local HTTP 4xx/5xx in targeted tests. |
| Existing website regressions | PASS | 37 existing entrypoints, all exit 0; detailed table below. Fixtures use isolated local SMTP/private storage, not real delivery. |
| Exact release archive and update overlay | PASS | CRC, safe paths, 248-file full archive, five-file update and exact base-overlay identity; repeated 22 layouts/six axe scans/six outside comparisons from the full ZIP, four overlay layouts and six routes. Zero emails from package tests. |
| Source/content preservation | PASS | All 49 other public pages, header/footer, homepage main HTML outside Services, SEO metadata/schema, script tags and business runtime unchanged. All 36 original main destinations and 52 original IDs retained; all 58 catalogue products/source hashes unchanged. |
| Outside-section rendered layout/styles | PASS | Six exact before/after comparisons: 390px dark (402 elements), 390px light (403 elements), 768px dark (415 elements), 768px light (416 elements), 1440px dark (439 elements), 1440px light (440 elements). Page y positions after Services naturally shift with its height; element x/width/height and computed styles are unchanged. |
| Physical iPhone/Safari and Android | NOT TESTED | No physical-device result for this candidate. Earlier “available” or “working” replies for earlier features are not evidence for this change. |
| Production deployment, cache and post-release smoke | NOT TESTED | No files uploaded, hosting actions, DNS or Cloudflare changes made by this task. |
| Current hosting backup/base/prerequisites and release approval | BLOCKED | Must be verified before deployment. Valid local source snapshot is not a fresh hosting backup. |
| Current live SMTP receipt and inherited external suspension gates | BLOCKED | This visual task does not resolve or re-verify the prior FCG Cloud/client-site failures or actual mailbox delivery. Do not declare the entire website production-ready. |
| Mobile 2.5s lab LCP target | FAIL | Existing target was unmet before this change and remains unmet; measured comparison below. |

### Responsive matrix

| Width | Composition | Dark | Light | Overflow / collisions |
| --- | --- | --- | --- | --- |
| 320px | One column | PASS | PASS | PASS |
| 375px | One column | PASS | PASS | PASS |
| 390px | One column | PASS | PASS | PASS |
| 430px | One column | PASS | PASS | PASS |
| 768px | Two columns | PASS | PASS | PASS |
| 1024px | Two columns | PASS | PASS | PASS |
| 1280px | 6–3–3 / 3–3–6 | PASS | PASS | PASS |
| 1366px | 6–3–3 / 3–3–6 | PASS | PASS | PASS |
| 1440px | 6–3–3 / 3–3–6 | PASS | PASS | PASS |
| 1600px | 6–3–3 / 3–3–6 | PASS | PASS | PASS |
| 1920px | 6–3–3 / 3–3–6 | PASS | PASS | PASS |

## Performance comparison

Lighthouse 13.5.0 CLI against the same local PHP preview, with three cold serial runs per mode before and after, identical simulated settings and no competing browser tests. No run was discarded. Mobile uses simulated 150ms RTT / 1.6Mbps / 4× CPU; desktop uses the same desktop preset on both sides. These are **local lab measurements**, not production field Core Web Vitals, real device results or INP.

| Median (three runs) | Before mobile | After mobile | Before desktop | After desktop |
| --- | --- | --- | --- | --- |
| Performance score | 89 | 86 | 100 | 100 |
| LCP | 3.023s | 3.167s | 0.689s | 0.699s |
| TBT | 206.0ms | 224.0ms | 9.5ms | 14.5ms |
| CLS | 0.00000905 | 0.00000905 | 0.00000201 | 0.00000201 |
| Transfer bytes | 354,903 | 363,624 | 479,051 | 487,771 |
| Requests | 20 | 20 | 24 | 24 |

Raw scores: mobile [89, 89, 86] → [76, 86, 87]; desktop [100, 100, 100] → [100, 100, 100]. The first after-mobile run had 400ms TBT and a 76 score and is retained. The median mobile LCP increased about 143ms (4.7%), desktop about 10ms (1.5%). These results show a modest local regression; they do **not** establish unchanged production performance. The existing mobile 2.5s LCP objective needs further work before a performance-readiness claim.

The homepage grew by 8,707 uncompressed bytes (205,019 → 213,726); the complete compiled CSS grew by 3,772 bytes (105,776 → 109,548). Offline gzip estimates are 38,569 → 40,144 bytes, a 1,575-byte increase; this is not observed hosting compression. Requests and browser JavaScript are unchanged. The section remains static, with no video, animation library, font download or new raster image.

## Existing regression entrypoints

All tests below actually ran after the implementation. Isolated local SMTP acceptance/rejection/timeout fixtures validate application behaviour only; no live mailbox receipt is claimed.

| Entrypoint | Result | Elapsed |
| --- | --- | --- |
| `test-chatbot.mjs` | PASS | 33.3s |
| `test-booking.mjs` | PASS | 26.6s |
| `test-estimator-calculations.mjs` | PASS | 0.6s |
| `test-navigation.mjs` | PASS | 62.1s |
| `test-estimator-api.mjs` | PASS | 3.9s |
| `test-homepage.mjs` | PASS | 82.9s |
| `test-estimator-browser.mjs` | PASS | 46.5s |
| `test-support-api.mjs` | PASS | 6.6s |
| `test-support-browser.mjs` | PASS | 26.2s |
| `test-order-calculations.mjs` | PASS | 0.6s |
| `test-portfolio.mjs` | PASS | 61.9s |
| `test-order-api.mjs` | PASS | 4.3s |
| `test-performance.mjs` | PASS | 15.9s |
| `test-order-browser.mjs` | PASS | 15.6s |
| `test-order-reliability.mjs` | PASS | 17.3s |
| `test-order-integrations.mjs` | PASS | 15.7s |
| `test-order-storage.mjs` | PASS | 1.4s |
| `test-homepage-css.mjs` | PASS | 40.1s |
| `test-review-api.mjs` | PASS | 6.4s |
| `test-review-storage.mjs` | PASS | 1.6s |
| `test-reviews-integrations.mjs` | PASS | 0.2s |
| `test-footer.mjs` | PASS | 148.9s |
| `test-reviews-browser.mjs` | PASS | 22.7s |
| `test-client-experiences.mjs` | PASS | 67.5s |
| `smoke-public-pages.mjs` | PASS | 80.5s |
| `test-helper-access.mjs` | PASS | 0.4s |
| `test-audit-reliability.mjs` | PASS | 12.2s |
| `test-public-actions.mjs` | PASS | 64.6s |
| `test-header-refinement.mjs` | PASS | 80.3s |
| `test-managed-calculations.mjs` | PASS | 0.6s |
| `test-review-moderation.mjs` | PASS | 130.0s |
| `test-managed-api.mjs` | PASS | 4.5s |
| `test-signature-header.mjs` | PASS | 57.2s |
| `test-managed-browser.mjs` | PASS | 72.8s |
| `test-tech-header-2.mjs` | PASS | 53.4s |
| `test-header-polish.mjs` | PASS | 26.9s |
| `test-homepage2.mjs` | PASS | 88.6s |

Raw logs and JSON evidence: `C:/Users/admin/.codex/tmp/fcg-bento-services-20261022/` (`regression/`, `visual/`, `package/`, `performance-before/`, `performance-after/`, `performance-comparison.json`, `source-preservation.json`, `build-stability.json`). Test modules are the existing external installation; no dependency installation or project dependency change was needed.

## Release and rollback

**Not deployed. Review and explicit approval are required.** Read [the release/rollback procedure](docs/services-bento-release-2026-10-22.md). The full candidate includes the earlier Homepage 2.0 work because that is the maintained repository base. The minimal update is valid only against `fcg-premium-homepage-2-candidate-2026-10-22-v1.zip` (SHA-256 `db1b2e11b3a2e15142e251ea54b66aaf711e0e98cfa2c7405b2f7590952a69bc`), not the older unverified live homepage.

| Artifact | Files | Bytes | SHA-256 |
| --- | --- | --- | --- |
| [Full candidate](../hosting-upload-services-bento-2026-10-22/fcg-services-bento-candidate-2026-10-22-v1.zip) | 248 | 3,452,494 | `efd81311ebb886073e64ab9c4f0a584eba30eb0780bc1e6a606d8d440e58989f` |
| [Minimal update](../hosting-upload-services-bento-2026-10-22/fcg-services-bento-update-2026-10-22-v1.zip) | 5 | 126,760 | `195afbb6d2d0c0d25c4605cfbc00f2b238759d5486a19ccfbe618a4fa842928c` |

The five update files are the homepage, two matching compiled CSS bundles, the maintained homepage stylesheet and its complete hashed CSS. No deletions. Both archives pass CRC/SHA, safe-path, import-closure, pricing-source and private-value checks. Source/scripts/reports/screenshots/ZIPs/private state/portal applications are excluded from public runtime archives.

The pre-change development snapshot has 1,119 files / 92,162,820 bytes; SHA-256 `45a4060179389ebb6f5bcf115df43b2df935ac93ab9820fa1cf84ba1d5c49846`, CRC PASS. It supports targeted local source rollback. A fresh current hosting backup, exact host/base identification, private storage/PHP/helper/cleanup verification, applicable external/delivery gates, candidate review and explicit approval are still required for a production release. Restore only affected public files from that fresh host backup if production smoke tests fail; preserve later customer records and unrelated applications. No live deployment, restore rehearsal or actual-mailbox validation was performed by this task.
