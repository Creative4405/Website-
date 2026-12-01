# FCG Virtual Assistant

Implemented in the existing static HTML/CSS/JavaScript website with a separate PHP enquiry endpoint. No AI API, API key, paid email service, new database, CRM or dashboard is required. The assistant describes itself as a rule-based service advisor.

The quotation workflow was upgraded on 16 October 2026. See [Smart quotation implementation and deployment](smart-quotation.md) for the current shared form, schema and hosting update.

## What changed

- `assets/site-polish.js`: a small public-page loader, excluded from `/portal/`, `/fcgportal/` and `/auth/`.
- `chatbot/`: lazy-loaded interface, conversation engine, editable knowledge, PHP validation and PHPMailer submission.
- `scripts/test-chatbot.mjs`: knowledge, browser and HTTP/SMTP integration tests.
- `scripts/test-chatbot-smtp.php`: explicit, synthetic real SMTP acceptance check.

The public pages now load the upgraded enquiry script. The existing homepage form is progressively enhanced; non-sales department routes remain available. Navigation, SEO, project content and all portal files are preserved. The shared loader is included by existing public pages. The standalone thank-you page does not load the assistant.

## Hosting configuration — required before sales email can work

For DirectAdmin's standard `domains/DOMAIN/public_html` layout, the assistant also automatically loads `domains/DOMAIN/private/fcg-assistant.php` if it exists. Create `private` beside `public_html`, not inside it. This avoids needing a custom PHP environment variable. An explicitly set `FCG_ASSISTANT_CONFIG` still takes precedence. Use the private file's `storage` setting as `__DIR__ . '/fcg-assistant-state'` for persistent state. If hosting restricts PHP from reading this sibling directory, ask the host to permit that private path; do not move credentials into the public website.

Non-sales contact enquiries use FormSubmit. Quotation enquiries from the form and assistant use the shared PHP endpoint. The portal has its own SMTP settings stored with portal data. The assistant deliberately does not load that application or read its private data. It reuses only the installed `fcgportal/vendor/autoload.php` PHPMailer library (6.12.0 in this checkout).

Use PHP 8.0 or later with sessions, JSON, OpenSSL, outbound SMTP access and a writable private filesystem directory. Local tests used PHP 8.4.24. No MySQL or SQLite extension is needed.

1. Apply the current smart quotation update ZIP as described in `docs/smart-quotation.md`. It includes the shared form assets, updated public HTML script versions and the complete assistant folder. Keep the existing PHPMailer vendor directory available, or supply a separate Composer autoloader through private configuration.
2. Copy `chatbot/config.example.php` **outside the public document root**, for example `/home/ACCOUNT/private/fcg-assistant.php`. Enter the actual SMTP host, port, username, password and an approved company-controlled sender. Do not use a visitor email as From. The example is intentionally not operational.
3. Set the PHP environment variable `FCG_ASSISTANT_CONFIG` to that private file's absolute path using the hosting control panel/PHP configuration. Restrict file permissions to the website's PHP user. Configuration files inside the website root are rejected.
4. Alternatively set `FCG_ASSISTANT_SMTP_HOST`, `FCG_ASSISTANT_SMTP_PORT`, `FCG_ASSISTANT_SMTP_USER`, `FCG_ASSISTANT_SMTP_PASSWORD`, `FCG_ASSISTANT_SMTP_ENCRYPTION` (`tls` on port 587 or `ssl` on 465), and `FCG_ASSISTANT_FROM`. A provider-approved sender on `futurecreativegroup.co.za` or `fcgcloud.co.za` is required. Verify the sender in your mail hosting service; the code's domain check cannot verify mailbox ownership or deliverability.
5. Configure `storage` in the private PHP file to a persistent private directory outside the website root, e.g. `/home/ACCOUNT/private/fcg-assistant-state`. The default is a unique directory under PHP's system temporary directory. A private directory with stable storage is preferable for duplicate protection across restarts and deployments. All PHP workers must share it. Do not put the state file on a filesystem without reliable `flock` locking.
6. Serve the site over HTTPS. Production HTTP requests to the enquiry endpoint are rejected. PHP must see `HTTPS=on`; when TLS terminates at a reverse proxy, configure the trusted web-server/FastCGI HTTPS flag. The endpoint does not trust visitor-supplied forwarding headers.
7. Ensure `.mjs` files are served as JavaScript. `chatbot/.htaccess` supplies the Apache type and blocks direct access to helper/config PHP files; on Nginx configure equivalent MIME and deny rules. Knowledge JSON is intentionally public and must never contain secrets.
8. Run the real SMTP check from the hosting shell with the same environment used by PHP:

   ```text
   php scripts/test-chatbot-smtp.php --send
   ```

   This explicitly sends one **internal synthetic test**, addressed only to `sales@futurecreativegroup.co.za`, with the company sales address as Reply-To. The CLI reports SMTP acceptance only after PHPMailer succeeds. Check the sales mailbox separately to establish inbox delivery. If the hosting environment differs between CLI and PHP-FPM, also test one browser enquiry after deployment.

Updated 16 October 2026: the real SMTP check succeeded against `mail.futurecreativegroup.co.za:465` with verified TLS, and a read-only IMAP search found exactly one test message in the sales INBOX for reference `FCG-ENQ-2026-E4A5E16C72604EFD0BB60133D954CB34`. The credentials are in a restricted private file outside the repository and all public ZIPs. This establishes local SMTP acceptance and inbox receipt; the private file still needs installation on the hosting account before the hosted form can use it.

The recipient is fixed in server code as `sales@futurecreativegroup.co.za`. The browser cannot override recipient, SMTP host, From or email headers. Do not set `FCG_ASSISTANT_TEST` in production; it exists only for a loopback SMTP fixture and loopback HTTP clients.

## Editing knowledge without a build

Edit UTF-8 JSON in `chatbot/knowledge/`, then reload the website. Files are fetched on first opening with cache revalidation. Existing open conversations keep their loaded snapshot until the page is reloaded.

| File | Content |
| --- | --- |
| `company.json` | Identity, contacts, logo, location, hours, process and evidence |
| `services.json` | Seven service categories, descriptions and follow-up questions |
| `packages.json` | 64 published package/individual-service entries, prices, inclusions, terms and sources |
| `projects.json` | Six verified portfolio records, delivered services, categories and links |
| `faq.json` | Approved FAQ templates and carefully limited unknown-service answers |
| `intents.json` | Question categories and phrases |
| `synonyms.json` | Service vocabulary and paraphrases |
| `languages.json` | Language availability and honest fallback notices |

Each package has `verifiedOn`, `reviewAfter`, `status`, `source`, `price`, `includes` and `terms`. Only `published` entries within their review window are displayed. Verify the original approved source before changing price or extending the review date. Expired prices are withheld and the visitor is offered a quotation. The initial review deadline is **15 January 2027**; this is a maintenance review date, not a promise that prices stay fixed until then. Quotation service IDs, labels and questions are maintained centrally in `chatbot/quotation.json`; run the shared workflow tests after changing them.

All twelve local dedicated package pages were compared against the official live website on 15 October 2026: the package article markup matched. Service, company, FAQ and project information came from the inspected repository and official company content. The runtime does not scrape websites or trust visitor-provided knowledge.

Known source qualifications:

- The older branding service page and dedicated graphic design page quote different prices for some individual designs. Dedicated package prices are used; distinct corporate bundles are retained with their own sources and scope. Responses flag the need to confirm the final quotation.
- General contact hours are Monday–Friday 08:00–17:00. The computer repair page separately lists Monday–Saturday 09:00–19:00. The assistant explains this difference and asks visitors to confirm availability.
- Hosting and business email pricing lives on FCG Cloud; the assistant links there and offers a quote rather than maintaining unverified duplicate prices.
- Unpublished maintenance prices, electric fencing, gate motors, point-to-point links and mobile app delivery are not promised. Specific availability is referred to the team.
- SK View Supplier is an archived portfolio entry. Its external link comes from the approved project source; current live availability is not guaranteed.
- A separate company vision statement and general deposit percentage were not available and are not invented.

`scripts/seed-chatbot-knowledge.py` records the initial extraction method. It refuses to overwrite existing knowledge. It is **not** a runtime scraper, normal build step or a substitute for reviewing new prices.

## Conversation and enquiry behaviour

The engine normalises input, scores service synonyms, recognises intent, uses the current service context, retrieves package/project records and returns short templates with follow-up actions. Ambiguous requests prompt a category choice. Unknown requests offer a sales handover. Simple email, phone and explicit name details already typed can prefill the quotation; visitors still review them.

The existing homepage quotation form has three stages: project requirements, contact details and review. Multiple services can be selected, with questions from one shared schema. The assistant captures relevant requirements, asks only missing required project questions and opens this same form prefilled. Company, budget and timeline are optional. Visitors can edit or cancel before sending. The review is generated from server-validated data. A token binds confirmation to those exact details for 30 minutes; changing data requires a fresh review.

English responses are implemented. Visitors can select isiZulu or Sepedi as their preferred contact language, but **approved translated response templates were not supplied**. The interface explicitly explains English fallback and forwards the requested language to sales. It does not pretend to translate free-form conversations. Native-speaker-approved templates and corresponding intent coverage are still needed for full multilingual conversations.

The header provides close, minimise and restart. Restart clears in-memory details. Chat data is not stored in localStorage or a database. The full conversation is lost on navigation/reload. An explicit cross-page quotation handover temporarily carries only allowlisted draft fields in sessionStorage, consumed on arrival and rejected after 30 minutes; no contact details are added to URLs. Links and buttons are keyboard accessible; Escape closes the panel. The floating launcher sits beside the existing contact control; Shadow DOM isolates the assistant styling. Mobile viewport handling adjusts for the on-screen keyboard.

## Security and retention

- Same-origin JSON endpoint, strict HttpOnly session cookie, server CSRF token, HTTPS requirement, body size and method checks.
- Allowlisted fields, required-field/email/phone validation, length limits, header injection rejection and escaped HTML email. User chat and JSON content are rendered using text nodes.
- Honeypot, minimum form time and per-IP hourly limits: 120 session GETs, 60 POSTs, 20 review attempts and 5 sends. Shared/NAT IPs share limits; trusted reverse-proxy deployments should review the effective client IP configuration before launch.
- One locked state file holds keyed hashes, counters and acceptance states. No names, email addresses, conversation text or requirements are written there. Rate records expire after an hour; duplicate records after 24 hours, purged on the next request. The server session stores only CSRF/start time and a review token/hash/expiry. Hosting controls session-file lifetime.
- Identical canonical enquiries are deduplicated for 24 hours across sessions. A send is reserved before SMTP; subsequent requests do not send again. On a confirmed SMTP acceptance, a repeated request returns the existing acceptance. A definite pre-acceptance rejection offers up to three visitor-initiated attempts with the same reference. A crash, timeout or ambiguous disconnect offers status checking and contact/WhatsApp alternatives without automatically resending. An operator must check unresolved mail status. Arbitrary SMTP cannot provide transactional exactly-once inbox delivery.
- Persistent storage must be writable and reliable. Missing/unusable state storage fails closed. Do not delete active state during mail submission or deploy multiple hosts with separate state stores if cross-host deduplication is required.
- SMTP passwords stay server-side. Transport requires TLS in production; certificate verification is not disabled. SMTP debug output and raw errors are not exposed to visitors or logged with customer data.
- Only reviewed, confirmed enquiry details and a structured summary are emailed. The complete chat transcript is not attached. The sales mailbox's own retention policy applies. No marketing subscription is created.

## Verification and local preview

Run from the repository root:

```text
php -l chatbot/server.php
php -l chatbot/api.php
node scripts/check-homepage.mjs
node scripts/check-portfolio.mjs
node scripts/test-chatbot.mjs
```

The last command starts isolated PHP and SMTP test servers on random loopback ports and shuts them down afterwards. It uses synthetic data and **does not send internet email**. It writes its state and report outside the repository. Set `PLAYWRIGHT_MODULE` to an installed Playwright package path to include browser tests; `PORTFOLIO_BROWSER_CHANNEL` selects the browser (default `msedge`), `AXE_MODULE` optionally selects `@axe-core/playwright`, and `CHATBOT_QA_DIR` controls artifact output. Playwright and Axe are development tools, not production dependencies.

Tested: service paraphrases, company facts, all six projects, current/expired prices, unknown information, all ten quick actions, WhatsApp handover, language fallback, quotation requirements and editing, confirmation binding, SMTP HTML/Reply-To/recipient, acceptance and duplicate suppression, explicit SMTP rejection, ambiguous disconnect, CSRF, malformed fields, honeypot, size/origin/method checks, hash-only state and rate limits. Browser layout coverage: 320, 390, 768 and 1440 pixels; automated assistant WCAG AA scan passed. Actual Android/iPhone hardware and the production hosting mail environment still require deployment smoke tests.

For a local preview, run `php -S 127.0.0.1:8778 -t .` and open `http://127.0.0.1:8778/`. Read-only chat works without SMTP. The quotation endpoint will correctly report failure until mail is configured.

## Rollback

Remove the loader block at the beginning of `assets/site-polish.js` and purge that asset from hosting caches. This removes the assistant without touching site content or the client portal. Preserve the private deduplication state for at least 24 hours if there were recent send attempts.
