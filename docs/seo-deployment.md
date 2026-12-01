# SEO release deployment and maintenance

This release improves the existing public website. It does not rebuild the portal, change mail/DNS settings or guarantee Google indexing/rankings. Start with [the verified baseline](seo-baseline.md), then review [the Google owner checklist](google-setup.md) and final QA/performance reports.

## DirectAdmin upload

1. Back up the live public website and existing root `.htaccess` before overwriting files. Keep the private SMTP file and active duplicate-protection state outside `public_html`.
2. Upload `fcg-seo-update-2026-10-16.zip` into the domain's `public_html` and extract it there. Its root contains the updated public pages, root `.htaccess`, `robots.txt`, `sitemap.xml`, assets and assistant/shared form files. Overwrite corresponding public files without nesting them in another folder. Before replacing the live `.htaccess`, check for hosting/PHP handler or other existing rules: the local pre-upgrade file was empty, but the deployed file could not be inspected. Retain and merge any existing hosting-specific directives with the supplied SEO block rather than discarding them. It is a cumulative public quotation/booking/SEO update for the current site and contains no portal files, customer records or SMTP password.
3. Retain the existing `domains/futurecreativegroup.co.za/private/fcg-assistant.php`, writable private state and PHPMailer vendor/autoloader installation. This release requires no new mailbox credentials or mail-service changes.
4. Purge hosting/CDN caches for changed HTML, sitemap/robots, homepage CSS and any replaced assets. The optimized homepage stylesheet has a new filename/version. Originals of phone PNGs remain valid; new pages use the accompanying WebP files. Do not apply an older assistant/quotation/booking ZIP after this release.
5. Confirm the preferred public URL is `https://www.futurecreativegroup.co.za/`, consistent with the pre-existing canonical configuration. Test the redirect matrix below before submitting the sitemap to Google. Review overlapping DirectAdmin or Cloudflare redirects so the final URL is reached without loops/chains. No edge/DNS setting was changed by the agent.
6. Check public-page content, fonts, phone images, project galleries, mobile navigation, assistant, quotation review/edit/submit, booking requests/acknowledgements, non-sales routing and portal links. Use clearly labelled internal test data for mail tests and confirm actual mailbox receipt separately.
7. Follow `google-setup.md` for Search Console verification/access, sitemap submission, URL Inspection and Business Profile owner verification. None of those external account actions is claimed complete.

## Redirects and indexing headers

Root Apache rules retain the existing preferred www hostname and HTTPS canonical URLs. Marketing GET/HEAD requests can permanently redirect non-www, direct `index.html` aliases and missing directory slashes to their canonical forms. Existing `.html` service/package URLs are retained. No marketed page URL is removed.

POST requests and portal/auth/API/certificate-validation routes are excluded from public canonicalization so form payloads and application routes are preserved. Cloudflare's visitor scheme is used only to avoid public-page redirect loops, never as an authentication/HTTPS signal for the enquiry backend. The shared PHP endpoint continues to enforce HTTPS using the hosting server's trusted HTTPS flag. Retain a suitable origin certificate, Full (strict) and edge HTTPS settings; their deployed values were not accessible in this session. No broad HSTS/subdomain policy is introduced.

| Request | Expected public result after upload |
| --- | --- |
| `http://futurecreativegroup.co.za/` | Permanent redirect to `https://www.futurecreativegroup.co.za/` |
| `https://futurecreativegroup.co.za/services/security/` | Permanent redirect to the www HTTPS URL |
| `http://www.futurecreativegroup.co.za/services/security/` | Permanent redirect to the www HTTPS URL |
| `https://www.futurecreativegroup.co.za/index.html` | Permanent redirect to `/` on www HTTPS |
| `https://www.futurecreativegroup.co.za/services/security/index.html` | Permanent redirect to `/services/security/` |
| `https://www.futurecreativegroup.co.za/services/security` | Permanent redirect to `/services/security/` |
| Canonical public URLs | 200, correct self-referencing canonical, no unintended noindex |
| POST to an enquiry endpoint | No SEO redirect; preserve body/session and use the existing PHP protections |
| Portal/auth application routes | Existing application behavior, plus noindex response headers |

Verify these with HTTP headers and a browser against the actual hosting stack. The local PHP development server does not execute `.htaccess`, Apache was not installed locally, and automated production requests were blocked by Cloudflare 403. Therefore deployed 301/HTTPS behavior and Apache execution remain unverified rather than being reported as passed. Nginx requires equivalent configuration from the host; do not assume `.htaccess` applies to it.

`thankyou.html` and `voip-signup.html` are noindex/follow and excluded from the sitemap. The public booking page remains indexable; its API results are not sitemap pages. Private portal/auth/API response headers are noindex. Authentication/authorization continue to protect private records; robots.txt is not an access-control mechanism. Development `src`, `scripts`, `docs` and `.git` URLs are denied by Apache, and are not included in the hosting archive. Essential CSS, JavaScript, images and assistant knowledge remain crawlable.

Static CSS/JS/fonts/images receive one-week caching outside private application paths, and text CSS/JS/SVG can be compressed when Apache's modules are available. JSON configuration/session responses are not given long-lived public caching. Actual CDN/server headers must be checked after deployment.

## Metadata, schema and content

The release updates 45 public HTML pages with unique relevant metadata, canonical/OG URLs and social previews. It preserves the homepage's eight sections, prices/packages, portfolio content and existing functional controls. Seven service pages have concise useful FAQs, relevant links and accurate local/remote coverage qualifications. No thin city-doorway pages or fictional offices are added.

The old unsupported address/coordinates and conflicting global opening hours are replaced with truthful Organization/provider data, published sales contact information and general contact hours. Google LocalBusiness feature markup is withheld until the owner verifies appropriate address details. Existing genuine portfolio CreativeWork and FAQ data are retained. New Service and breadcrumb graphs describe actual page content; no fake ratings, reviews or prices are introduced. The catalogue retains published prices and removes an unverified unconditional stock claim.

## Rebuilding

- `src/seo.json`: approved metadata overrides, company facts, seven service-context/FAQ blocks and noindex policy.
- `scripts/build-seo.mjs`: public-page metadata/schema/heading/image pass, canonical sitemap generation and homepage CSS optimization. It never reads portal/auth customer records. Existing Google verification files/markers are preserved.
- `src/seo-state.json`: semantic page-content hashes and recorded modification dates. An identical rebuild leaves page files and lastmod dates unchanged; changed generated content gets the actual build date in Johannesburg time. Do not set every lastmod to the current day on an unchanged sitemap rebuild.
- `src/seo-pages.json`: generated public route/indexing inventory.
- `scripts/optimize-seo-images.py`: converts genuine existing phone PNGs to WebP and records actual image dimensions in `src/seo-images.json`. Pillow is a development tool; originals and project screenshots are retained.
- Homepage, project and booking builders run the SEO pass after generation, preserving metadata/schema/sitemap updates. Production requires no Node or Python service.

For a full rebuild after editing original media, run the image optimizer, then the relevant page generator and SEO checks. The SEO builder can use optional locally installed PostCSS through `POSTCSS_MODULE` for conservative homepage pruning; no package is required on hosting. Without PostCSS it preserves valid complete CSS. Dynamic UI namespaces and functional/attribute selectors are retained. Always run the interactive regression checks after changing pruning rules or runtime class names.

```text
python scripts/optimize-seo-images.py
node scripts/build-seo.mjs
python scripts/audit-seo.py --output OUTSIDE_PUBLIC_ROOT/audit.json
node scripts/test-seo.mjs
node scripts/check-homepage.mjs
node scripts/check-portfolio.mjs
node scripts/test-chatbot.mjs
node scripts/test-booking.mjs
```

Browser suites use the existing Playwright/Axe environment paths documented with the quotation/booking features. Test reports and screenshots should be kept outside the public website. Compare Lighthouse runs with the same URL, browser, device/network/CPU settings and no competing test jobs; lab TBT is not field INP. Changes to public CSS/JS should retain suitable versioned URLs/cache invalidation.

## Rollback

Restore the matching public backup, including the previous root `.htaccess`, HTML and styles, and purge caches. The pre-SEO local backup/hash manifest is at `C:/Users/admin/.codex/tmp/fcg-seo-20261016/before.zip` and `before-hashes.json`. Preserve private SMTP settings, portal files and active duplicate state. Original image URLs were retained to simplify rollback. Do not restore only one new shared script while leaving incompatible old/new public files mixed.
