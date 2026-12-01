# FCG signature premium tech header 2.0 - 19 October 2026

**Local implementation and verification complete. Release HOLD for hosting prerequisites and explicit approval. Not deployed.**

This is a refinement of the approved signature header, focused on its mega menus. The authentic white and original dark logo variants, unframed branding, main three-zone composition, 86px desktop / 76px compact height, 14.5px navigation, active indicators, quotation action and saved-theme system remain intact. No unrelated site section or business workflow was redesigned.

## Implemented in the maintained source

- `scripts/build-navigation.mjs` now renders named disclosure groups with a restrained heading/note row and a proper nested list. Every service, tool and company link is still taken from the unchanged `src/site-navigation.json`. No destination is guessed, renamed or removed.
- Services uses a 780px two-column layout for the eight existing destinations. Tools is a compact 448px single-column action list (previously 800px); About is a contained 396px list. Short descriptions remain readable on one desktop line. Viewport height limits and keyboard scrolling preserve access on short displays.
- `assets/navigation.css` adds tonal menu/item layers, delicate borders, 16px panel corners, consistent 36px icon containers and quiet 14px directional chevrons. Hover/focus surfaces and restrained shadows share the existing navy/blue palette. Mobile accordion links receive the same outlined-icon/directional language and retain touch-friendly sizing.
- `assets/site-navigation.js` centres Services within the shared header frame and anchors the narrower Tools/About panels to their triggers, clamped inside that frame. Existing hover bridge/delay, click/keyboard/touch handling, one-open-menu rule, Escape/outside dismissal and focus restoration are preserved. The preceding mobile header-quotation drawer-dismissal fix remains covered by tests.
- A legacy global `.nav-links a::after` rule was still drawing an underline below hovered menu cards. A header-scoped disclosure override removes that stray decoration; the separate 2px top-level active indicator remains intact. Reduced-motion users receive no arrow/menu motion.
- Shared template/controller/style cache references use `20261019-tech2-1` through the existing builder/optimizer. Rebuilds regenerate every shared public header. No duplicate navigation stylesheet, new runtime dependency, animation library, font request or image asset is introduced.

The logo files and generator remain byte-identical. The existing colour-only light variant retains the exact original alpha mask; no brand artwork was recreated, filtered or framed.

## Verification status

| Check | Status | Evidence |
|---|---|---|
| Pre-edit source backup | PASS | 981 files, CRC verified; 89,446,593 bytes; SHA-256 `3343848ee6e186afa3f07048ff1a7ecebdaabe45ba616c62ca200ff07f880ed5` |
| Existing navigation/disclosure tests | PASS | 12 layouts, 12 axe scans and six interaction/route groups; exact original URLs, keyboard, hover entry, touch, Escape/outside and no-JS fallback |
| Header geometry | PASS | 38 width/theme cases including all requested widths and breakpoint edges; unchanged logo/actions alignment, no overflow, active child-route states and stable scrolling |
| New menu-specific matrix | PASS | 18 requested width/theme cases, 30 desktop panels, named groups/lists, compact single-column Tools/About, all exact destinations and visible focus. At 420px screen height, keyboard End reaches every final menu link without clipping |
| Theme/zoom/accessibility | PASS | 30 menu layouts, 12 first-paint theme cases, 24 actual browser zoom cases at 125/150/200%; ten panel/drawer WCAG scans; still reduced-motion indicators |
| Business/source preservation | PASS | 49 public bodies unchanged outside header/controller version, 49 schema comparisons, 48 footers, 106 protected files and 219 other runtime/data assets (including both logos) unchanged |
| Static checks | PASS | Homepage, portfolio, 49-page SEO and estimator calculations |
| Existing full regression suite | PASS after recorded repeat | All 29 existing entrypoints complete; Client Experiences first timeout retained and unchanged completed-build rerun passes. No unresolved new application regression |
| Client Experiences repeat | PASS | Same unchanged test/renderer/styles; completed-build repeat passes 24 current layouts, 6 future fixture cases and 8 axe scans. Initial future-fixture reload timeout is recorded as FAIL, likely concurrent-build timing |
| Two complete final builds | PASS | 84 tracked files are byte-identical after consecutive complete builds; all 239 candidate files still match the final source and archive manifest |
| Matched visual captures | PASS | 48 before/after pairs across 11 widths and both themes; identical 900px viewport height. Final Services, Tools, About and mobile captures visually reviewed; no stray menu underlines |
| Immutable candidate and extracted-copy tests | PASS | 239 public files; CRC/safe paths/per-file source hashes/runtime imports/catalogue-source hashes/private-password scan pass. Extracted archive passes 38 header, 22 signature, 18 Tech Header2 and 12 navigation layouts with no email sent |
| Current host backup, prerequisites and exact deployment approval | BLOCKED | Fresh current hosting backup and explicit approval required; local source snapshot is not a current host backup |
| Physical iPhone/Android, VoiceOver/NVDA and field CWV | NOT TESTED | Browser automation, touch emulation and local structural performance tests are not physical-device/screen-reader or field measurement |
| New production mailbox receipt, current Cloud/hosting state | NOT TESTED | No live submissions, hosting, DNS, SMTP or Cloudflare changes in this header task |

The initial Client Experiences run passed its 24 current layouts and 8 axe scans, then timed out after 3 synthetic future cases while a full local rebuild was running. Its renderer, CSS and test are byte-identical. The unchanged test subsequently passed completely on the completed build. `experience-rerun-finding.json` separates the observed failure, likely timing explanation and repeat evidence; no public review data was changed and no test assertion was weakened.

The 49-page controls inventory retains its individual statuses: 970 BLOCKED, 624 NOT TESTED, 4214 PASS. Protected/external/OS destinations were not activated. The 98-layout public smoke test records 2 existing Apollo localhost HTTP 400 integration warnings, with no application errors.

The previously recorded review-storage directory-initialisation race remains an inherited unresolved finding despite a passing current local run. Existing production Cloud/hosting/delivery gates still apply. This report does not declare the entire website production-ready.

## Visual review, performance and release

Before/after screenshots compare the local signature-v2 baseline with this local candidate. They cover Services, Tools, About, closed/scrolled header, both themes, tablet/mobile accordions and all requested viewport widths. The menus are reviewed visually as well as through layout and accessibility assertions. Open `header-review.html` in the release folder for 48 matched pairs and compact menu comparison sheets; these review files remain outside the public ZIP.

No new image/font/stylesheet request or production dependency is added. Additional inline menu SVG/heading markup increases the uncompressed homepage HTML by 9,015 bytes; inline CSS increases by 2,239 bytes. These figures are documented in `payload-comparison.json`. Existing lazy quotation/assistant behaviour and local performance checks pass; field Core Web Vitals were not measured.

Candidate: `hosting-upload-tech-header-2-2026-10-19/fcg-tech-header-2-candidate-2026-10-19.zip` (239 files, 3,329,149 bytes). SHA-256: `be83ae307d0ad8cbb20e4d07955053d6220846b0d225cc1307902cd6eb8901a6`.

This full public archive is based on the verified signature-v2 candidate and includes its earlier feature scope. It is not a standalone patch against an unverified current host. Source, scripts, docs, screenshots, backups, private settings/state and protected apps/dependencies are excluded.

QA: `C:/Users/admin/.codex/tmp/fcg-tech-header2-20261019/`. New test: `npm run test:tech-header-2`. Existing header/signature/navigation/theme/zoom tests remain. `scripts/package-tech-header-2.py` refuses archive overwrite and checks runtime dependency closure, catalogue source hashes and private-password absence without printing credentials. The extracted-candidate harness asserts header testing sends no email.

Follow `docs/tech-header-2-release-2026-10-19.md`. Complete builds before running root-served browser tests, then review the exact screenshots/archive and applicable hosting gates before approval. Nothing has been deployed.
