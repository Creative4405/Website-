# FCG premium header refinement

**19 October 2026 - implemented locally; NOT DEPLOYED. Release remains HOLD pending review/approval and established prerequisites.**

## Result and source

The existing single-row desktop navigation is retained exactly:

**Home | Services | Solutions & Tools | Projects | Pricing | About | Contact | Client Portal**

The authentic `assets/fcg-logo-trimmed.webp` remains byte-identical, with its natural **478:237** proportions and no recolouring, filtering, stretching or replacement artwork. A restrained light backing makes its original dark lettering legible on navy. Desktop image width increases from 124px to 140px (about 13%); phones retain a 112px image with the same contrast treatment. No unapproved light-colour logo variant was invented.

One `.fcg-header-inner` container in the shared navigation renderer constrains the row to 1440px. Equal flexible side tracks centre the menu independently of the different logo/action widths. At 1366px, the menu now centres at x=683 rather than approximately x=656. Logo, navigation and action centres align within one pixel. Desktop height is 88px; below the existing 1280px breakpoint it is 76px, with the existing hamburger/accordion structure. All eight desktop entries remain on one row without clipping or truncation.

Navigation type is now 13px with consistent weight, clear navy/white-theme contrast and a blue current-page underline. Parent groups indicate the active service/tool/company destination. Refined chevrons retain 44px disclosure targets. Menus use the same corporate palette, restrained borders, 10px panel corners and a subtle shadow; an invisible hover bridge keeps entry from the trigger to the panel reliable. Keyboard, touch, native link semantics, direct landing links, active-page ARIA, Escape/focus restoration, responsive resets and no-JavaScript destinations remain controlled by the unchanged navigation script.

The theme button and quotation action are both 44px high; the 18px theme icon is centred. Quotation uses a flat corporate blue, balanced padding, a modest colour change on hover, no movement and a visible focus outline. The phones' existing drawer quotation action remains available when the top-row action is hidden.

Inspection found legacy **global important rules** overriding header link colours and imposing a large gradient/glow on `.btn-fill`. Header-scoped priorities now resolve those collisions. The global theme/button rules are preserved for forms and other buttons. The dark navy identity and existing light-theme header are retained; no oversized gradient, section, navigation destination or animation is added.

Authoritative changes: `assets/navigation.css` and `scripts/build-navigation.mjs`; `src/site-header.html` is generated from that renderer and applied to 48 public pages. The original navigation JSON, authentic logo and `assets/site-navigation.js` are unchanged. Full builds use the existing shared stylesheet pipeline and content hashes; no new browser dependency or runtime module is introduced.

## Validation

| Check | Status | Evidence / limits |
|---|---|---|
| Header layout / controls | PASS | 34 width/theme checks: 320, 390, 540, 541, 580, 581, 768, 1024, 1279, 1280, 1290, 1360, 1366, 1440, 1600, 1920 and 2560px in both themes; no overlap/overflow, centred max-width container and menu, vertical alignment, correct logo ratio and equal-height controls |
| Header accessibility / states | PASS | Four closed-header axe scans, visible focus, true theme switching, parent/current-page indicators, quotation handover, unchanged hover geometry, stable scrolled height and no inherited CTA gradient/glow |
| Dropdown/drawer regression | PASS | Existing 12 layouts, 12 axe scans and six keyboard/touch/route groups: all three groups, exact links, direct landing pages, short-screen scroll, Escape/focus, responsive reset and no-JS fallback |
| Footer / Client Experiences | PASS | Footer's 14 layouts, 96 per-page checks and two axe scans; Client Experiences' 24 current layouts, six future-preview fixtures and eight axe scans; no published fictional feedback |
| Enquiry / service workflows | PASS | Quotation/chatbot including all 13 services, all five booking types, both estimators, support uploads, ordering calculations/API/browser/storage/retry/integration suites and review API/browser/integration/moderation tests; synthetic local fixtures only |
| Review storage initial run | FAIL (existing intermittent warning) | Twelve concurrent CLI workers emitted `mkdir(): File exists` at the unchanged review helper's directory initialization; JSON stdout parsing failed. All workers exited 0 and all 12 updates were retained |
| Review storage rerun | PASS with unresolved warning noted | All six storage groups pass on retry; backend and test assertions remain unchanged. This is not a claim that the initialization warning was fixed or that production error-display behaviour was verified |
| Homepage / portfolio / CSS / public smoke | PASS | 65 homepage layouts/four full-main axe scans; 35 portfolio layouts/seven interaction groups/four axe scans; existing lazy-load/performance regression; eight byte-exact inline/external stylesheet comparisons and no-JS rendering; 98 public route/width checks with no application errors, failed local assets, loaded broken images or overflow. Two existing external Apollo localhost warnings recorded |
| Helper restrictions | PASS | All 30 direct GET/HEAD/POST requests across ten server helpers return 403 while API includes work; actual hosting/Apache verification remains separate |
| Audit reliability / public controls | PASS with exclusions | All 11 reliability cases pass; 49 pages / 5,808 controls: 4,214 PASS, 970 BLOCKED, 624 NOT TESTED, zero errors. Protected/external/unexecuted actions are not counted as tested |
| Repeated builds / static checks | PASS | Two complete consecutive builds are byte-identical across 81 public/source/runtime/active-style files; final static/SEO/calculation checks pass for 49 pages and 47 canonical sitemap entries |
| Extracted ZIP | PASS | Both suites pass against the immutable archive: 34 header checks, 12 disclosure layouts, 16 combined axe scans, keyboard/touch/focus/theme/active-route/quotation checks and exact destinations; no automatic email |
| Physical devices / screen readers | NOT TESTED | Chromium/Edge viewport/touch emulation only; no new hardware Safari/Android, VoiceOver or NVDA claim |
| Production mailbox / hosting / field performance | NOT TESTED | No production submission/mailbox receipt, current DirectAdmin/Apache/PHP/Cloudflare verification, Lighthouse score or field Core Web Vitals claim in this header task |
| Production release prerequisites | BLOCKED | Fresh current host backup, actual live-baseline comparison, assessment of recorded warning, applicable earlier release gates and approval of exact archive remain required |
| Deployment / post-release smoke | NOT TESTED | No upload, extraction, cache purge, hosting, SMTP, DNS or production settings changed |

## Preservation and evidence

All **49 public page bodies** match the baseline after excluding only the shared header boundary. All **48 footer blocks**, **49 structured-data blocks**, **106 protected portal/auth/dependency files** and **206 other existing runtime/asset/data files** remain unchanged. Removing the one new container from the generated header reproduces the previous header exactly: all links, labels, roles, attributes, controls and fallback destinations are preserved. Pricing, forms, service/project data, SEO configuration, footer and Client Experiences source, recipients, private storage and navigation controller remain unchanged.

The unchanged logo SHA-256 is `93cefd026e2644334d7d044029560138d92dc8019ca4137da4f4ce230251a6a2`.

QA root: `C:/Users/admin/.codex/tmp/fcg-header-20261019/`.

- `before/`, `after/`: header screenshots at nine widths in both themes, plus dark/light desktop/mobile Services panels; computed geometry and assertion reports.
- `preservation.json`, source `.diff` files: source scope, original logo bytes, complete link/control preservation and protected/runtime comparisons.
- `cascade-before-fix.json`: inherited global gradient/shadow/colour rules found during inspection.
- `regression/`: existing workflow, layout, accessibility and control reports. `regression/reviews/storage-warning.json` records the initial warning, unchanged PHP hash, retained counters and passing rerun.
- `rebuild-check.json`, `package-integrity.json`, `package-header/`: repeated-build hashes and extracted-archive checks. `regression-summary.json` lists 29 existing entrypoints, including the initial storage failure and passing retry without claiming that warning is resolved.
- `scripts/test-header-refinement.mjs` / `npm run test:header`: repeatable geometry, branding, palette, controls, focus, theme, active-route and quotation checks.
- `docs/premium-header-release-2026-10-19.md`: approval, testing, production backup, release and rollback procedure.

Desktop: [before](C:/Users/admin/.codex/tmp/fcg-header-20261019/before/header-1366-dark.png) / [after](C:/Users/admin/.codex/tmp/fcg-header-20261019/after/header-1366-dark.png).
Light theme: [before](C:/Users/admin/.codex/tmp/fcg-header-20261019/before/header-1366-light.png) / [after](C:/Users/admin/.codex/tmp/fcg-header-20261019/after/header-1366-light.png).
Mobile: [before](C:/Users/admin/.codex/tmp/fcg-header-20261019/before/header-390-dark.png) / [after](C:/Users/admin/.codex/tmp/fcg-header-20261019/after/header-390-dark.png).
Services: [before](C:/Users/admin/.codex/tmp/fcg-header-20261019/before/services-1366-dark.png) / [after](C:/Users/admin/.codex/tmp/fcg-header-20261019/after/services-1366-dark.png).

## Backup and release decision

The immutable local pre-edit snapshot, `C:/Users/admin/.codex/tmp/fcg-header-20261019/before.zip`, contains **865 files / 86,997,817 bytes**, with CRC/SHA-256 verification passing. SHA-256: `741e5f574b02441f2dc6269251045c0c5989e1d204224a6d2af1356000b279ac`.

This is a valid local source/public rollback snapshot, **not a fresh current hosting backup**. Production restoration was not rehearsed. Earlier immutable candidates/reports/backups are preserved.

**Release decision: HOLD.** The full public candidate includes prior navigation/reviews/footer/Client Experiences work and requires comparison with the actual live document root, fresh verified host backup, applicable earlier release gates and approval of the exact archive. The observed review-storage warning remains documented for separate assessment. This refinement does not resolve inherited external/hosting/delivery failures or declare the whole site production-ready.

Prepared archive: `../hosting-upload-header-2026-10-19/fcg-header-candidate-2026-10-19.zip` - **238 public files / 3,300,043 bytes**. SHA-256: `a77b1ac133ee6f3f2d03f28d1b79c8502c1ba4648647f99f55a3180b0bfdd01a`. CRC, safe paths, per-file manifest hashes, active style references, runtime import closure, catalogue source hashes and private-password leak checks pass. Sources, test/staff tools, docs, archives/backups, protected apps, dependencies and private settings/state/uploads are excluded. Existing host dependencies are retained. `header-manifest.json` and a checksum accompany the immutable archive.
