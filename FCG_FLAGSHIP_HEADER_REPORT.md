# FCG flagship enterprise header ? 19 October 2026

**Status: implementation and local verification complete. Release HOLD; not deployed.**

The shared header has been refined across all 48 public pages that use it. The standalone thank-you receipt remains unchanged. This is a header release, not a declaration that all inherited production release gates are resolved.

## Implementation and source

- `assets/navigation.css`: 84px desktop / 76px compact header, centred maximum 1536px container, balanced grid, 14px Manrope navigation, subtle active indicators, aligned 44px controls, 11px quotation/control corners, restrained colour transitions and 180ms menu appearance. Reduced-motion users receive no menu animation. Fixed placement matches the existing page architecture; scrolling changes surface depth without shrinking or shifting content.
- The authentic 478?237 logo is unchanged, delivered at its original proportions (144px desktop / 120px compact). An approved light variant was not found; the user explicitly approved retaining the original on its light backing. No filters, recolouring or substitute brand artwork were introduced.
- Services and Tools panels now share the header container?s centre and boundaries. About remains compact around its trigger. Consistent line icons, 14px titles, 12px one-line desktop descriptions and defined hover/focus surfaces improve hierarchy.
- `assets/site-navigation.js`: container-relative panel placement, repositioning on resize, CSS-owned responsive offsets, and dynamic accessible theme-switch labels. Existing disclosure/accordion semantics, keyboard controls, touch, outside dismissal and focus restoration are preserved.
- `scripts/build-homepage.mjs`: removes navigation CSS embedded inside the homepage bundle. The optimizer previously deduplicated external links only; the hidden copy inside the bundle survived beside the final external navigation stylesheet. The final page now has one base navigation rule set. Homepage inline CSS falls from 130,285 to 120,129 bytes (10,156 bytes fewer, uncompressed), with the final navigation cascade retained.
- `scripts/build-navigation.mjs` and `scripts/performance-assets.mjs` stamp the changed navigation controller consistently as `20261019-flagship1`. HTML, matching content-hashed styles and controller must be released together. No production dependency, stylesheet request or animation library was added.

The eight top-level entries, every existing service/tool/company destination, quotation anchor, mobile portal/quotation actions and all no-JavaScript destinations remain intact. No reviews, endorsements or ratings were invented.

## Verification

| Check | Status | Evidence |
|---|---|---|
| Pre-edit source backup | PASS | `before.zip`: 903 files, CRC verified; SHA-256 `ac6603b77e7d472ef0acaa8f794d92596ea1e35650ff56d0301d63888a8f6350` |
| Header layouts | PASS | 38 width/theme combinations, including every requested 320/375/390/430/768/1024/1280/1366/1440/1600/1920px width and breakpoint/gutter edges; no collision/overflow; centred navigation and aligned controls |
| Mega menus and compact drawers | PASS | 30 desktop panel layouts; descriptions stay on one line; 12 mobile/tablet drawers; panels stay in container and viewport |
| Browser zoom | PASS | 24 actual Edge browser zoom cases at 125/150/200%, physical viewport widths 768/1280/1366/1920 in both themes; compact navigation usable at 200% |
| Theme at first paint | PASS | Stored preference opposite system preference, six page families in both themes; switching, reload persistence and accessible label verified |
| Header accessibility | PASS | Four closed-header scans plus ten panel/drawer scans with axe; flagship scans include applicable WCAG 2.2 AA tags; keyboard/focus/Touch/Escape/outside-click tested separately |
| Source/feature preservation | PASS | 49 page bodies unchanged outside header/controller version; 49 schema comparisons, 48 footer elements, 106 protected files and 218 other runtime/data assets unchanged |
| Build/static checks | PASS | Homepage, portfolio, 49-page SEO and estimator calculation checks |
| Existing regression suite | PASS | All 29 existing entry points: quotation/assistant, booking, estimators, support, orders, review policy/API/storage, navigation, footer, Client Experiences, homepage, portfolio, performance/CSS, 98 public smoke layouts, 30 helper checks, 11 reliability groups and public controls. Local fixtures only |
| Repeated full builds | PASS | Two complete builds byte-identical across 82 tracked public/source files; every candidate archive entry also matches the final rebuilt source |
| Immutable candidate ZIP | PASS | 238 public files; CRC, per-file source hashes, safe paths, runtime imports/catalogue-source hashes and private-password leak checks; extracted archive passes 38 header layouts, 12 navigation layouts and 16 accessibility scans without email |
| Current production backup/prerequisites and deployment approval | BLOCKED | A fresh host backup and exact release approval are required before publishing; the local snapshot does not satisfy the hosting backup gate |
| Actual new production mailbox receipt, Cloud/hosting state | NOT TESTED | No production submissions or hosting changes in this task; inherited release gates remain applicable |
| Physical iPhone/Android, VoiceOver/NVDA and field Core Web Vitals | NOT TESTED | Automated Edge desktop/touch emulation and local performance regression checks are not physical-device, screen-reader or field measurements |

No new regression failure remains in this run. The public-controls inventory retains individual statuses: 970 BLOCKED, 624 NOT TESTED, 4214 PASS across 5,808 controls; passing a suite does not mean every external/protected control was executed. The public smoke test recorded two existing Apollo localhost HTTP 400 integration warnings, with no application errors.

The review-storage race recorded in the preceding report remains an inherited unresolved finding (FAIL in the earlier audit; current local storage run PASS): concurrent initial directory creation can emit a PHP warning. This task does not modify that backend. A passing local rerun is not evidence that the race has been repaired or that production error-display settings have been verified.

## Screenshots and reproducibility

The review gallery contains 48 matched before/after screenshot pairs. Before/after captures come from the local repository baseline and candidate, not an asserted current live-host comparison. The desktop/menu overview sheets, both themes, and mobile/tablet captures were visually reviewed. They cover closed desktop headers at all requested widths, Services, Tools, About, scrolled sticky header, light/dark mode, tablet and mobile navigation. The screenshot set and local test evidence are stored outside the public ZIP. The visual review checks actual images as well as geometry and accessibility assertions.

New regression: `npm run test:flagship-header` (`scripts/test-flagship-header.mjs`), plus the updated `test:header` geometry test and existing `test:navigation`. The real-zoom test uses an isolated temporary QA extension and the [documented browser tabs zoom API](https://developer.chrome.com/docs/extensions/reference/api/tabs#method-setZoom); it is not installed in the user?s normal browser and is never packaged.

QA directory: `C:/Users/admin/.codex/tmp/fcg-flagship-header-20261019/`.

Candidate: `hosting-upload-flagship-header-2026-10-19/fcg-flagship-header-candidate-2026-10-19.zip` (3,295,740 bytes). SHA-256: `4f8a8dc1dc3834e81fbaa5c6b2bc45c2947ed9d63ff68965271725ff7a3e5994`. Compared with the preceding public candidate, 52 existing files change and 15 current hashed styles replace 15 previous hashes. Older hashes remain locally for reproducibility; no production file removal was performed.

Release remains on HOLD. Follow `docs/flagship-header-release-2026-10-19.md`, review the exact screenshots/archive and obtain approval before any production deployment.
