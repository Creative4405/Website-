# DirectAdmin Remote IT Support update — 17 October 2026

The new route is **`/remote-support/`**. Use the cumulative `fcg-remote-support-update-2026-10-17.zip` in the existing `public_html`. This release includes the preceding estimators, SEO and performance work. It does not include or replace the client portal, private settings, active enquiry state or existing PHPMailer vendor installation.

## Upload

1. Back up the current live public files in DirectAdmin, including the live root `.htaccess`. Keep the backup outside `public_html` or download it. Preserve private settings and active duplicate state.
2. Upload and extract the ZIP **inside the existing `public_html`**, overwriting matching public files together. `index.html`, `remote-support/`, `assets/` and `chatbot/` belong directly in `public_html`, without another parent folder. Keep unrelated files and the existing `portal/`, `fcgportal/`, `auth/` and vendor libraries.
3. Preserve DirectAdmin PHP-handler directives in the live root `.htaccess`; the release's root file is unchanged. Apply the updated `chatbot/.htaccess`, which denies direct access to helper/config/cleanup PHP files. Keep HTTPS and the API's `Cache-Control: no-store` policy. Do not cache session, upload or submission responses.
4. Purge affected public website caches and refresh a private browser window. Runtime entry references use `20261017-rs1`; generated styles use content hashes. No Cloudflare, DNS, mailbox credentials or SMTP settings were changed by this implementation.
5. Ensure the existing PHP environment supports PHP 8.1+ with Fileinfo, GD and zlib for the validated attachment workflow; this implementation was tested with PHP 8.4.24. Ensure PHP upload temporary storage is private. Existing private enquiry storage must be writable; the application creates a `support-uploads` subdirectory there with private permissions. Do not put uploads in `public_html`.
6. Configure the cleanup job below before accepting public uploads. Then run the hosting smoke checks and delete the uploaded ZIP from the public directory.

## Support mailbox and limits

The default recipient is **`support@futurecreativegroup.co.za`**, already published on the website's Technical Support contact page and existing department form. Its live inbox receipt has not been verified by these tests. A blank private `support_recipient` setting falls back to **`sales@futurecreativegroup.co.za`**. Never put mailbox passwords or private configuration in JavaScript or the public directory.

The existing private PHP configuration can add these keys to its returned array; retain every existing SMTP and storage setting:

```php
'support_recipient' => 'support@futurecreativegroup.co.za',
'support_acknowledgement' => true,
'support_upload_max_bytes' => 2097152,
'support_upload_total_bytes' => 6291456,
'support_upload_max_files' => 3,
'support_upload_retention_minutes' => 30,
```

Alternatively, set `FCG_SUPPORT_RECIPIENT` and `FCG_SUPPORT_ACKNOWLEDGEMENT=0` in the environment when the corresponding private PHP keys are absent. Private PHP keys take precedence. Per-request acknowledgement still requires the customer's checkbox. The recipient is chosen on the server; request data cannot override it. No new support mailbox is automatically created.

The defaults allow three files, 2 MiB each and 6 MiB combined. Effective per-file limits also respect PHP's `upload_max_filesize` and `post_max_size`. Application guardrails cap a configured file at 4 MiB, combined files at 8 MiB, count at five and temporary retention at 5–60 minutes. Lower limits if the actual SMTP provider requires it. Uploads are one file per HTTP request; email attachment encoding adds overhead. There is also a bounded 100 MiB/500-file private staging quota and an upload rate limit. Keep existing enquiry storage and duplicate records unchanged.

## Scheduled deletion

The application deletes staged attachments after support-email acceptance or explicit removal. It refuses expired attachments. Upload activity also removes expired staged files. To remove expired files during quiet periods, add a DirectAdmin cron job **every five minutes** using the correct hosting PHP binary and absolute paths:

```text
*/5 * * * * FCG_ASSISTANT_CONFIG='/absolute/private/fcg-assistant.php' /absolute/path/to/php '/absolute/path/to/public_html/chatbot/support-cleanup.php' >/dev/null 2>&1
```

Replace the placeholders with your actual existing private configuration, PHP binary and domain paths. Do not paste credentials into a cron command. If the established sibling `private/fcg-assistant.php` path is used, the environment variable is optional. Run the command once manually and confirm its non-sensitive JSON count result before scheduling it. The script works only through PHP CLI and cannot be triggered over HTTP. It removes only matching staged files inside the verified private upload directory. A five-minute schedule means expired data can remain physically present for up to the cleanup interval after its application expiry.

## Approved software

The company approved **AnyDesk and UltraViewer** during this request. Official download destinations were checked on 17 October 2026:

- UltraViewer: `https://www.ultraviewer.net/en/download.html`. Enabled; the official vendor permits free commercial use of the basic Windows version. No macOS/mobile support is claimed.
- AnyDesk: `https://anydesk.com/en/downloads`. Company approval is recorded, but the download button remains pending confirmation of FCG's commercial technician licence. Receiving-only customer clients do not need their own licence; the initiating commercial technician does. No licence purchase or subscription was made.

Maintain `src/support-software.json`, then rebuild with `npm.cmd run build`. Set AnyDesk's `licenceConfirmed` to `true` only after business confirmation, and update its pending wording. No licence key belongs in this public-site source. The builder accepts only the verified official vendor domains. Software is not bundled, installed, opened, connected or downloaded automatically. No session credential is requested by the website.

## Hosting smoke checks

- Open `/remote-support/` on desktop and phone, in both themes. Check the Services menu, IT service/contact/footer links and optional client portal link. Check that existing quotation, consultation and estimator flows still work.
- Submit a clearly labelled internal basic request with the acknowledgement option, then a business request with a redacted screenshot and a simple PDF. Review and explicitly confirm. Verify the displayed support references against exactly one received support-team message per request, and the optional customer acknowledgements. These checks are necessary because local fake-SMTP tests do not prove live inbox receipt.
- Check unsupported/oversized files are rejected and required fields validate. Check upload removal and retry preserve the other form values. Verify temporary files are outside the public directory, are removed after acceptance, expire, and are cleaned by the scheduled job. They have no public download route.
- Check the official vendor landing pages and platform notices; do not start remote access as a website test. Confirm every real session separately with the customer, including identity, purpose, scope, software, fees, termination and any recording consent.
- Check browser/PHP errors, asset 200 responses, `/sitemap.xml`, canonical URLs, HTTPS and API `no-store`. Keep helper files inaccessible over HTTP. The existing external Apollo tracker may warn on localhost; production behaviour should be reviewed on hosting.

## Rollback

Restore matching public HTML, runtime modules/styles, `chatbot/` code and sitemap together from the pre-upload live backup; purge affected public cache. Remove only the newly added support route/files when fully reverting. Preserve portal/customer files, the existing vendor installation, private SMTP settings and active duplicate state. Keep the cleanup job until any remaining temporary support files have expired and been removed, then remove that job if the feature is retired. Never restore an old duplicate-state file or roll back only one dependent module.

A pre-implementation local snapshot is retained outside the public root at `C:/Users/admin/.codex/tmp/fcg-support-20261017/before.zip`. It is not a substitute for backing up the actual live server.
