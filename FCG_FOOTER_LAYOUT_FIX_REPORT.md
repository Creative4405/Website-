# FCG footer layout correction

**19 October 2026 - implemented locally; production unchanged.**

## Finding and correction

The overlap was reproduced at 1366px and 1920px in both themes. Quick Links occupied a 149px outer grid column, but its nested implicit grid expanded to 199px. Intrinsic sizing from `width:max-content` links let the reviews label extend roughly 50px outside its assigned column and intersect Digital Marketing. Oversized minimum outer tracks, contact `white-space:nowrap` and a non-wrapping brand line also made the layout fragile.

The authoritative footer rules in `assets/site-polish.css` now use explicit zero-minimum fractional outer **and nested** grid tracks, shrinkable children, defined row/column gaps and full-column wrapping links. Contact addresses and long unbroken text can wrap without clipping, ellipses or hidden overflow. Wide screens retain five balanced sections; at 1180px and below, the brand spans a two-column layout; at 640px and below, sections stack. Headings align, line height is 1.65, mobile text links/social controls have 44px targets, and hover/focus uses an underline without moving links into neighbouring columns. Existing visible focus outlines and theme/background colours remain.

This is a source CSS fix. The shared `src/site-footer.html` markup needs no structural alteration and is preserved. The normal builders regenerate the homepage, portfolio, reviews, navigation and shared content-hashed CSS. All 48 public pages with this footer receive the corrected layout. The standalone thank-you receipt retains its existing design.

All ten canonical Quick Links and six Services labels/destinations remain. Older static pages already have some different footer entries, such as Packages and a homepage Services anchor; their exact existing labels and URLs are retained rather than silently normalised in a layout-only task.

## Verification

| Check | Status | Evidence and limits |
|---|---|---|
| Before defect | PASS (reproduced) | Four failing baseline cases: 1366/1920px, dark/light; one escaping text rectangle and one cross-column text collision in each |
| Requested widths | PASS | 320, 375, 390, 768, 1024, 1366 and 1920px, both themes; zero text escape, collision or horizontal overflow |
| Every shared footer | PASS | 48 pages at 320/1366px: 96 checks; exact per-page pre-edit link contracts retained |
| Wrapping and clipping | PASS | Actual text-node rectangles stay inside assigned columns; enlarged 26px unbroken-label stress at 320/1366px; no truncation |
| Keyboard, touch and accessibility | PASS | Visible focus and logical Tab sequence; mobile link hit-testing and 44px targets; two footer axe scans with zero reported violations |
| Internal footer destinations | PASS | Existing public routes return HTTP 200 and fragments exist; protected login, OS mail/telephone handlers and social account activity are not activated |
| Main navigation | PASS | Existing 12-layout/12-accessibility/6-interaction-group suite |
| Homepage / portfolio | PASS | Existing 65 homepage and 35 portfolio layout checks, interactions and accessibility scans |
| Enquiry workflows | PASS | Existing quotation/chatbot, all five booking types, website/CCTV estimator, remote-support upload, ordering and reviews API/browser/calculation/storage/reliability/moderation suites; isolated local fixtures only |
| CSS / lazy loading | PASS | Eight inline/external stylesheet comparisons, both themes, no-JS rendering, deferred assistant/forms and existing performance regression checks; no new field Core Web Vitals score claimed |
| Audit reliability | PASS | Existing 11 cases, including provider failure and retryable quotation transfer |
| Public actions | PASS with exclusions | 49 pages / 5,808 controls: 4,214 PASS, 970 BLOCKED, 624 NOT TESTED; zero errors. Protected/external/unexecuted actions are not counted as tested |
| Public smoke / helper restrictions | PASS | 98 public route/width checks with zero application errors, failed local assets, loaded broken images or overflow; two existing external Apollo localhost warnings recorded. All 30 direct requests across ten server helpers return 403 while API includes work |
| Repeated builds / static checks | PASS | Two consecutive complete builds are byte-identical across 76 public/source/runtime/active-style files; `npm run check` passes for 49 pages and 47 canonical sitemap entries |
| Extracted release | PASS | The immutable ZIP passes the same 14 layouts, 96 per-page checks, two axe scans, long-label stress, keyboard focus, mobile hit tests and all preserved internal footer route/anchor checks; zero automatic email |
| FCG Cloud destination | FAIL (existing external failure) | Read-only GET returns HTTP 200 containing a suspension notice; the correct existing URL is preserved: [FCG Cloud](https://fcgcloud.co.za/) |
| Physical iPhone/Android / screen readers | NOT TESTED | Chromium/Edge viewport and touch emulation only; earlier user checks are not treated as new footer hardware evidence |
| New production mailbox receipt | NOT TESTED | No real email sent or receipt claimed during this footer task |
| Production release prerequisites | BLOCKED | Fresh current host backup, live-baseline comparison and applicable earlier release gates have not been verified in this task |
| Production deployment / post-release smoke | NOT TESTED | No upload, extraction, cache purge, DNS, hosting or production setting change performed |

## Preservation and evidence

All 49 public page bodies, all 48 footer markup blocks and all 49 structured-data blocks match the pre-edit snapshot after line-ending normalisation. All 106 protected portal/auth/dependency files and 206 existing runtime/assets/data files outside the intentionally regenerated styles remain byte-identical. Footer source, navigation source/runtime, service copy, project data, prices, forms, workflow helpers and SEO configuration are preserved. `src/seo-state.json` contains regenerated build hashes, not an SEO configuration change.

Evidence root: `C:/Users/admin/.codex/tmp/fcg-footer-20261019/`.

- `before/report.json`, `after/report.json`: baseline and corrected layout assertions.
- `before/clean/`, `after/clean/`: 28 before/after footer screenshots across seven widths and both themes. The before homepage is read from the verified snapshot. Screenshot-only visibility rules hide unrelated fixed header/assistant overlays to prevent element-stitching artefacts; website styles are not altered by capture.
- `footer-css.diff`, `footer-links-before.json`, `final-preservation.json`: underlying source fix and preservation evidence.
- `regression/`: existing browser/API/accessibility reports. `external-links.json`: Cloud suspension evidence.
- `rebuild-check.json`: two complete build hashes. Builds use the existing external PostCSS installation via `POSTCSS_MODULE`; an invocation without that environment setting was corrected before the two successful full builds.
- `package-footer/report.json`, `package-integrity.json`: extracted-release browser checks, CRC/SHA-256 and final repository/archive correspondence. `regression-summary.json` lists the 27 passing existing regression entrypoints.
- `scripts/test-footer.mjs` and `npm run test:footer`: repeatable footer regression test. `docs/footer-release-2026-10-19.md`: release and rollback procedure.

Desktop: [before](C:/Users/admin/.codex/tmp/fcg-footer-20261019/before/clean/footer-1366-dark.png) / [after](C:/Users/admin/.codex/tmp/fcg-footer-20261019/after/clean/footer-1366-dark.png).
Mobile: [before](C:/Users/admin/.codex/tmp/fcg-footer-20261019/before/clean/footer-390-light.png) / [after](C:/Users/admin/.codex/tmp/fcg-footer-20261019/after/clean/footer-390-light.png).

## Backup and release decision

The immutable pre-footer local snapshot, `C:/Users/admin/.codex/tmp/fcg-footer-20261019/before.zip`, contains **818 files / 86,147,211 bytes**. CRC and SHA-256 verification pass. SHA-256: `a592a0f9b5659944e468b3fe582060c6db157a508c82e4ef220529676a8f9cf0`.

This is a valid **local source/public rollback snapshot**, not a fresh current production backup. No hosting restoration was rehearsed. Preserve earlier immutable candidates/backups; do not restore a before-ordering backup wholesale over subsequent live features.

**Release decision: HOLD.** The footer layout is corrected locally. The full public candidate includes previously prepared navigation/reviews work and must be compared with the actual current host before release. Follow the existing release/rollback procedure, verify a fresh production backup, obtain approval of the exact archive and resolve applicable existing external/hosting/delivery gates. This report does not declare the whole website production-ready.

The prepared immutable archive is `../hosting-upload-footer-2026-10-19/fcg-footer-candidate-2026-10-19.zip`: **238 public files / 3,271,611 bytes**; SHA-256 `452300bb7d8123dd7adcd11e3f91d3eb30d443ede757df93f06bbed6cc7185a9`. CRC, safe paths, current active CSS references, runtime import closure, catalogue source hashes, per-file manifest hashes and private-password leak checks pass. Protected apps, dependencies, private settings/state/uploads, source, docs, staff/test tools, backups and archives are excluded. Per-file hashes are in `footer-manifest.json` beside the ZIP. Existing dependencies are retained on the host, not bundled or removed.
