# FCG navigation restructure report

**19 October 2026 — implemented and tested locally; NOT DEPLOYED.** Production approval is required by section 12 of the navigation brief. This report covers the public header and responsive navigation, not a whole-site redesign.

## Result

The desktop header now follows:

**Home | Services | Solutions & Tools | Projects | Pricing | About | Contact | Client Portal**

| Group | Destinations |
|---|---|
| Services | The seven existing service categories plus All Services; eight links in a balanced two-column panel |
| Solutions & Tools | Price Estimators, Order Online, Book a Consultation, Remote IT Support and Phone Catalogue |
| About | About Future Creative Group, Client Reviews, Projects & Success Stories |

All destinations use existing routes. The success-story link uses the existing `/client-reviews/#success-stories` anchor. Projects remains a top-level link. Services and About retain separate landing-page links beside their disclosure buttons. No tool, review or support-request action remains in Services.

At widths below 1280px, the header uses a hamburger menu with three button-controlled accordion groups. Contact and Client Portal remain direct links. The drawer scrolls within the viewport, below the fixed header; closing unlocks background scrolling. Light/dark themes, current-page indicators, touch, hover, focus styling and reduced-motion preferences are preserved. Without JavaScript, a visible fallback provides every navigation destination.

Native links/buttons and nested lists provide navigation semantics. Buttons expose their controlled lists and expanded state; hidden content leaves keyboard navigation. Enter/Space, Tab/Shift+Tab, optional arrow/Home/End navigation, Escape focus restoration, outside dismissal and responsive resets are implemented. This follows the ordinary disclosure-navigation approach described by [W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/); the site header does not claim to be an application menubar. Automated semantics/accessibility checks are not a substitute for testing with a physical screen reader.

## Shared source and preservation

- `src/site-navigation.json` is the authoritative link/icon/description definition. `scripts/build-navigation.mjs` renders `src/site-header.html`, applies it to **48** public pages and stamps the affected navigation scripts. The existing standalone thank-you receipt remains without a header.
- The homepage builder uses that renderer. Booking, estimator, support, ordering and reviews builders no longer append their own links into Services. The final build stage reapplies the shared component and existing SEO/CSS processing.
- `assets/navigation.css` and `assets/site-navigation.js` own the new header. Narrow guards in the existing package, portfolio and service-detail scripts prevent duplicate menu controllers while retaining their other behaviour. A repeated-build newline accumulation was fixed; two complete consecutive builds produce identical page/header/runtime bytes across 56 checked files.
- The original inventory contains **4,722 link instances and 253 unique destinations**, including navigation, anchors, footers, mobile links and related-page links. All **21** previous navigation destinations remain; the new grouped navigation has 22 including the existing success-story anchor. No URL was guessed or retargeted.
- **2,610 footer and related-page link instances are unchanged.** All 49 public business-content files match the baseline after excluding the header/head, navigation cache stamps and whitespace formatting.
- All **106 protected portal/auth/dependency files** and **46 workflow/configuration files** remain byte-identical. Quotation, booking, estimators, support, ordering and reviews runtime/data, SMTP helpers/configuration, project records, SEO settings and the footer source were preserved. Previous reports/releases were not overwritten. No hosting, DNS, SMTP, recipient or scheduled-job setting was changed.

Detailed URL inventory: `docs/navigation-link-inventory-2026-10-19.json`. Complete changes: `docs/navigation-changed-files-2026-10-19.json`.

## Verification

| Check | Status | Evidence/limits |
|---|---|---|
| Navigation layouts | PASS | 320, 390, 768, 1024, 1366 and 1920px, both themes; all three groups, exact destinations, no overlap or horizontal overflow |
| Breakpoint and short screens | PASS | Individual header items checked at 1279/1280/1290/1366/1920; 390×667 touch drawer reaches its final service link; About-to-Client-Reviews touch navigation works; 1366×500 panel fits |
| Keyboard, pointer and touch | PASS | Enter/Space, logical Tab order, arrows/Home/End, Escape/focus restoration, stable hover entry, outside closing, scroll unlock, resize reset and direct landing-page activation |
| Navigation accessibility | PASS | 12 axe scans across dark/light desktop dropdowns and mobile accordions; zero reported violations or runtime errors |
| No JavaScript | PASS | Every service/tool/company destination remains available through the fallback at mobile and desktop widths |
| Build/static checks | PASS | Repeated full build; 49 pages, 47 canonical sitemap entries; eight-section homepage; original service cards, project pages, links, anchors, metadata and estimator calculation checks |
| Existing homepage/portfolio tests | PASS | 65 homepage layouts and 35 portfolio layouts, navigation/theme/form interactions and existing accessibility scans |
| Existing workflow/API/browser regression | PASS | Quotations including all 13 services, all five booking types, both estimators, support uploads/download links, ordering and reviews; calculations, storage, SMTP rejection/uncertainty/duplicate handling and moderation tests |
| Reviews regression | PASS | Seven browser groups, 20 moderation groups, ten API groups, six private-storage groups and existing integration checks; zero real reviews published |
| Existing audit reliability | PASS | All 11 cases, including provider failure, literal text, catalogue controls and retryable quotation transfer. Old navigation selectors and a stale test-only module URL were updated to the actual current controls/import |
| Public actions | PASS with exclusions | 49 pages / 5,808 controls: 4,214 PASS, 970 BLOCKED, 624 NOT TESTED; zero errors. Protected/external/unexecuted actions are not counted as tested |
| Public page smoke | PASS | 98 route/width checks; no application errors, failed local assets, loaded broken images or overflow. Two existing external Apollo localhost warnings recorded |
| CSS/lazy-load regression | PASS | Complete inline stylesheet matches its source, both themes at four widths and without JS. Closed homepage forms/assistant remain deferred; no new performance score or field Core Web Vitals claim |
| Helper restrictions | PASS | 30 direct GET/HEAD/POST requests across ten helpers denied; API includes still work |
| Final extracted ZIP | PASS | Same navigation matrix, keyboard/touch/route/accessibility suite; review and ordering backend fixtures, helper restrictions, assets and project quotation handover also pass |
| Physical devices / screen readers | NOT TESTED | Chromium/Edge viewport and touch emulation only; no new Safari hardware, Android hardware, VoiceOver or NVDA claim |
| Production deployment / post-release checks | NOT TESTED | No upload, extraction or production change performed |
| New live email receipt | NOT TESTED | All submissions used isolated loopback SMTP fixtures. This task did not send production email or verify a new mailbox receipt |

Evidence and full before/after screenshots are at `C:/Users/admin/.codex/tmp/fcg-navigation-20261019/`. See `before/`, `after/report.json`, `breakpoint-check.json`, `regression/`, `rebuild-check.json`, `final-preservation.json`, `package-navigation/`, `package-runtime/` and `package-order/`.

Before/after desktop and mobile screenshots were visually reviewed. That review caught and corrected an inherited last-child style applying quotation-button appearance to mobile links. Existing portfolio/service menu handlers were also prevented from interfering with the new controller. All final automated checks pass.

Desktop: [before](C:/Users/admin/.codex/tmp/fcg-navigation-20261019/before/services-1366-dark.png) / [after](C:/Users/admin/.codex/tmp/fcg-navigation-20261019/after/services-1366-dark.png). Mobile: [before](C:/Users/admin/.codex/tmp/fcg-navigation-20261019/before/services-390-light.png) / [after](C:/Users/admin/.codex/tmp/fcg-navigation-20261019/after/services-390-light.png).

## Candidate and rollback

Archive: `../hosting-upload-navigation-2026-10-19/fcg-navigation-candidate-2026-10-19.zip`.

- **238 public files; 3,270,201 bytes**.
- SHA-256: `095baececf576db6d2fb05c332031f5889746883c43eae906f32b1ec4df6fe66`.
- Per-file sizes/hashes are in `navigation-manifest.json` beside the ZIP. CRC, safe paths, runtime import closure, public-file allowlist, current catalogue source hashes and actual private-password leak checks pass. Sources, docs, test tools, backups, portal/auth, dependencies and private settings/state/uploads are excluded.
- Affected navigation scripts use `20261019-nav1`; CSS remains content-hashed. Existing PHP/backend/pricing behaviour is retained.

The immutable pre-edit local backup contains **775 files**, is **85,293,343 bytes**, and passed CRC/SHA-256 verification:
`C:/Users/admin/.codex/tmp/fcg-navigation-20261019/before.zip`.
SHA-256: `84bd0f76d32c755fa89a2def78d766bbf996e5be70cde94495066c57a358a839`.
This is a valid **local source/public rollback snapshot**, not a fresh production-host backup. Production restoration was not rehearsed.

**Release decision: HOLD.** The full public candidate is based on the previously held customer-reviews candidate, not solely on the live ordering archive. It retains that pending feature so the new reviews destinations work. Its earlier retention, moderation, delivery and applicable external/hosting gates remain; no such approval is invented here. A fresh current production backup and explicit approval of this exact archive are required before deployment. Existing FCG Cloud failures are not fixed by this navigation change. Follow `docs/navigation-release-2026-10-19.md` for release and rollback, and repeat critical production checks after any authorised deployment.
