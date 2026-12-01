# DirectAdmin estimator update

Upload **`fcg-price-estimator-update-2026-10-17.zip`** to the existing site's `public_html`. This is a cumulative public website update for the existing installation. The portal, vendor libraries already used by PHPMailer, private SMTP configuration and existing enquiry state must remain on hosting. There is no Node build, paid API, database migration or SMTP setup change required on hosting.

1. In DirectAdmin, back up the current live public website and keep its root `.htaccess`. Keep this backup outside `public_html` or download it. Retain the existing private configuration and active duplicate state.
2. Upload the ZIP **inside `public_html`** and extract there. `index.html`, `price-estimator/`, `assets/` and `chatbot/` must be directly under `public_html`, with no extra parent directory.
3. Overwrite matching public files as one update. Do not delete unrelated files or the existing `portal/`, `fcgportal/` or `auth/` directories. They are excluded from the ZIP. The private mailbox password is also excluded. Keep the existing PHPMailer vendor installation, private settings and writable private enquiry-state directory.
4. The root `.htaccess` is unchanged from the earlier performance release. Preserve live DirectAdmin PHP-handler/hosting directives when merging it. Apply the updated `chatbot/.htaccess`, which also protects the new estimator helper PHP file. PHP helpers must not be directly downloadable. Keep HTTPS and the existing API `no-store` policy.
5. Purge affected public website cache and refresh in a new/private browser session. Updated runtime scripts use `20261017-est1`; styles retain content-hashed bundles. Do not cache API/session responses or purge unrelated services.
6. Open `/price-estimator/` and test both calculators on phone and desktop. Check Services navigation, Pricing, relevant package/service links, assistant calculator links and the existing quotation/booking buttons.
7. Submit clearly labelled internal website and CCTV test enquiries using the **review and confirmation** flow. Verify the displayed reference against one received email per enquiry at the sales mailbox. Check the full configuration, amounts, unknown-price items and source. Then test one assessment request and the optional customer acknowledgement. Cancel any test appointment request with your staff; no appointment is automatically booked.
8. Check browser console/network errors, asset 200 responses, canonical metadata and `/sitemap.xml`. Check the existing client portal independently without changing it. Delete the uploaded ZIP from the public web directory after extraction.

Local tests use a fake SMTP fixture. **Production deployment, hosted PHP behaviour and sales-inbox receipt have not been verified by this implementation.** The existing mailbox settings were preserved. No message from these new estimator tests was sent through live SMTP.

## Rollback

Restore the matching public files together from the pre-upload live backup, including HTML, JavaScript, styles, `chatbot/` public runtime files and sitemap; then purge affected public cache. Remove only the newly added `price-estimator/` route and new estimator runtime files if returning fully to the earlier release. Preserve all portal/customer files, private SMTP settings, vendor libraries and active enquiry duplicate state. Do not restore old private state or roll back only one module in a dependency chain.

A separate pre-implementation local snapshot is retained at `C:/Users/admin/.codex/tmp/fcg-estimator-20261017/before.zip`; it is not a substitute for backing up the actual live server. The release includes a SHA-256 checksum and file manifest alongside the ZIP for integrity checks. Do not upload the manifest, reports or documentation into the public website.
