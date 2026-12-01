# Smart quotation system - 16 October 2026

The existing homepage form and FCG Virtual Assistant now share one versioned quotation schema, PHP validator, review token, SMTP mailer, duplicate protection and success result. This is an enquiry system: it does not generate final prices, invoices or a CRM record.

## Customer flow

1. Open an existing Get a Quotation button or `/#quote-form`. Select a main service and optional additional services.
2. Answer the relevant project questions, then provide contact details. Company, budget and timeline are optional. Installation services require a location. File upload is deliberately disabled; the team can arrange secure sharing.
3. Review the complete server-validated summary. Edit Details returns to the populated form. Cancel preserves entered details. Nothing is emailed until Submit Quotation Request is pressed.
4. A successful SMTP acceptance displays the enquiry reference and confirmation. Definite rejection preserves the details and offers Retry submission. An uncertain response offers Check submission status and contact alternatives.

The assistant can capture several facts from one message, such as a new company website, five pages and business email. It asks missing required project questions, shows a brief and opens the same editable form. On another public page, only the structured brief is carried in tab-scoped sessionStorage, consumed on arrival and rejected after 30 minutes. Personal information never goes into the URL. The full transcript is not emailed. English is implemented; isiZulu/Sepedi remain honest English fallbacks with preferred language forwarded to sales.

Technical Support, Accounts / Payments, Administration and General Enquiry retain their existing FormSubmit routes. The portal and its data/configuration are untouched. Quotation enhancement requires JavaScript; contact and WhatsApp links remain available.

## Shared implementation

| File | Responsibility |
| --- | --- |
| `chatbot/quotation.json` | Version 2 common field rules, 13 verified service categories, dynamic questions, privacy text and disabled-upload notice |
| `chatbot/quotation.mjs` | Allowlisted drafts, conversation extraction, missing-question logic, tab handover and shared HTTP client |
| `assets/quotation-form.mjs` / `.css` | Progressive enhancement of the original homepage form, accessible steps, review/edit/cancel/retry/result |
| `assets/enquiry.js` | Existing department routing and quotation initialization |
| `chatbot/widget.mjs` | Assistant guided capture and handover to the shared form |
| `chatbot/api.php` | Session, CSRF, rate limits, review/submit/status and locked duplicate reservations |
| `chatbot/quotation-server.php` | Schema validation, legacy cached-client adapter, escaped HTML/plain-text email and SMTP acceptance classification |
| `chatbot/server.php` | Private configuration, locking and hash-only persistent state |
| `scripts/test-quotation.mjs` | Synthetic API, SMTP and browser regression suite, called by `test-chatbot.mjs` |

Published service categories include website development, IT, CCTV, alarms, access control, networking, hosting, business email, VoIP, graphic design, digital marketing and software. Other Services is an availability enquiry, not a promise to supply unverified services. Questions and labels are defined in the JSON; browser and server read that same file. PHP enforces validation even if browser validation is bypassed.

The email recipient is fixed as `sales@futurecreativegroup.co.za`. Subject: `NEW QUOTATION REQUEST | [SERVICE] | [NAME]`. Sender must be an approved company mailbox; Reply-To is the validated customer email. Both HTML and plain text contain the reference, Johannesburg timestamp, source, contact details, requirements, budget/timeline, selected services and answers. Assistant enquiries add a structured conversation summary. HTML is escaped; header injection is rejected. No marketing opt-in is created.

References use `FCG-ENQ-YEAR-` plus 128 cryptographically random bits. They are reserved under the state-file lock and reused for retries and duplicate submissions. They are displayed only after the SMTP server accepts the message. SMTP acceptance does not prove inbox delivery. Identical canonical details deduplicate across both entry points for 24 hours; source and language do not alter that identity. Different edited content is a new enquiry. Up to three explicit attempts are allowed after a known pre-acceptance failure. Ambiguous acceptance is never resent automatically. Multiple PHP workers must use the same persistent, reliably locked private state directory.

Protections include HTTPS in production, same-origin checks, strict HttpOnly session cookies, CSRF, confirmation bound to reviewed data, honeypot, minimum form time, size limits, allowlists, rate limits and escaped output. Rate records expire after one hour; deduplication after 24 hours, pruned on later access. State stores keyed fingerprints, references and status, not contact data or full requests. SMTP secrets stay outside the public directory. Files/multipart requests are rejected; enabling attachments requires a separate secure storage/scanning implementation, not just changing the JSON flag.

## DirectAdmin deployment

Use `fcg-smart-quotation-update-2026-10-16.zip` from the hosting-upload folder. It is an update for the existing uploaded website, not a replacement portal installation.

1. Back up the current public site with DirectAdmin before overwriting files. Keep the private SMTP configuration and active duplicate state.
2. Upload the ZIP into the domain's `public_html`, then extract it there. Its root contains `index.html`, `assets`, `chatbot` and the updated public page folders; do not nest it in another folder. Overwrite corresponding public files. This archive contains no portal files or credentials.
3. Keep the existing `fcgportal/vendor/autoload.php` PHPMailer installation. A separate Composer autoloader can instead be specified in private configuration.
4. Upload the prepared private `fcg-assistant.php` into `domains/futurecreativegroup.co.za/private/`, beside `public_html`. Alternatively create or retain that file manually. Copy the placeholder keys from `chatbot/config.example.php`, use the verified SMTP host `mail.futurecreativegroup.co.za`, port `465`, encryption `ssl`, username/sender `sales@futurecreativegroup.co.za` and the mailbox password, and add `'storage' => __DIR__ . '/fcg-assistant-state'`. Restrict access to the hosting PHP user. Do not put credentials or state inside `public_html`. An explicit `FCG_ASSISTANT_CONFIG` environment path takes precedence.
5. Confirm PHP 8+, sessions, JSON, OpenSSL, outbound encrypted SMTP and writable private storage. Use the provider's confirmed TLS/587 or SSL/465 settings. If PHP cannot read the sibling private directory, ask the host to allow it. Do not disable TLS certificate checks. Never enable `FCG_ASSISTANT_TEST` in production.
6. Purge caches for changed HTML, `/assets/enquiry.js`, `/assets/quotation-form.*` and `/chatbot/*`. Apache helper-deny/MIME rules are in `chatbot/.htaccess`; Nginx requires equivalent rules. `assets/.htaccess` supplies the module MIME type for the new form. Apply no older assistant/setup ZIP after this update.
7. Reload the homepage, complete a manual multi-service enquiry and an assistant-prefilled enquiry, edit a value before confirmation, and verify the sales mailbox receives each once with its displayed reference. Test a non-sales department selection and portal login/navigation. Check a phone-sized screen.

Live SMTP was verified on 16 October 2026 using `mail.futurecreativegroup.co.za:465`, implicit TLS with certificate validation, and the sales mailbox credentials. One clearly labelled synthetic enquiry was accepted and found exactly once in the sales INBOX by a read-only search for reference `FCG-ENQ-2026-E4A5E16C72604EFD0BB60133D954CB34`. No unrelated messages were read and message flags were unchanged. This test ran from the local checkout; uploading the private configuration and verifying the hosting PHP environment remain deployment steps. The ready configuration is stored privately outside this repository and excluded from every public ZIP. Automated regression tests separately use an isolated loopback SMTP fixture with synthetic data. `php scripts/test-chatbot-smtp.php --send` is an optional explicitly invoked real-mail check on the server; keep this developer script outside the public root if copied there.

## Maintenance and rollback

Edit `chatbot/quotation.json` for approved questions/services and `chatbot/knowledge/` for existing assistant content. Keep stable IDs when possible. Verify service changes against published company sources. Run PHP syntax checks, `node scripts/check-homepage.mjs`, `node scripts/check-portfolio.mjs` and `node scripts/test-chatbot.mjs`. Browser tests additionally require Playwright and optionally Axe via the documented environment paths in `virtual-assistant.md`.

Before this change a public-only local backup and file-hash manifest were saved outside the website at `C:/Users/admin/.codex/tmp/fcg-smart-quotation/before.zip` and `before-hashes.json`. For a deployed rollback restore the complete matching public backup, not just one script, and purge caches. Preserve private SMTP configuration and active state for at least 24 hours; deleting that state can permit duplicate mail. The old assistant-only rollback instructions do not undo this shared form update.
