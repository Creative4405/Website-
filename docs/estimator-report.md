# Estimator implementation report

Completed locally on 17 October 2026. The public route is **`https://www.futurecreativegroup.co.za/price-estimator/`** after uploading this release. Live deployment was not performed.

## Delivered

- Guided Website Development and CCTV Installation estimators using the existing brand, navigation, theme, shared footer and responsive components. Desktop summaries are sticky; mobile summaries collapse. Itemised known costs, separate recurring costs, inclusions, unknown items, VAT uncertainty and non-binding disclaimers remain visible.
- One public pricing configuration: `chatbot/estimator-pricing.json`. Existing reviewed package prices are reused. No optional rate, VAT, discount, labour, travel charge or retention guarantee was invented. Missing rates require quotation. See `estimator-guide.md` for every rule and the missing-price list.
- The existing quotation form accepts and displays the complete estimate. Customers can edit configuration while retaining contact details, review the full server-calculated enquiry and explicitly confirm. Website/CCTV enquiries use the same endpoint, fixed sales recipient, existing private SMTP settings and branded email transport.
- CCTV site assessments use the existing booking form and confirmation workflow. Assistant cost questions offer calculator links, including camera-count prefill. Services navigation, pricing, website/security service pages, relevant package cards and the quotation form provide access without adding homepage sections.
- Server price recalculation and review binding, configuration validation, protection against submitted amounts, review invalidation on price changes, stable duplicate identity across revisions, safe retry/status handling and the existing CSRF/spam/rate protections.
- Repeatable source build, pricing/API/browser tests, deployment and rollback instructions, cumulative DirectAdmin ZIP, checksum and manifest.

## Verification

| Check | Result |
|---|---|
| Build and static checks | Passed; 46 public pages and 44 canonical sitemap URLs |
| Browser/PHP pricing parity | 27 valid scenarios, including monthly/annual approved-rate fixtures, unknown rates, expired prices and bundled labour/materials |
| Invalid configurations | 13 rejection scenarios: quantities, unsupported values, price fields, type mismatch, recorder compatibility and capacity |
| Estimator responsive checks | All 14 steps across five widths, 320–1920 px: 70 layouts without page overflow |
| Estimator accessibility | 10 WCAG 2/2.1 AA scans across dark/light first/result screens and linked quotation/review; zero violations |
| Complete estimator journeys | Website quote, edited configuration preserving contacts, CCTV quote, assessment booking and assistant links/prefill passed |
| New API safety checks | Price/answer tampering, price-change review invalidation, post-change status, revision-independent duplicate prevention, safe retry, uncertain-send suppression and hash-only duplicate state passed |
| Local email fixture | API captured five SMTP DATA messages, including the intentional uncertain-send case; browser journeys accepted three messages. No live SMTP was used |
| Existing quotation regression | API, fake SMTP, browser, review/edit/cancel, department routing, assistant prefill, retry and accessibility passed |
| Existing booking regression | All five types, dates/address rules, optional acknowledgement, API, fake SMTP, browser and accessibility passed |
| Homepage regression | 65 layouts and four accessibility scans; navigation, themes, original fragments and forms passed |
| Loading/performance regression | No estimator assets or pricing on initial homepage load; existing lazy assistant/quotation loading, draft recovery and Android/iPhone emulation passed |
| All public routes | 92 route/width checks; no application console/page errors, failed local responses, loaded broken images or horizontal overflow |
| Preservation | All 3,830 original anchor occurrences remain. All 106 portal/auth files match their pre-change hashes. Root `.htaccess` unchanged |
| PHP | Changed backend files lint clean; no PHP warnings/notices/fatal errors in fixture logs |

The existing external Apollo tracker produced two recorded localhost warnings in the public smoke check; it was preserved. This update does not claim new Lighthouse scores, field Core Web Vitals or physical iPhone/Safari testing. Mobile checks use Edge/Chromium viewport/device emulation.

## Files

The exact changed/added file list is **`estimator-changes.json`**. Its 67 modified files include shared navigation in public HTML, quotation/booking transports and form modules, assistant routing/version references, schemas, the shared PHP endpoint/helpers, source header/build integration and sitemap/SEO state. New files include the estimator route, CSS/UI/handover modules, browser/PHP pricing engines, pricing JSON, generated CSS bundles, tests, packager and these reports. No pre-existing file was deleted.

Machine-readable test evidence is in **`estimator-tests.json`**. Raw screenshots, accessibility results, browser reports and fixture logs are retained outside the public root under `C:/Users/admin/.codex/tmp/fcg-estimator-20261017/`.

## Deploy and limitations

Use `fcg-price-estimator-update-2026-10-17.zip` and follow **`estimator-deployment.md`**. Extract inside the existing DirectAdmin `public_html`, preserving the portal, vendor installation, private settings and active enquiry state. A full live backup is required before overwriting public files. Verify real hosted requests and sales-inbox receipt after upload.

Unconfigured rates remain custom-quotation items; VAT treatment remains unconfirmed. A price estimate is not an official quotation. An assessment is a request, with availability/fees confirmed by staff. Hosted Apache/PHP behaviour, production mailbox receipt and the live deployment have not been verified by the new feature tests.
