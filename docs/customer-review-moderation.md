# Private customer review moderation and publication

Initial state on 19 October 2026: **zero approved/public reviews**, no confirmed Google review URL and no approved review-record/mailbox retention period. Existing portfolio permission does not authorise a customer quote. The 15 unsupported legacy testimonial cards are not an approved review source.

## Responsibility and access

The private sales mailbox is the email-based moderation queue. A submission remains unpublished when SMTP accepts it. This tooling adds a deliberate **local staff process**, not a website dashboard, CMS, portal feature or database. Only staff already authorised to access the mailbox, private filesystem and release process may use it. A `--operator` label records who performed an action; it is **audit metadata, not authentication**. Access is enforced by the operating system and normal release permissions. Do not give customers access to this tool or its files.

Do not upload `scripts/review-moderation.mjs`, source inputs, evidence, `reviews.json`, documentation or backups to `public_html`. The public release must contain only generated public HTML/assets and the required enquiry runtime. Neither the backend nor the browser can approve a review.

Choose a dedicated directory **outside this repository and every served document root**, for example `C:\Users\admin\.codex\private\fcg-review-moderation`. Never put it in `src`, `assets`, `public_html`, a shared/network folder or a web-accessible backup. The CLI rejects paths inside the repository and symbolic-link paths. On Unix it requires directory mode `0700` and file mode `0600`. On Windows, where POSIX bits are not sufficient, it protects the directory DACL and grants access only to the current Windows user and SYSTEM. Windows inputs may inherit those same restricted permissions. Provision separate authorised-user access through a reviewed company process before changing this model; do not weaken permissions to make a build work.

Initialise the dedicated private authority:

```powershell
node scripts/review-moderation.mjs init --store C:/Users/admin/.codex/private/fcg-review-moderation --operator "Authorised staff label"
```

The command creates only the private directory and `reviews.json`. It does not publish a review. Full feedback/contact information lives in the sales mailbox and, **only after explicit staff import**, this private moderation file. Treat both as confidential. The store is not part of the public source or deployment package.

## Import an actual queue message

Inspect the message in the company mailbox. Confirm its source and record its private message identifier or a useful private queue reference in `sourceEvidence`; do not copy credentials or confidential invoices into notes. Save an import JSON **inside the protected directory**, using a local editor. Do not put customer contact details, quotations or evidence in shell command arguments, public files or test fixtures.

Import shape (placeholders only, not a real testimonial):

```json
{
  "reference": "FCG-REV-2026-REFERENCE_FROM_THE_ACTUAL_EMAIL",
  "submittedAt": "2026-10-19T09:00:00.000Z",
  "sourceEvidence": "Actual private mailbox message identifier / consent evidence",
  "submission": {
    "version": 1,
    "name": "Actual private reviewer name",
    "company": "",
    "email": "actual-reviewer-address",
    "phone": "",
    "service": "website",
    "projectReference": "",
    "review": "Exact actual review text, at least twenty characters.",
    "contactConsent": true,
    "publicationConsent": false,
    "display": {"mode": "first", "showCompany": false, "logoRequested": false},
    "acknowledgement": false
  }
}
```

Copy the original customer-selected consent values and display preferences faithfully; do not set consent to true simply to enable publication. Optional fields are the reviewer-provided integer `rating` (1–5), `serviceDate` (`YYYY-MM`) and `recommend` (`yes`, `no`, `prefer_not_say`). Leave a missing rating absent; never fill in five stars. Services are `website`, `it`, `security`, `networking`, `hosting`, `voip`, `digital`, `other`, matching `chatbot/review.json`.

```powershell
node scripts/review-moderation.mjs import --store C:/Users/admin/.codex/private/fcg-review-moderation --operator "Authorised staff label" --input C:/Users/admin/.codex/private/fcg-review-moderation/import.json
```

The CLI returns a random **private record id** for subsequent commands. It rejects an already imported submission reference. A separate unrelated random `publicId` is used in generated public content; the customer reference is never exported. Inspect private `reviews.json` with an authorised local editor as needed. Do not print the full file into build logs or attach it to the implementation report.

## Verification and state transitions

Supported states are `submitted`, `pending_verification`, `verified`, `approved`, `rejected`, `withdrawn`. Completing the public form does not verify an identity or relationship. Staff approval does not automatically publish a record.

1. Move a genuine imported message to `pending_verification`.
2. Separately check an appropriate customer relationship, authorised business/project record, customer confirmation or separately confirmed email address. Record a concise private evidence description, confirming the actual customer relationship as appropriate. Do not publish the evidence.
3. Record `verified` using the private evidence JSON.
4. Check the exact text and field-specific publication consent. Obtain separate customer authorisation where absent. Editing spelling or meaning is not permitted without approval of the **exact revised text**.
5. Record an explicit staff `approved` decision with its date and evidence/reason.
6. Run the separate `publish` command, rebuild, review the generated output and obtain release approval before deployment.

Example commands, using the real private id returned by import:

```powershell
node scripts/review-moderation.mjs transition --store C:/Users/admin/.codex/private/fcg-review-moderation --operator "Authorised staff label" --id PRIVATE_RECORD_ID --state pending_verification
node scripts/review-moderation.mjs transition --store C:/Users/admin/.codex/private/fcg-review-moderation --operator "Authorised staff label" --id PRIVATE_RECORD_ID --state verified --input C:/Users/admin/.codex/private/fcg-review-moderation/verification.json
```

`verification.json`:

```json
{
  "evidence": [
    {"type": "customer_confirmation", "evidence": "Actual separately confirmed customer relationship and private evidence reference"}
  ]
}
```

Allowed evidence types: `customer_relationship`, `project_reference`, `authorised_business_record`, `email_confirmation`, `customer_confirmation`. Staff must choose appropriate evidence; a label alone does not establish authenticity. Each transition records the current time and staff label; evidence may include its actual ISO timestamp as `at`.

The original explicit publication checkbox authorises only the original exact text and selected public details. Where more authorisation is needed, record a genuine later customer approval in a protected JSON input:

```json
{
  "granted": true,
  "text": "Exact review text that the customer approved for publication.",
  "display": {"mode": "first", "showCompany": false, "logoRequested": false},
  "evidence": "Actual private record of the customer's approval of this exact text and selected details"
}
```

```powershell
node scripts/review-moderation.mjs consent --store C:/Users/admin/.codex/private/fcg-review-moderation --operator "Authorised staff label" --id PRIVATE_RECORD_ID --input C:/Users/admin/.codex/private/fcg-review-moderation/consent.json
```

Every consent/text change clears previous staff approval/publication and requires renewed approval. Rejected and withdrawn states do not become approved just because new consent is recorded. After withdrawal, fresh verification and consent are required before any later approval.

Public modes are full name, first name, company name or anonymous. Additional company publication follows `showCompany`. Company mode requires a supplied company and company-publication permission. Anonymous mode cannot expose a company, logo or project connection. Private email/phone/project reference, evidence, moderation notes, recommendation response, service date and queue reference never enter the public projection.

A requested logo is **not permission**. A later consent record can include `logoAuthorised: true` and `logo: {src, alt, sha256, at, operator, evidence}` only with genuine independent company/logo authorisation and company-publication consent. The approved local asset must exist under `/assets/client-review-logos/`, use PNG/JPEG/WebP, match its recorded SHA-256 and have accurate authorised alternative text. External logo URLs, SVGs, changing assets or implied logo permission fail validation. A `projectSlug` also requires explicit customer authorisation and must match an existing client project; the in-house FCG Cloud project is not accepted as a customer connection.

Approval input:

```json
{"reason": "Actual staff publication decision after verification, exact text and public-detail consent checks"}
```

```powershell
node scripts/review-moderation.mjs transition --store C:/Users/admin/.codex/private/fcg-review-moderation --operator "Authorised staff label" --id PRIVATE_RECORD_ID --state approved --input C:/Users/admin/.codex/private/fcg-review-moderation/approval.json
```

A rejected decision requires `reasonCode` of `spam`, `abuse`, `privacy`, `fraud` or `duplicate`, plus a specific documented `reason`. Do not reject or suppress genuine criticism merely because the rating or recommendation is negative. The automated tests explicitly allow an authentic one-star review through verification and approval. Pending/verified/rejected/withdrawn records never appear in public output.

## Explicit publication, stale output and withdrawal

```powershell
$env:FCG_REVIEWS_PRIVATE_STORE = 'C:/Users/admin/.codex/private/fcg-review-moderation'
node scripts/review-moderation.mjs publish --store C:/Users/admin/.codex/private/fcg-review-moderation --operator "Authorised staff label"
npm.cmd run build
```

`publish` writes an allowlisted projection to `src/client-reviews-public.json`. It does not deploy. A nonempty build must load the explicit private authority via `FCG_REVIEWS_PRIVATE_STORE` and reproduce **exactly the same approved projection**. Manually editing public JSON, adding fake approval flags, changing text/ratings/identity, using a different store or trying to retain withdrawn output makes the build fail closed. With the initial empty public source, no customer store is required. Keep the private authority available to future authorised builds of nonempty reviews; never copy it into a public build context to bypass this gate.

Each mutating command holds an exclusive `.moderation.lock` for its **entire** read/validate/update/atomic-write operation, including publication. A concurrent command fails without changing records; retry it after the first command completes. An interrupted process can leave a lock behind. The tool never steals an outstanding lock based on age or PID. An authorised administrator must first confirm no staff operation is running, inspect the protected store and any interrupted projection for consistency, preserve a private backup and deliberately recover the interrupted transaction before removing a stale lock. Re-run publication/build checks after recovery. Do not delete a lock just to make a command proceed.

Public fields are only `publicId`, exact approved `text`, permitted `displayName`/optional `company`, service id/label, source attribution, submission date, optional customer-provided rating, verified flag, approval date and separately authorised optional project/logo. There is no invented Review/AggregateRating value or automatic Google import.

To withdraw, save the actual request/reason in a private JSON input such as `{"reason":"Actual verified customer withdrawal request and private reference"}`:

```powershell
node scripts/review-moderation.mjs withdraw --store C:/Users/admin/.codex/private/fcg-review-moderation --operator "Authorised staff label" --id PRIVATE_RECORD_ID --input C:/Users/admin/.codex/private/fcg-review-moderation/withdrawal.json
node scripts/review-moderation.mjs publish --store C:/Users/admin/.codex/private/fcg-review-moderation --operator "Authorised staff label"
npm.cmd run build
```

Withdrawal changes the private authority first. Until `publish` regenerates the public projection, the stale public source is rejected by a build. Actual removal from the live website requires the new generated page/preview to be deployed and relevant caches refreshed. **Local withdrawal alone cannot erase an already deployed page, sent email, cache or backup.** Review urgent removals promptly, and avoid restoring withdrawn reviews during rollback.

## Google review link and retention

No Google CTA is enabled initially. A Google search result URL is not an official review link. A later authorised staff `verify-google` action can read a protected JSON `{url, evidence, at}` and update the exact configured URL only after staff verifies the actual FCG Business Profile destination. Supported forms are official HTTPS `g.page/r/.../review` and `search.google.com/local/writereview?placeid=...`. The build matches the public setting to that private evidence; a fabricated `verified: true` in settings is insufficient. No scraping, automatic import, star-rating polling or paid API is introduced.

The company has not approved full review/mailbox retention. `src/client-reviews-settings.json` therefore leaves `retentionPolicy.approved` false and `days` null. Do not invent a period or claim automatic deletion of sales messages/moderation evidence. Temporary web-session and hashed receipt lifetimes are separate technical controls described in the runtime documentation. Company approval must define retention, lawful handling, withdrawal/correction response, mailbox/private-file deletion and backup access before operational sign-off. Use sales@futurecreativegroup.co.za for correction/withdrawal requests; check identity privately and keep published personal details minimal.

## Verification

Run `node scripts/test-review-moderation.mjs`. Tests use only temporary synthetic records outside the repository, enforce private permissions, and remove their guarded fixture directory afterwards. They cover state gating, identity/consent rules, exact-text approval, negative feedback, rejected/withdrawn exclusion, private-data projection, OS permissions, duplicate import, forged/stale public sources and Google destination gating. They do not send mail, create real moderation records, invoke a full website build, publish testimonials or act on production.
