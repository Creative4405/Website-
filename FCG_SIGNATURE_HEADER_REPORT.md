# FCG signature premium header ? 19 October 2026

**Implementation and local verification complete. Release HOLD; not deployed.**

This iteration implements the new signature brief in the existing repository. It removes the logo card, changes the complete header composition and retains every existing destination and customer workflow. It applies to the 48 shared public headers; the standalone thank-you page and protected applications remain unchanged.

## Design and maintained source

- A centred maximum 1480px grid balances navigation between the actual logo and action widths. The extra space before the old centrally isolated navigation is reduced; item gaps increase progressively to 24px on wide desktops. Desktop text uses the approved Manrope font at 14.5px. The eight top-level entries and all group destinations are unchanged.
- The header is 86px on desktop and 76px in compact mode, without scroll shrinking. Soft neutral light mode and deep navy dark mode share geometry. Scroll depth changes the surface only. The stable fixed placement matches the existing page architecture and offsets.
- The authentic mark now sits directly on the header, with no card background, outline, border, shadow or filter. The original blue/grey asset is retained in light mode. The user explicitly authorised a colour-only light variant using the exact existing artwork. `scripts/build-logo-variants.mjs` generates `assets/fcg-logo-light.svg` by embedding the original bitmap as an alpha mask and applying the approved light colour. It never traces or redraws the artwork. All 113,286 alpha pixels match exactly; the original file SHA-256 remains `93cefd026e2644334d7d044029560138d92dc8019ca4137da4f4ce230251a6a2`.
- A custom 2px active indicator replaces browser text underlining, including child-route parent states. Short CSS transitions respect reduced motion. The existing Services, Tools and About disclosure panels retain consistent icons, readable descriptions, contained placement, keyboard, touch, Escape/outside close and mobile accordions.
- The quotation and theme controls share 46px desktop / 44px compact heights and matching rounding. The quotation button gains an understated directional icon, pressed state and clear focus ring. A visible compact ?Quote? action remains in the 320px header with the full accessible name and original `/#quote-form` destination; the complete CTA also remains in the drawer. Theme preferences, controls and first-paint initialization are preserved.
- `scripts/build-navigation.mjs` renders the maintained logo/action markup; `assets/navigation.css` owns presentation. The normal build regenerates all public headers and hashed styles. The controller gains a small header-anchor handler so selecting the compact quotation action also closes an open mobile drawer and releases its scroll lock. Business logic is unchanged; navigation references use `20261019-signature2` consistently through the existing optimizer.

A new interaction check also caught the mobile quotation drawer overlay remaining open. That issue is fixed in v2: header anchors dismiss the drawer without preventing their existing destination. The provisional v1 ZIP was never deployed and is withdrawn to the private QA folder. Final tests cover this exact path.

The first focused scroll-state test caught a real specificity conflict: a shared `.shrunken` sizing selector set `display:block` and exposed both logo variants. Sizing and visibility are now separated. The final tests assert one visible logo after theme changes and scrolling; the issue is resolved. Evidence: `logo-scroll-regression.json`, header and signature reports.

## Verification status

| Check | Status | Evidence |
|---|---|---|
| Pre-edit source backup | PASS | 925 files; CRC verified; 88,219,456 bytes; SHA-256 `4fcf3f19874d36ee58c9d872b5bf31b7caa2c1838f5419a457dd9c579bf61496` |
| Header layout/interaction matrix | PASS | 38 width/theme cases including every requested width and breakpoint edges; no collision or horizontal overflow; balanced navigation, consistent controls, active parent states and stable scroll dimensions |
| Signature-specific checks | PASS | 22 theme/layout cases; pixel-identical original alpha; unframed theme artwork; visible mobile quotation action; identical geometry when toggling themes; one visible variant while scrolling; six closed-header WCAG scans |
| Mega menus, theme-first-paint and browser zoom | PASS | 30 desktop panel layouts, 12 mobile/tablet drawers, 12 first-paint theme cases and 24 actual browser zoom cases at 125/150/200%; ten panel/drawer WCAG scans |
| Existing regression suites | PASS | All 29 existing entrypoints pass. Following the final mobile drawer fix, header/navigation and 49-page public-controls checks passed again against final v2; business PHP/pricing/workflows are unchanged |
| Public/brand/business preservation | PASS | 49 public bodies unchanged outside header/controller cache stamp, 49 schema comparisons, 48 footer elements, 106 protected files and 218 other runtime/data files unchanged |
| Static/build checks | PASS | Homepage, portfolio, 49-page SEO and estimator calculations; normal full build succeeds |
| Repeated complete builds | PASS | Two complete final-v2 builds byte-identical across 84 tracked source/public files |
| Public candidate/archive extraction | PASS | Final v2 CRC, safe paths, all 239 per-file source hashes, runtime imports/catalogue-source hashes and private-password check; extracted archive passes 38 header, 22 signature and 12 navigation layouts plus 22 WCAG scans; no email sent |
| Current hosting backup, prerequisites and exact deployment approval | BLOCKED | Fresh host backup and release checks required; no production action authorised by this brief |
| Physical iPhone/Android and VoiceOver/NVDA | NOT TESTED | Current screenshots, touch tests and browser zoom are automated desktop/emulation evidence, not real-device/screen-reader sign-off |
| Field Core Web Vitals, new production mailbox receipt and current external hosting state | NOT TESTED | No field measurement, production submission or hosting change in this UI task |

The final-v2 public-controls rerun covers all 49 pages and 5,808 controls: 4,214 PASS, 970 BLOCKED and 624 NOT TESTED. External/OS/protected controls retain separate statuses; passing the matrix does not mean those destinations were activated. The 98-layout public smoke test reports no application errors and records two existing Apollo localhost HTTP 400 integration warnings.

All source destinations, pricing/data, forms, projects/reviews, virtual assistant, order/booking/estimator/support workflows, original footer, SMTP configuration and SEO configuration are preserved. No testimonial or customer endorsement is fabricated.

The initial scroll-state FAIL is resolved and final focused tests PASS. The previously recorded review-storage initialization race remains an inherited unresolved finding; a passing current storage run does not repair that backend or verify live PHP error-display settings. Applicable production Cloud/hosting/enquiry-delivery gates from the existing audit remain open until independently verified. Do not call the entire site production-ready from this header release.

## Performance and visual review

No new production dependency, animation library or stylesheet request was introduced. Homepage complete inline CSS increases from 120,129 to 122,526 bytes (+2,397 uncompressed). The reusable light SVG is 7,402 bytes and embeds the original artwork without further resource requests. This modest asset/style cost supports the approved logo treatment, custom indicator and compact quotation action. Existing lazy enquiry/assistant behaviour remains unchanged. Local performance regression results and field metrics are reported separately; field CWV was not measured here.

Before/after screenshots compare the local pre-signature repository and the local candidate, not an unverified current host. The review set covers desktop headers, all three menus, scrolled header, both themes, tablet and mobile navigation at the requested widths. The gallery contains 48 matched screenshot pairs. Closed headers, desktop menu panels in both themes, tablet/mobile accordions and the scrolled header were visually reviewed as well as checked by layout assertions.

QA: `C:/Users/admin/.codex/tmp/fcg-signature-header-20261019/`.

Public candidate: `hosting-upload-signature-header-2026-10-19/fcg-signature-header-candidate-2026-10-19-v2.zip` (239 files; 3,310,032 bytes). SHA-256: `4e7ac688687fc868af33be7f772175827f96e92ba9f90c65a1100b4584037c79`.

Run `npm run test:header`, `npm run test:signature-header`, `npm run test:flagship-header` and the existing navigation/regression suites with QA output outside the document root. `scripts/package-signature-header.py` refuses archive overwrite and checks public allowlisting, runtime import closure, catalogue source hashes and private-password absence. `scripts/test-signature-header-package.mjs` tests the extracted header, exact logo/mask, compact quotation action and disclosure navigation using isolated local SMTP; no header test may send email.

Follow `docs/signature-header-release-2026-10-19.md`. Review the exact gallery, archive and remaining gates before explicit approval. Nothing has been deployed.
