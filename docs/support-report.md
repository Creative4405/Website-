# Remote IT Support Centre — implementation report

Implemented locally on 17 October 2026. The new route after upload is **`https://www.futurecreativegroup.co.za/remote-support/`**. Live deployment has not been performed.

## Delivered

- A branded, responsive support centre with all 13 support categories, customer/device/problem fields, urgency and preferred contact/time, review/edit/cancel/confirmation, reference display and optional acknowledgement.
- Optional validated PDF/JPG/JPEG/PNG/WebP attachments, private temporary staging, session-bound tokens, upload limits, image re-encoding, conservative PDF checks, removal, expiry and CLI cleanup. Files are attached to email rather than exposed through public download URLs.
- The existing PHP endpoint and secure SMTP/PHPMailer transport handle support requests. The recipient defaults to the existing published `support@futurecreativegroup.co.za`; it is editable in private server settings, with sales as the blank-setting fallback. Existing SMTP credentials and private settings were not modified.
- Server validation, CSRF/origin checks, spam/rate controls, server-bound review, random references, locked duplicate state, safe mail retry and uncertain-send status handling. An acknowledgement failure does not resend the accepted team email. Duplicate requests with re-uploaded identical files reuse the original reference and delete the duplicate staged copies.
- A support quick link and issue/category routing in the existing free assistant. Services navigation, IT service/contact pages and existing footers link to the centre. The existing contact department routes, quotations, consultations and estimators remain available.
- Company-approved software cards, official vendor links, setup/platform guidance and visible security/informed-consent notices. UltraViewer is enabled for Windows. AnyDesk company approval is recorded, but its download button remains pending confirmation of FCG's commercial technician licence. No new subscription, licence purchase, agent, automatic download or remote connection was introduced.
- Source build integration, SEO metadata/canonical/sitemap entry, privacy-page disclosure, tests, deployment/rollback documentation and a cumulative DirectAdmin hosting ZIP.

## Verification

| Check | Result |
|---|---|
| Build/static/SEO | Passed: 47 public pages, 45 canonical sitemap URLs, metadata, schema, headings, local references and estimator calculation checks |
| Support API | All 13 categories; required/contact/enumeration/count/consent validation; tamper/CSRF/spam rejection; server-selected recipient and fallback |
| Attachments | PNG/JPEG/WebP/PDF accepted; unsupported, spoofed, active-PDF and oversized files rejected; bounded upload rate and count/size quotas |
| Private access | Cross-session token use/removal rejected; no public file access; removal, timed cleanup, acceptance deletion and duplicate-copy deletion passed |
| References and email | Stable retry/duplicate references, distinct parallel-client references, branded team and customer messages, optional acknowledgement and acknowledgement failure passed |
| Mail failures | Files retained for retryable failure; stable-reference retry; uncertain DATA status checks without resend; success withheld on failure |
| Browser journeys | Basic/business requests, screenshot/PDF upload/removal, review/edit/cancel/submit, reference display, acknowledgement, retry/status UI and assistant/category links passed |
| Responsive/keyboard | Form/review at 320, 390, 768, 1440 and 1920 px plus Pixel 7/iPhone 13 file-selection emulation: 12 checks; no horizontal overflow; logical keyboard order |
| Support accessibility | Five WCAG 2/2.1 AA scans: dark/light form and review, plus success; zero violations |
| Downloads/portal | Official destinations verified, platform/licensing notices correct, client portal link preserved; no vendor request/download on page load |
| Existing quotation/booking | Full API, fake-SMTP, browser, validation, edit, retry, acknowledgement and accessibility regression suites passed |
| Existing estimators | 70 layouts, ten accessibility scans and complete website/CCTV quotation/assessment journeys passed; 27 calculation and 13 invalid-input scenarios passed |
| Existing homepage/performance | 65 layouts, four accessibility scans, preserved routing/themes and lazy loading; no support assets/data on initial homepage load |
| Every public page | 94 route/width checks passed, with no application errors, failed local requests, loaded broken images or overflow |
| Preservation | All 4,018 original anchor occurrences remain. All 106 portal/auth files match their pre-change hashes. Root `.htaccess` unchanged |

New support API tests captured ten local SMTP DATA messages, including the deliberate uncertain-send case. Browser journeys captured five. All used a private fake-SMTP fixture; **no live mail was sent and no inbox receipt is claimed**. The existing external Apollo tracker produced two recorded localhost warnings; it was preserved. Device checks use Edge/Chromium emulation, not physical iPhones or Safari. No new Lighthouse or field Core Web Vitals scores are claimed.

## Files and settings

The exact file list is **`support-changes.json`**; machine-readable evidence is **`support-tests.json`**. Main new files are:

- `remote-support/index.html`
- `assets/remote-support.css`, `assets/remote-support.mjs`
- `chatbot/support.json`, `chatbot/support-server.php`, `chatbot/support-cleanup.php`
- `src/support-software.json`, `scripts/build-support.mjs`
- Support API/browser tests, ZIP packager and these documents.

Modified shared files cover the existing endpoint/transport/config defaults, assistant links, version references, navigation/footer/IT/contact/privacy integration, source build and generated SEO/sitemap state. No pre-existing file was deleted. Source/private settings, tests and reports are excluded from the public ZIP; public support schema and runtime PHP are included. Portal/auth paths and credentials are excluded.

## Deploy and remaining configuration

Follow **`support-deployment.md`** and **`support-security.md`**. Back up the live site, extract the ZIP inside the existing `public_html`, preserve private settings/state/vendor libraries, and configure the five-minute CLI cleanup job before public uploads. Verify hosting PHP extensions, private storage, actual support mailbox receipt, acknowledgements, cache/HTTPS/helper protection and the retained existing flows.

The business still needs to confirm the AnyDesk technician licence before enabling its button. UltraViewer's basic commercial use is permitted by its official vendor, and its Windows download is enabled. Staff must obtain separate informed consent for every remote session; form submission never grants access or promises a response deadline. PDF validation is conservative and is not antivirus scanning. Received mailbox copies require normal business retention/security handling after temporary website copies are deleted.
