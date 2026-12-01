# Consultation and site assessment booking requests

Implemented on 16 October 2026. New route: `/book-consultation/`. The page uses the current website theme, navigation, footer and verified service definitions. It requests appointments; it does not reserve availability or confirm appointments. No paid booking service, CRM, dashboard or portal change is involved.

## Customer workflow

Choose Book a Consultation or Request a Site Assessment. The form supports Online Consultation, Telephone Consultation, On-Site Assessment, Technical Site Survey and Project Discussion. Customers can select multiple verified services, describe requirements, provide contact details, and choose a preferred date, time period and optional alternative date.

Online consultations ask for a preferred meeting method. On-site visits require a province, city and site address. Assessments ask for a property type; technical surveys ask for infrastructure and existing equipment. Remote requests do not submit hidden site-address answers. All phone numbers are validated, including the reachable number for telephone consultations.

Dates are interpreted in Africa/Johannesburg. Today and future dates are permitted; past and impossible dates are rejected on the server. No company lead-time, working-day, holiday or advance-booking rule was supplied, so no additional availability restriction is invented. Morning, Afternoon and Flexible are preferences. The team confirms dates, location, scope and any assessment fees.

Review Booking Request shows the validated summary without sending email. Submit Booking Request explicitly confirms that summary. Edit Details and Cancel preserve form contents. After SMTP acceptance, the status is Request Received and the customer sees a unique `FCG-BKG-YEAR-` reference. The reference uses 128 cryptographically random bits reserved under a filesystem lock and does not disclose customer information.

Visitors can opt into an email acknowledgement. It is sent only after the sales message is accepted. A failed acknowledgement does not fail the booking or resend the sales email. The acknowledgement remains a request receipt; it makes no promise of an appointment or marketing subscription. A private `booking_acknowledgement => false` configuration setting, or `FCG_BOOKING_ACKNOWLEDGEMENT=0`, disables customer acknowledgements.

The verified service list is shared with the quotation system. Gate motor and fibre installation are not confirmed published services in the inspected repository. Those requests can be described under Other / Availability Enquiry for the team to review. The interface does not promise their supply.

## Website and assistant integration

Book a Consultation is available in the desktop Services dropdown and mobile Services menu. The contact page and service-detail pages include a booking link. Existing site assessment/inspection links open the assessment form. Existing Get a Quotation actions remain available, and quotation success includes a consultation link. The homepage retains its existing eight sections.

The assistant recognizes consultation, call, assessment and survey requests. It explains that the team must confirm availability, then offers a booking handover. Previously captured services, relevant requirements, explicit contact details and location can prefill the existing booking page. No automatic submission occurs. The customer can edit every detail and must review and submit there.

Only allowlisted fields are transferred through tab-scoped sessionStorage. The transfer is consumed on arrival and rejected after 30 minutes. Personal details are never added to URL parameters. The optional public `?type=assessment` parameter contains only a booking-type choice. Full chat transcripts are not included in booking emails.

## Shared backend, email and security

Booking requests use the existing `/chatbot/api.php` endpoint with `kind: booking`. Existing quotation requests continue with the original/default kind. Both use the same private SMTP settings, PHPMailer transport, session/CSRF protections, origin checks, HTTPS requirement, body limits, honeypot, minimum form time, rate limits and locked duplicate state. Review tokens for booking and quotation are independent, so reviewing one workflow does not replace the other's review token.

Sales recipient is fixed server-side to `sales@futurecreativegroup.co.za`. Subject: `NEW BOOKING REQUEST | [SERVICE] | [CUSTOMER NAME]`. The company-controlled sender is reused, and Reply-To is the validated customer email. Branded HTML and plain text include the reference, Johannesburg timestamp, request status/source, customer details, dates/time period, relevant site answers, requirements, notes and the instruction to contact the customer about availability and any assessment fees. All HTML is escaped and header injection is rejected. Customer acknowledgements use the company sender and company Reply-To and are addressed only to the validated customer email from the reviewed booking.

Identical canonical bookings deduplicate for 24 hours across sessions and assistant/manual entry. Source, language and acknowledgement preference do not create another booking. Retries after a definite pre-acceptance rejection retain the reserved reference, with a maximum of three explicit attempts. An ambiguous SMTP disconnect offers status checking and contact alternatives, with no automatic resend. Changing the reviewed booking creates a different enquiry; users with unresolved send status are told to check with the team first. SMTP acceptance alone cannot establish inbox receipt.

Persistent private state holds keyed fingerprints, references, statuses and counters, not customer contact details, addresses, requirements or a database of appointments. Rate records expire after one hour and duplicate records after 24 hours, purged on later access. Reviews expire after 30 minutes. All PHP workers must share the same stable private storage directory with reliable locking. Do not delete active state when updating the website. Mailbox retention and hosting session lifetime remain controlled by their respective administrators.

## DirectAdmin installation

1. Back up the existing public website and preserve the private configuration/state directory.
2. Upload `fcg-booking-update-2026-10-16.zip` into the domain's `public_html` and extract it there, overwriting matching public files. The ZIP root contains `book-consultation`, `assets`, `chatbot`, updated public pages and the sitemap. This is a cumulative quotation/booking update for the current website. Do not nest the files under an extra ZIP-name folder or apply an older assistant/quotation ZIP afterwards.
3. Retain the existing `domains/futurecreativegroup.co.za/private/fcg-assistant.php` beside `public_html`. The existing verified host is `mail.futurecreativegroup.co.za`, port 465, encryption `ssl`, with the sales mailbox as username/sender. No new password entry is required if that file is already installed. Credentials are excluded from the public repository and ZIP.
4. Retain `fcgportal/vendor/autoload.php` or configure a separate PHPMailer autoloader privately. PHP 8+, sessions, JSON, OpenSSL, encrypted outbound SMTP and writable private storage are required. The portal bootstrap and portal private records are never loaded.
5. Retain `assets/.htaccess` for JavaScript-module MIME and `chatbot/.htaccess` for helper denial/MIME rules. Nginx requires equivalent rules. Confirm HTTPS is visible to PHP and do not disable certificate validation.
6. Purge caches for changed HTML, `/assets/site-polish.js`, `/assets/enquiry.js`, `/assets/quotation-form.mjs`, `/assets/booking-form.*` and `/chatbot/*`. Reload `/book-consultation/`, submit a clearly labelled internal test, and verify its reference and emails. Also check a quotation, a non-sales department route, mobile navigation and portal access.

The booking page has not been uploaded to hosting by the agent. Hosted PHP submission remains a deployment smoke test. The last attempt to access the existing hosted endpoint from this environment was blocked by Cloudflare 403/1010; no protection was disabled or bypassed. Local development and real SMTP verification do not establish that the hosted PHP environment is configured correctly.

## Verification

- All five request types, multiple services, today/future dates, past/impossible date rejection, alternative date validation and dynamic site/meeting requirements.
- Confirmation binding, separate quotation and booking review tokens, CSRF/honeypot/rate limits, email/header/HTML safety, hash-only storage, stable references and duplicate suppression.
- Sales rejection and safe retry, uncertain SMTP acceptance suppression, acknowledgement opt-out and acknowledgement failure independent of sales.
- Browser review/edit/cancel/submit, request cards after success, invalid email/past-date handling, assistant CCTV/location prefill and editing, uncertain-send status UI, 320/390/768/1440 layouts and automated dark/light/review accessibility checks.
- Android Pixel 7 and iPhone 13 emulation, including date entry and assessment address visibility. Physical devices and native iOS Safari were not tested.
- Existing quotation/assistant suite passed. Existing homepage and portfolio checks passed, with 65 homepage layouts, 35 portfolio layouts and eight accessibility scans. PHP diagnostics were clean.

The live booking SMTP test used the local PHP endpoint and the real sales SMTP account. Exactly one sales message and one customer acknowledgement were verified in the sales INBOX for reference `FCG-BKG-2026-DFA0FE3E1C6A3C0CEB6140095C30FE70`. Both messages intentionally targeted the sales mailbox using synthetic internal test details. Repeating the confirmed submission returned the same reference without sending either again. Verification was a read-only IMAP search for that reference and subject headers of matching test messages; message flags and unrelated messages were unchanged.

Run syntax/static checks and the booking suite from the repository root:

```text
php -l chatbot/api.php
php -l chatbot/booking-server.php
node scripts/check-homepage.mjs
node scripts/check-portfolio.mjs
node scripts/test-booking.mjs
node scripts/test-chatbot.mjs
```

For browser coverage set `PLAYWRIGHT_MODULE` to an installed Playwright package, `AXE_MODULE` to `@axe-core/playwright` and optionally `PORTFOLIO_BROWSER_CHANNEL` (default msedge). `BOOKING_QA_DIR` controls booking test output. These are development tools; production needs no Node process. The test suite uses isolated loopback SMTP and never sends internet email. `scripts/test-booking-smtp.mjs --send` is an explicitly invoked real-email check requiring `FCG_ASSISTANT_CONFIG` outside the public root; it sends only labelled synthetic test messages to sales. Keep developer scripts outside `public_html` if copied to hosting.

## Maintenance and rollback

`chatbot/booking.json` defines booking fields, labels, privacy text and request notice. The service IDs come from `chatbot/quotation.json`; keep those IDs stable. `scripts/build-booking.mjs` builds the page and reapplies public booking links without touching portal/auth files. The homepage builder calls it after rebuilding, so regeneration preserves the booking integration.

A public backup and complete pre-change hash manifest are outside the site at `C:/Users/admin/.codex/tmp/fcg-booking-20261016/before.zip` and `before-hashes.json`. Restore the complete matching public backup for rollback and purge caches. Preserve private SMTP settings and active duplicate state for at least 24 hours. Remove the new booking page/assets only after the old public code is restored, because the new shared backend includes the booking helper.

See [changed files](booking-changes.md) and [verification report](booking-qa.json).
