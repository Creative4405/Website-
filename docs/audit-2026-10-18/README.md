# Audit evidence and rerun notes

Audit date: 18 October 2026. See [the main report](../../FCG_WEBSITE_FULL_AUDIT_REPORT.md).

This directory contains compact, synthetic/read-only evidence. Full Lighthouse JSON/traces, browser screenshots, PHP fixture logs and rollback files remain outside the public website at:

`C:/Users/admin/.codex/tmp/fcg-full-audit-20261018/`

Nothing in this directory should be uploaded to `public_html`. The hosting ZIP contains only allowlisted public runtime files.

## Running the tests

Use the existing package lock and development dependencies (`npm ci` where a fresh local installation is needed). The audit used an already installed, matching dependency set and Microsoft Edge; no dependency was added to the production site. PHP needs Fileinfo/GD and access to the existing PHPMailer library for fixture tests. SMTP fixture scripts create their own private configurations and local mail sink; they do not use the production mailbox.

Start a local server from the repository, redirecting its output outside the public root:

```powershell
php -S 127.0.0.1:8765 -t .
```

Set test-output directories outside the web root. Existing scripts support `CHATBOT_QA_DIR`, `BOOKING_QA_DIR`, `HOMEPAGE_QA_DIR`, `PORTFOLIO_QA_DIR`, `PERFORMANCE_QA_DIR` and `AUDIT_QA_DIR`. `PLAYWRIGHT_MODULE`, `AXE_MODULE` and `POSTCSS_MODULE` can point at an existing installed package; otherwise normal Node resolution is used. `PORTFOLIO_BROWSER_CHANNEL=msedge` selects Edge.

The executed command groups are:

```text
npm run build
npm run check
node scripts/test-chatbot.mjs
node scripts/test-booking.mjs
node scripts/test-estimator-api.mjs
node scripts/test-support-api.mjs
node scripts/test-support-browser.mjs
node scripts/test-estimator-browser.mjs
node scripts/test-homepage.mjs
node scripts/test-portfolio.mjs
node scripts/test-performance.mjs
node scripts/smoke-public-pages.mjs
npm run test:audit
```

`test-chatbot.mjs` includes quotation API/browser testing when the browser dependency is supplied. `test:audit` runs both new regression/control scripts. `AUDIT_RECORD_BASELINE=1` records reliability failures without changing the application or failing early; omit it for final verification.

For Lighthouse, set `PERFORMANCE_OUT`, `LIGHTHOUSE_CLI`, `CHROME_PATH`, optionally `PERFORMANCE_PAGES`/`PERFORMANCE_MODES`, then run `npm run audit:performance`. Serialize it with browser suites. The audit used three homepage runs per mode; the other workflow pages had one run per mode. Final homepage data are in `performance-release`; booking/estimator/support data are in `performance-after` because the subsequent change affected only homepage reveal registration and lazy assistant knowledge.

## Reading the evidence

- `baseline.md`, `baseline-results.json`: pre-edit environment, rollback and original suite outcomes.
- `reliability-before.json`, `nav-before.json`, `assistant-topics-before.json`, `nojs-before.json`: reproduced defects.
- `final-results.json`, `final/`: final command outcomes and compact test reports/logs.
- `public-actions.json`, `local-link-results.json`: individual control instances and actual destination checks. A link destination PASS is not a completed enquiry or purchase.
- `annotate-audit-controls.py` applies the separately recorded external HTTP/suspension evidence to control instances, retaining their original interaction status. Thus a successful local browser test command does not hide known failed external destinations.
- `performance-comparison.json`: numerical lab measurements and environment; not field INP or a live score.
- `live-*.json`, `cloudflare-readonly.json`, `external-link-status.json`, `fcgcloud-readonly.json`: read-only production observations. CSRF tokens, cookie values, credentials and message bodies are omitted.
- `changes.json`: SHA-256 comparison and protected-file preservation.

The production update is not deployed by these scripts. Do not invoke live SMTP test scripts with `--send` as part of this audit rerun. Do not run protected portal tests, modify DNS or enter FCG Cloud applications.
