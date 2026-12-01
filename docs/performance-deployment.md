# Performance update — 17 October 2026

This is an update for the existing DirectAdmin `public_html`, not a replacement hosting system. Production deployment has not been performed from this environment. Automated requests to the live homepage return Cloudflare HTTP 403, so live headers, redirects, origin PHP settings and the deployed forms remain unverified.

## Upload

1. Back up the current live public files using DirectAdmin. Keep a copy of its existing root `.htaccess`.
2. Upload and extract `fcg-performance-update-2026-10-17.zip` **inside the existing `public_html`**. The archive has `index.html`, `assets/` and `chatbot/` at its root. Do not extract into another nested site folder.
3. Overwrite matching public files and upload the complete new `assets/performance/` and vendor/font files included in the archive. Keep existing original images, downloads and unrelated hosting files.
4. The included root `.htaccess` is identical to the preceding SEO release. Preserve/merge any live PHP handler or hosting directives; do not replace unknown DirectAdmin directives blindly. No PHP version, OPcache, web-server or Cloudflare setting was changed for this update.
5. Leave `portal/`, `fcgportal/`, `auth/`, private SMTP configuration and active enquiry duplicate state untouched. They are excluded from the archive. Do not upload source, tests, development dependencies, reports or this documentation to the public root.
6. Purge the affected **public website** cache in Cloudflare and refresh the browser. HTML must point to the new content-hashed styles and versioned entry scripts. Preserve other subdomain caches and configuration.

## Hosting smoke test

- Open the homepage in a fresh mobile and desktop browser, in dark and light themes. Check Services navigation, project cards, pricing links, telephone/email/WhatsApp links and back-to-top.
- Open the assistant; ask about a service/package, close/reopen it, and prepare an editable quotation. Check that its full knowledge request starts only after opening.
- Open a quotation from both a homepage button and a direct `/#quote-form` URL. Review, edit, cancel, validate and submit a clearly labelled internal request. Confirm exactly one received sales email and the displayed reference. Do not submit genuine customer details for a test.
- Test the booking page, its request types and date/address validation. Confirm sales receipt and the optional acknowledgement. A request is not an automatically confirmed appointment.
- Check all five department destinations, including the existing FormSubmit routes for non-sales enquiries.
- Check browser console/network errors, 200 responses for the hashed CSS/fonts/knowledge files, canonical URLs, sitemap and the expected redirects.
- Check the enquiry API returns `Cache-Control: no-store`. Never add a Cache Everything rule over the site or cache form/session/CSRF responses. Preserve private portal protection.
- Check compressed public assets and cache headers on the actual server. The existing public asset policy is one week; the local PHP development server does not execute Apache `.htaccess` rules. The hashed knowledge is public company information, with no visitor or form data.

Cloudflare was inspected read-only: active Free Website plan; Brotli, HTTP/2, HTTP/3 and Always Use HTTPS on; Development Mode and Rocket Loader off; browser cache TTL 14,400 seconds; no active Page Rules and no custom cache ruleset listed. TLS mode is currently `full`. No account, DNS, email, certificate or rule changes were made. Production origin logs, OPcache availability and DirectAdmin PHP configuration were not accessible.

## Rollback

Restore matching public files together from the live backup, then purge affected public caches. Do not roll back only one module while retaining incompatible HTML or scripts. Keep the private SMTP configuration, portal, customer records and active duplicate state intact.

The local pre-performance source backup is `C:/Users/admin/.codex/tmp/fcg-performance-20261017/before.zip`; its complete file hashes are in `before-hashes.json`. The prior public hosting update is `../hosting-upload-2026-10-16/fcg-seo-update-2026-10-16.zip`. There is no Git repository here, so no feature branch was created. Unreferenced new content-hashed assets can remain during rollback; remove them later only after verifying no deployed HTML references them.

## Repeat the audit

Development tools are pinned in `package.json`/`package-lock.json`; production needs no Node process or database. Use `npm.cmd ci --ignore-scripts` on Windows, or `npm ci --ignore-scripts` elsewhere, and an installed compatible Chrome/Edge browser. `npm.cmd run build` reapplies SEO and performance processing to all public pages. The CSS compiler uses PostCSS without selector/value rewriting. It preserves the stylesheet cascade and never combines across an inline style block. Generated HTML stores recoverable source stylesheet links in `FCG_PERF_CSS` comments. Rebuild after changing CSS or assistant knowledge.

Start a local server with `php -S 127.0.0.1:8765 -t .`. In another PowerShell window:

```powershell
$env:PERFORMANCE_OUT='C:/audit/fcg-after'
$env:LIGHTHOUSE_CLI="$PWD/node_modules/lighthouse/cli/index.js"
$env:CHROME_PATH='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
node scripts/audit-performance.mjs
```

Run audits serially without other browser suites. The default matrix has eight routes, mobile and desktop, with three runs per homepage profile and one per other route/profile. Optional `PERFORMANCE_PAGES=home,booking`, `PERFORMANCE_MODES=mobile` and `PERFORMANCE_HOME_RUNS=3` narrow it. Use the same configuration and conditions on both versions. Raw Lighthouse reports and homepage traces are written outside the public root. The report records Lighthouse settings, warnings, all samples and transfer/request counts. Local HTTP/1.1 and uncompressed PHP serving do not represent live CDN delivery.

Regression commands: `npm.cmd run check`, `node scripts/test-chatbot.mjs`, `node scripts/test-booking.mjs`, `node scripts/test-homepage.mjs`, `node scripts/test-portfolio.mjs`, `node scripts/test-performance.mjs`. For browser checks set `PLAYWRIGHT_MODULE=playwright`, `AXE_MODULE=@axe-core/playwright`, `PORTFOLIO_BROWSER_CHANNEL=msedge`, and the corresponding `*_QA_DIR` variables to folders outside the public root. These suites use synthetic data and a local SMTP fixture. They do not prove production mailbox receipt.

## Optional, local performance monitoring

Open a public marketing page using the shared navigation (for example the homepage) with `?fcg-perf=1`, use it normally, then run `fcgPerformance.print()` or `fcgPerformance.snapshot()` in the browser console. The optional 8.9 KB Web Vitals 6.2.3 library reports LCP, CLS, INP, FCP and TTFB when available. INP requires a qualifying interaction and may not appear immediately. Observers follow the library's lifecycle rules.

The diagnostic stores only numeric metric values and ratings in page memory. It has no collector, beacon, cookies, local storage, customer details, element attribution or dashboard. Normal visits do not fetch the diagnostic module/library. Existing Apollo business tracking is preserved separately. Individual visit values are not aggregated field INP or a CrUX assessment. For field data, repeat PageSpeed Insights/Search Console checks when available and compare mobile/desktop 75th percentiles over an appropriate collection period.

References: [Core Web Vitals and INP](https://web.dev/articles/optimize-inp), [offscreen rendering with content-visibility](https://web.dev/articles/content-visibility), [official Web Vitals library](https://github.com/GoogleChrome/web-vitals).
