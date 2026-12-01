# FCG Client Experiences layout correction

**19 October 2026 - implemented and tested locally; NOT DEPLOYED.**

## Root cause

The broken section is the relocated About-page `#testimonials` block. Its original markup lived in `src/homepage-original-sections.json`; `scripts/build-homepage.mjs` copied it into `/about/`. It depended on `section-inner`, `section-title`, `section-desc` and portfolio `pf-actions` / `pf-button` classes. The old layout classes no longer have definitions in the delivered cascade, and the About page does not include the portfolio stylesheet that supplies those controls. This was a source/build dependency mismatch, not a reason to add arbitrary margins or alter the whole site.

The baseline reproduced the defect: at 1366px the inner content began at x=0 and occupied the entire viewport; the supposed first button was an inline link with **0px padding, no border and a transparent background**. The links visibly ran together. The homepage fallback did have portfolio styling but lacked a distinct Client Experiences presentation.

## Change

`scripts/client-experiences.mjs` now owns one shared component, used by the About builder and the homepage review-preview renderer. The original JSON section is an explicit component marker retaining historical fragment targets. Styles live in the existing shared `assets/site-polish.css`; the normal build includes them in the existing content-hashed/inline stylesheet pipeline. No new stylesheet, browser dependency or runtime module is introduced.

The section uses a centred 1120px container, navy background, existing corporate-blue palette, clear heading/copy hierarchy and restrained spacing. It shows **“Real Work. Proven Capabilities.”**, the requested project description, separate **Explore Our Projects** and **Share Your Experience** buttons, and the exact message **“Client testimonials will appear once verified and approved for publication.”** A small review-process link retains access to `/client-reviews/`.

The homepage uses a compact bordered version inside the existing projects section: eight top-level homepage sections remain. Its desktop height is approximately 264–270px at 1024–1920px; mobile content stacks with readable padding and full-width buttons. The navy component is intentionally navy in both site themes; other theme styling is unchanged. Controls have at least 48px height, 12px vertical padding, distinct hover states and visible 3px keyboard outlines. Long labels wrap without truncation.

No reference-request button is displayed: the former control only handed a generic quotation message to the quotation form, and no dedicated supported reference-request workflow was established. The quotation workflow remains unchanged and available elsewhere. Project, review and share-feedback URLs are preserved.

Zero testimonials are published. There are no invented names, ratings, endorsements, avatars, video reviews or empty testimonial cards. Both render callers use the existing authority-checked `loadPublicReviews` projection. Future homepage output is limited to three records sorted by approval date, without filtering out criticism; ratings appear only when actually supplied. The renderer does not publish or approve feedback. Existing verification, consent, exact-wording, moderation, withdrawal and retention gates are unchanged.

## Verification

| Check | Status | Evidence / limits |
|---|---|---|
| Current empty state | PASS | About and homepage at 320, 390, 768, 1024, 1366 and 1920px, dark/light: 24 layouts; no clipped text, overlap or horizontal overflow; centred bounded containers and styled buttons |
| Accessibility / controls | PASS | Eight axe scans with zero reported violations; visible focus and Tab sequence in both themes; hover, mobile button targets and enlarged unbroken-label stress |
| Action destinations | PASS | Project navigation opens the existing portfolio; sharing reaches the enabled private review form; project/review URLs return HTTP 200 |
| Future approved-review preview | PASS | Six additional browser-memory fixtures at 320/768/1366px in both themes; three-record cap, approval-date order, actual low-rating preservation, escaped text and responsive card layout pass; no public data written |
| Review policy / form regression | PASS | Existing seven browser groups, ten API groups, six storage groups, integration checks and 20 moderation groups; synthetic isolated fixtures only |
| Quotations / bookings / estimators / ordering / support | PASS | Existing calculation/API/browser/retry/storage/integration suites, all 13 quotation services, all five booking types, both estimators and support attachments; no production SMTP or customer messages |
| Navigation / footer | PASS | Existing 12 navigation layouts, 12 accessibility scans and six interaction groups; footer matrix covers all seven widths, both themes and 96 checks across 48 public footers |
| Homepage / portfolio / performance / public smoke | PASS | 65 homepage layouts/four full-main axe scans; 35 portfolio layouts/seven interaction groups/four axe scans; existing lazy-load/performance tests; eight byte-exact inline/external CSS comparisons and no-JS rendering; 98 public page checks with no application errors, failed local assets, loaded broken images or overflow |
| Server helper restrictions | PASS | 30 direct GET/HEAD/POST requests across ten helpers return 403 while API includes still work; actual hosting/Apache rules require separate production verification |
| Audit reliability / public actions | PASS with exclusions | All 11 reliability cases pass; 49 pages / 5,808 controls: 4,214 PASS, 970 BLOCKED, 624 NOT TESTED, zero errors. Protected/external/unexecuted actions retain their own status rather than being counted as tested |
| Mobile first-load regression guard | PASS | 390px dark/light: identical initial hero/navigation geometry and identical sets of 16 local first-load resources; initial CLS unchanged. Gzip-equivalent homepage HTML grows by 1,112 bytes (33,630 to 34,742 bytes) |
| Field Core Web Vitals / production LCP timing | NOT TESTED | Local resource/geometry/CLS checks and existing lazy-load regressions are not field performance measurements or a new Lighthouse score |
| Shared build / repeated output | PASS | Two consecutive complete builds are byte-identical across 80 public/source/runtime/active-style files; final `npm run check` passes for 49 pages, 47 canonical sitemap entries and preserved pricing/calculations |
| Extracted ZIP | PASS | Same 24 current layouts, six future-preview fixtures, eight axe scans, focus/hover/stress checks, project navigation and enabled review-form destination; no automatic email. Every archived file matches the final repository and manifest |
| Physical devices / screen readers | NOT TESTED | Edge/Chromium viewport and touch emulation only; no new hardware Safari/Android, VoiceOver or NVDA claim |
| Live mailbox receipt / hosting prerequisites | NOT TESTED | No production form submission, mailbox-receipt claim or new DirectAdmin/Apache/Cloudflare verification in this task |
| Production release | BLOCKED | Fresh current-host backup, baseline comparison, approval of the exact archive and applicable earlier release gates remain required |
| Deployment / post-release smoke | NOT TESTED | No upload, extraction, cache purge, hosting, SMTP, DNS or production setting change |

## Preservation and evidence

All 49 public page bodies match the pre-edit snapshot apart from the intended About testimonials component and homepage review-preview boundary. All 48 shared headers, 48 footer blocks, 49 structured-data blocks, 106 protected portal/auth/dependency files and 206 other existing runtime/asset/data files remain unchanged. Every other original JSON section value, project data, navigation source/runtime, SEO settings, price sources and workflow helpers are preserved. All existing shared CSS is identical outside the new component block. Generated style references and SEO build hashes change through the normal build.

Evidence: `C:/Users/admin/.codex/tmp/fcg-experiences-20261019/`.

- `before/` / `after/`: screenshots for both locations at all six widths in both themes, plus computed-style/layout reports.
- `preservation.json`: public-body, markup, structured-data, protected-file and runtime comparisons.
- `regression/`: existing workflow/browser/accessibility reports; `regression/mobile-budget/report.json` records first-load resource/geometry/CLS and size comparisons.
- `regression/raw-fixture-reports/`: 38 task-specific synthetic quotation/estimator/support reports and screenshots copied from temporary test fixtures; configuration and private fixture state are excluded.
- `rebuild-check.json`, `package-integrity.json`, `package-experiences/report.json`: repeated-build hashes and extracted-release integrity/browser evidence. `regression-summary.json` records 28 passing existing regression entrypoints after the documented full-page QA correction.
- `scripts/test-client-experiences.mjs`, `npm run test:experiences`: repeatable layout, focus, link, empty-state and future-preview checks. Future-review fixtures are synthetic, browser-memory-only and never written to public data.
- `docs/client-experiences-release-2026-10-19.md`: established release/backup/rollback prerequisites and procedure.

About desktop: [before](C:/Users/admin/.codex/tmp/fcg-experiences-20261019/before/about-1366-dark.png) / [after](C:/Users/admin/.codex/tmp/fcg-experiences-20261019/after/about-1366-dark.png).
About mobile: [before](C:/Users/admin/.codex/tmp/fcg-experiences-20261019/before/about-390-light.png) / [after](C:/Users/admin/.codex/tmp/fcg-experiences-20261019/after/about-390-light.png).
Homepage: [desktop](C:/Users/admin/.codex/tmp/fcg-experiences-20261019/after/home-1366-dark.png) / [mobile](C:/Users/admin/.codex/tmp/fcg-experiences-20261019/after/home-390-light.png).

Screenshots capture the actual local components. Screenshot-only rules hide unrelated fixed header/assistant overlays to avoid element-capture artefacts; the website files are not changed by capture. The test explicitly scrolls the existing deferred projects section into view before measuring its child component, preserving the site's actual lazy-rendering behaviour.

The existing full-page homepage test initially reported light-theme contrast against the following Process section, rather than the component's navy background, while the offscreen projects section was deferred. The diagnostic is recorded in `contrast-diagnostic.json`; rendering the sections produces zero violations (`contrast-rendered-diagnostic.json`). Full-page screenshot/axe QA now explicitly renders offscreen sections, consistent with the existing performance snapshot helper. Contrast rules are not excluded. Component scans use the actual scrolled-into-view layout, and the separate performance suite continues testing real lazy rendering without this QA-only override.

## Backup and release decision

The immutable local pre-edit snapshot, `C:/Users/admin/.codex/tmp/fcg-experiences-20261019/before.zip`, contains **841 files / 86,563,281 bytes**. CRC and SHA-256 verification pass. SHA-256: `d9fabc6865e490679c2543206aa21cd62bc31755d39f2a8e1be8bb815dd3a127`.

This is a valid local source/public rollback snapshot, not a fresh current hosting backup. No production restoration was rehearsed. Earlier immutable reports, candidates and backups are preserved.

**Release decision: HOLD.** The full candidate includes prior navigation/reviews/footer work and must be compared with the actual live document root. Follow the existing approval, backup, testing and rollback procedure before deployment. Critical inherited external/hosting/delivery gates retain their own evidence and status; this section redesign does not resolve or supersede them. This report does not declare the whole site production-ready.

Prepared archive: `../hosting-upload-experiences-2026-10-19/fcg-experiences-candidate-2026-10-19.zip` - **238 public files / 3,288,849 bytes**. SHA-256: `5668c781d72f294301d94f6a6769b2f2de74fbe93806feac94669e6d5f031fef`. CRC, per-file manifest hashes, safe paths, active style references, runtime import closure, catalogue source hashes and private-password leak checks pass. Sources, staff/test tools, docs, backups, ZIPs, protected apps, dependencies and private settings/state/uploads are excluded. Existing dependencies remain on the host. The per-file `experiences-manifest.json` and checksum accompany the immutable ZIP.
