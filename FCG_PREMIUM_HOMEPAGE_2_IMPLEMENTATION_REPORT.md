# FCG Premium Homepage 2 Implementation Report — 22 October 2026

**Local implementation and automated validation complete. Release HOLD. Not deployed by this task.**

## Result and design

The real homepage is redesigned in the maintained repository, using its existing static HTML/CSS/JavaScript/PHP architecture. The new eight-section progression is hero, company credibility, six services, four projects, process, three packages, verified client experiences and final contact/quotation. The previous Why Choose information is integrated into concise company positioning and process copy; detailed company information remains on the unchanged About page. All 32 original main-content destinations and all 50 original HTML IDs remain available.

The midnight-navy hero uses the brief's “Smarter technology. Stronger security. Better business.” alternative. A small, static inline SVG depicts Connect, Protect and Grow through interconnected infrastructure layers; it is an illustrative composition, not a monitoring dashboard or service-status claim. It adds no bitmap, video, animation library or paid API. Copy and existing services/quotation actions appear first on mobile. The primary CTA ends above 600px in every tested phone layout.

Typography retains Archivo and Manrope. The homepage moves from mixed serif emphasis to a coherent sans-serif hierarchy, responsive headings, readable descriptions and consistent buttons. Navy/blue colours, restrained borders, 6–10px radii, measured spacing, small hover transitions and visible keyboard focus keep the established corporate identity. Motion is disabled under reduced-motion preferences; content is never hidden pending animation. The original theme initialiser prevents a delayed theme switch.

Six responsive service cards preserve their original titles and destinations, with shorter homepage descriptions in `src/homepage-services.json`; dedicated-page descriptions remain unchanged. Branding & Digital Marketing gains a restrained existing-destination text link. The process preserves Understand, Plan and Deliver, with assessment, scope/quotation, implementation, testing and agreed handover/support. The page remains eight sections, with no appended full-service catalogue or duplicate form.

Two prominent project previews and two smaller secondary previews use the exact approved screenshots and descriptions from `src/projects.json`. The primary pair includes documented delivered highlights. All four case-study/live destinations remain intact; no financial outcomes or endorsements were invented. Read-only checks found suspended live sites for SK View Supplier and Xikalichani Brands, so the homepage annotates those destinations. Their completed case studies and genuine assets remain available. CM Alarm Security presented an anti-bot challenge; Muhluri Bee Holdings returned its actual website content. These observations do not verify third-party functionality.

Featured prices and selected inclusions derive from `chatbot/knowledge/packages.json`: Starter Website From R2,999 once-off, 4CH Starter CCTV From R4,999 once-off and Small Business IT Care From R1,499/month. The existing four highlighted inclusions per package are retained. All 58 catalogue products, pricing sources, billing logic and unverified-terms quotation policy are unchanged. No discounts, Most Popular labels, new terms or price estimates were invented.

The verified-review renderer remains authority-checked and capped at three approved projections. There are currently zero approved testimonials. The compact trust section uses the existing project/review actions and truthful empty state, with theme variables corrected so the notice is readable in light mode. No names, ratings or reviews were fabricated. Company facts use the existing company record and published credentials, not new counters or guarantees.

The closing section preserves phone, general email, WhatsApp, department contact and the exact existing form, adding the existing consultation destination as the secondary action. The quotation controller, review/submit steps, routing, validation and lazy loading are unchanged. No private customer records, SMTP settings, portal data, DNS or hosting accounts were modified.

## Source and build correction

- `scripts/homepage2.mjs`: homepage-only maintained rendering, compact copy, SVG and approved package projection.
- `assets/homepage2.css`: one organised homepage stylesheet, compiled into the existing complete inline bundle. Legacy homepage/portfolio override sheets are excluded from the homepage bundle; dedicated pages retain them.
- `scripts/build-homepage.mjs`: builds the new main while retaining shared navigation/footer, the real form and old fragment destinations. Only the two used brand fonts are preloaded on the homepage.
- `scripts/build-projects.mjs`: homepage-only editorial markup/availability annotations; all project index/detail output is byte-identical. `src/homepage2-project-availability.json` records the observed annotations and date.
- `scripts/build.mjs` and `package.json`: run the existing builders, then compare final page bytes with pre-build SEO state. The previous intermediate-regeneration behaviour assigned fresh dates to unchanged pages. Only the changed homepage now receives 22 October lastmod; all other metadata/dates remain exact.
- `scripts/test-homepage2.mjs`, `scripts/test-homepage2-package.mjs`, `scripts/package-homepage2.py`: layout/workflow and exact archive checks, plus allowlisted packaging. Existing Client Experiences assertions distinguish the homepage's theme surface/container from the unchanged About component; content, approval cap, escaping, keyboard and collision assertions remain.

Two complete builds are byte-identical across 1117 tracked files. All 49 other public HTML pages are byte-identical to the snapshot. Shared header/footer markup, original logo assets, their maintained sources/controllers, original quotation-form source and protected business runtime are unchanged. The dependency list is unchanged. Root canonical/title/description, structured data, Open Graph and robots configuration are preserved; the H1 remains unique. The sitemap retains all 48 indexable routes.

## Screenshots and concise presentation

Open `homepage2-review.html` in the release folder for before/after desktop dark/light, phone and tablet heroes; services, projects, packages, trust, final contact and the expanded quotation form; and all 18 complete after-layouts. Before images were captured from the actual source snapshot before editing. After images come from the extracted final candidate, not a design mockup. Fixed controls are hidden only in section-element screenshots to avoid stitching artifacts. Hero/full captures retain the interface.

| Dark-theme viewport | Visible main words before → after | Full page height before → after |
|---|---|---|
| 390px | 845 → 770 | 11,845 → 11,464px |
| 768px | 851 → 794 | 7,794 → 7,004px |
| 1440px | 854 → 794 | 6,521 → 6,384px |

These are rendered-layout observations with closed forms and decoded images. Readability and larger touch targets limit how far height can be reduced; detailed business content remains accessible on its original pages.

## Lighthouse and performance

Lighthouse 13.5.0 ran three mobile and three desktop cold-process loads **before** and **after**, serially against the same local PHP URL with identical settings and no competing browser tests. Values below are medians. There were no Lighthouse run warnings. Raw reports, mobile traces and settings are retained in private QA; the release includes the comparison and summaries.

| Mode | Score before → after | LCP seconds | TBT ms | CLS | Transfer bytes |
|---|---|---|---|---|---|
| Mobile | 90 → 89 | 3.084 → 3.007 | 117.5 → 183.0 | 0.000006 → 0.000009 | 369,456 → 355,001 |
| Desktop | 100 → 100 | 0.689 → 0.688 | 13.0 → 10.5 | 0.000001 → 0.000002 | 493,604 → 479,063 |

The desktop target is met locally. The mobile median is 89 versus 90 before; the score ranges are 76–91 before and 78–90 after. LCP is slightly lower but remains about 3.0 seconds: **the 2.5-second target is NOT MET locally**. TBT increases within these runs while remaining below 200ms at the median. These measurements show a small score change, not proof of production improvement or regression for real customers. The visual composition adds CSS/rendering work; removing the unused Playfair preload saves one request and reduces measured transfer by about 14.5KB. The complete CSS grows by about 8KB. No new runtime JavaScript dependency is introduced; quotation/chat payloads remain deferred until opened, and project previews stay lazy with explicit dimensions.

Field LCP/CLS/INP and production Lighthouse were not measured for this candidate. Lighthouse load tests do not measure field INP. See [Google's Web Vitals guidance](https://web.dev/articles/vitals) on lab versus field measurement. No Chrome DevTools MCP tools were available, so no DevTools MCP trace is claimed; the established Lighthouse CLI was used. Do not claim production performance gains from these local results.

## Verification status

| Check | Status | Evidence/result |
|---|---|---|
| Source snapshot and build stability | PASS | 1107 files; 92,079,839 bytes; CRC/SHA `2d0bd0b5e58ace988927f81aded829ed68899c0260499afeb629d987a5ed41f7`; two identical complete builds. Source backup excludes dependencies and is not a current host backup |
| Protected content and routes | PASS | 49 other pages, shared header/footer, 58 products, 32 original main destinations, 50 original IDs, original form and metadata preserved |
| Responsive/visual | PASS | 320/375/390/430/768/1024/1366/1440/1920px, both themes, no clipping/overflow/overlapping action groups, visible phone CTA; screenshots visually reviewed |
| Accessibility | PASS automated | Six axe scans, including the actual expanded quotation in both themes; visible focus, keyboard controls, readable light/dark trust state, reduced motion, semantic hierarchy and native no-JS form. Not a full WCAG certification |
| Existing regression entrypoints | PASS | All 36 listed in `regression-summary.json`: quotation/assistant, consultation, estimators, support, order model/API/browser/recovery/storage/integrations, review model/API/storage/moderation/browser, navigation, footer, experiences, homepage, portfolio, performance, complete CSS, public smoke, helper restrictions, reliability/actions, managed services and four additional premium-header suites |
| Exact ZIP and patch overlay | PASS | Full 247-file candidate and six-file update; safe paths, CRC/SHA, source identity, private-value scan, runtime imports, unchanged catalogue source hashes and byte-identical overlay. Extracted candidate passes another 18 layouts/six scans and form/assistant checks; overlay passes four width/theme quotation checks. No mail sent by package tests |
| Mobile lab LCP target | FAIL target | Median about 3.0 seconds; above 2.5-second goal. Mobile median Lighthouse 89; desktop 100. No production-performance claim |
| FCG Cloud and two external live sites | FAIL external | Suspension pages observed; destinations retained and two project links annotated. No provider/DNS changes |
| CM Alarm Security live content verification | BLOCKED | Anti-bot challenge; genuine retained portfolio image is not current live-service proof |
| Production release | BLOCKED | Explicit approval, exact host comparison, fresh verified hosting backup and applicable existing prerequisites required |
| Actual production mailbox delivery | NOT TESTED | Existing flows tested using local fixtures only. Historical receipts/SMTP acceptance are not new production-inbox evidence |
| Physical devices | NOT TESTED | iPhone availability confirmed; no completed model/iOS/test result supplied. A temporary isolated Wi-Fi preview was offered. Android hardware unavailable. |
| Screen readers, Safari/WebKit engine and field INP/CWV | NOT TESTED unless separately recorded | Edge/Chromium emulation and axe do not establish these results |

The public action inventory retains its individual external/OS/protected-destination BLOCKED/NOT TESTED results. A passing inventory script does not mean all external accounts were activated. The inherited review-storage initialisation finding remains outside this homepage change despite the passing local review tests. This task does not declare the entire website production-ready.

## Deployment and rollback

**Nothing was deployed.** The prepared full archive is `fcg-premium-homepage-2-candidate-2026-10-22-v1.zip` (3,423,050 bytes), SHA-256 `db1b2e11b3a2e15142e251ea54b66aaf711e0e98cfa2c7405b2f7590952a69bc`. The minimal update is `fcg-premium-homepage-2-update-2026-10-22-v1.zip` (123,279 bytes), SHA-256 `ae59488e7e56f08b8a1a5c0d8500b0d4e90b1c234b65f80bc2bd98fdd6f784e6`. It requires the exact managed-services v3 base named in its manifest. No deletions are required.

Read `docs/homepage2-release-2026-10-22.md` and the changed-file inventory. Obtain a fresh host backup and approval, stage outside public_html, verify checksums and host/base identity, merge only the six allowlisted public files and follow the established affected-URL cache procedure. Preserve private configuration, uploads, retained dependencies, portal applications and all customer records. Then repeat production smoke checks and any authorised submissions, confirming real mailbox receipt.

Rollback restores only affected public files from the fresh pre-release host backup, preserving newer customer state. Local source rollback uses `C:/Users/admin/.codex/tmp/fcg-homepage2-20261022/before.zip` plus the inventory; no production restore was rehearsed. Full QA evidence remains outside the document root at `C:/Users/admin/.codex/tmp/fcg-homepage2-20261022/`.
