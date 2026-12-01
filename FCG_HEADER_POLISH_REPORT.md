# FCG final professional header polish - 20 October 2026

**Local implementation and verification complete. Production release HOLD. Nothing deployed.**

This is a targeted polish of Tech Header 2, not a redesign. The authentic logo files and generator, 86px desktop / 76px compact height, 152px desktop logo, centred max-1480px three-zone container, single-row desktop navigation, 14.5px Manrope links, existing spacing and eight top-level destinations remain intact. CTA/theme controls remain equally sized at 46px desktop / 44px compact. The existing 2px active underline, parent-route indicators and original quotation destination are retained.

## Improvements and source

- `assets/navigation.css` gives split dropdown headings a unified quiet hover/open/focus surface. Menu links, icons, theme toggle and quotation CTA now share consistent keyboard/pointer feedback without moving controls. Mobile keyboard surfaces and borders override the legacy important link backgrounds correctly. Focus outlines remain visible.
- Shared chevrons in `scripts/build-navigation.mjs` now use rounded stroke caps/joins at their existing size. Services retains its 780px two-column menu; Tools and About retain their compact 448px/396px lists and all original descriptions and URLs.
- The shared stylesheet explicitly owns fixed header/drawer placement and contains overscroll inside short desktop menus. Legacy `site-polish.css` important translucent surfaces, including its more specific light-mode drawer selector, were overriding the intended solid backgrounds. Header-scoped rules now enforce the existing theme colours and scrolled surface; underlying page text no longer bleeds through the drawer. Redundant backdrop blur is removed from these opaque surfaces. Header height and positioning remain stable on scroll.
- Builder/optimizer references use `20261020-polish1`; all 48 shared public headers are rebuilt. The navigation controller logic, logo artwork, footer, public page content, services, pricing, projects, review policy, forms, business PHP and SMTP configuration remain unchanged. No new runtime dependency, font, image request, decoration or navigation item was added.

## Verification

| Check | Status | Evidence |
|---|---|---|
| Local source rollback snapshot | PASS | 1019 files; 90,292,086 bytes; CRC and SHA-256 verified. Hash `879229af4a49d81b12bafa9763b122bebc2fd13a2234b953927c42c314e885f8`. Vendor dependencies excluded; not a current host backup |
| Alignment and responsive geometry | PASS | Extracted final archive: 38 width/theme cases, breakpoint edges, centred logo/nav/actions, equal controls, no overlap/overflow and unchanged quotation anchor |
| Authentic branding | PASS | Extracted archive: 22 signature cases; zero alpha changes across all 113,286 pixels, one correct theme variant, no framing/recolouring in this task |
| New polish checks | PASS | 12 pointer/keyboard state comparisons in both themes; 12 sticky cases across six page families and desktop/mobile widths; explicit solid light/dark drawer assertions, visible focus and no control movement |
| Menu and interaction coverage | PASS | Final archive: 18 Tech Header 2 layouts / 30 desktop panels, 12 navigation layouts / 12 axe scans / 6 interaction groups. Hover bridge, click, arrows/Home/End, Escape, outside dismissal, touch, responsive focus and no-JS fallback preserved |
| Themes, zoom and accessibility | PASS | Final source: 12 first-paint theme cases, 24 actual browser zoom cases at 125/150/200%, 10 WCAG panel/drawer scans, reduced motion and one navigation CSS copy. Final archive adds 4 header and 6 signature axe scans |
| Existing regression entrypoints | PASS after documented repeat | 29 unique entrypoints completed during this task. Completed business checks were retained across the final header-background specificity correction; their source/body is byte-identical. Remaining checks and all five extracted-archive header suites completed on final source |
| Ordering integration repeat | PASS | Initial immediate quotation-prefill value assertion failed. Unchanged isolated repeat passes all six integrations with zero automatic messages. Initial failure retained; cause not established |
| Preservation | PASS | 49 page bodies outside shared header/controller stamp, 49 schema comparisons, 48 footers, 106 protected files and 219 other runtime/data assets unchanged |
| Build/static checks | PASS | Two consecutive complete builds byte-identical across 84 tracked files; homepage, portfolio, 49-page SEO and estimator calculations pass |
| Public smoke | PASS | 98 page/width cases; no application errors, failed local responses or overflow. 2 existing Apollo localhost integration warnings retained |
| Final public archive | PASS | 239 files; CRC, safe paths, manifest/source identity, runtime imports, catalogue source hashes and private-password scan pass. All five extracted header suites pass; zero email sent |
| Before/after visuals | PASS | 56 matched pairs: 48 header/menu/scroll comparisons across 11 widths and both themes, plus 8 explicit keyboard-focus comparisons. Final desktop menus/actions and both mobile themes reviewed visually |
| Current host backup/prerequisites and release approval | BLOCKED | Fresh current hosting backup, applicable existing gates and explicit approval of this exact v3 archive are required |
| Physical devices, VoiceOver/NVDA and field CWV | NOT TESTED | Browser/touch emulation and local performance checks do not replace these checks for this candidate |
| Production mailbox receipt/current Cloud state | NOT TESTED | No live submissions, deployment, hosting, DNS, SMTP or Cloudflare change in this task |

The separate 5,808-control inventory retains its individual outcomes: 4,214 PASS, 970 BLOCKED and 624 NOT TESTED. Protected, external and operating-system destinations were not activated. Passing the inventory script does not mean those destinations were independently verified.

The initial ordering integration failure read an empty service selector immediately after the lazy quotation form became visible. The application and test source remain unchanged, and the isolated repeat passed. Asynchronous prefilling under concurrent load is a possible explanation, not a proven cause. See `ordering-repeat-finding.json`, the original failure log and repeat evidence. No assertion was weakened.

Visual review rejected earlier private prototypes after removing blur exposed legacy transparency; the final rules explicitly defeat the light-mode override as well. Only final v3 is in the release folder. Prototype archives remain in private QA and were never deployed.

Existing review-storage initialization-race findings remain unresolved despite this task's passing local storage run. Historical live Cloud/hosting/delivery gates remain applicable. This report does not declare the entire website production-ready.

## Review and release

Open `header-review.html` in the release folder for all 56 comparisons. Baselines are from the verified local source snapshot, not an asserted current production state. Both captures use a 900px viewport; closed-header images are cropped to the header element. Explicit focus captures use keyboard modality, including Tab before focusing mobile links.

Uncompressed homepage HTML changes by +1,927 bytes and inline CSS by +1,645 bytes. No extra stylesheet/font/image request or runtime dependency is introduced. Local structural performance checks pass; no field Core Web Vitals improvement is claimed.

Candidate: `fcg-header-polish-candidate-2026-10-20-v3.zip` - 239 public files, 3,333,073 bytes. SHA-256: `ff0a39c44c2f12ef5256c038cd78665e03d8172214a8ccc60c02ee85cf71946a`. It is a full public candidate based on the verified Tech Header 2 release and inherits earlier feature scope. Protected applications, retained dependencies, private state/settings, source, scripts, reports, screenshots and backups are excluded.

Follow `docs/header-polish-release-2026-10-20.md` and the changed-file inventory. QA evidence: `C:/Users/admin/.codex/tmp/fcg-header-polish-20261020/`; selected reports are copied into the release's `qa-summary/`. New check: `npm run test:header-polish`. Immutable packaging and extracted testing are in `scripts/package-header-polish.py` and `scripts/test-header-polish-package.mjs`.
