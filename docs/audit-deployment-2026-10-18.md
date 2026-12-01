# DirectAdmin — audited public update

The audit update is prepared locally and has not been deployed. Read `FCG_WEBSITE_FULL_AUDIT_REPORT.md` before release. FCG Cloud suspension, actual mailbox receipt, AnyDesk licensing and hosting checks remain outstanding.

## Upload

1. Back up the currently deployed public website and retain the existing private SMTP configuration and hosting PHP handler rules.
2. Use `fcg-audited-public-update-2026-10-18.zip` from `hosting-upload-2026-10-18`. Its root contains `index.html`, `assets/`, `chatbot/` and the existing public routes. Do not upload the repository, audit evidence, source, backups or local test directories.
3. In DirectAdmin File Manager, open the domain's actual `public_html`, upload the ZIP and extract its contents into that directory. Merge matching public files; do not delete or replace `portal/`, `fcgportal/`, `auth/` or any FCG Cloud files. The ZIP excludes them.
4. Ensure hidden `.htaccess` files are included at the website root and inside `chatbot/`. Preserve any live DirectAdmin PHP-handler directives when merging. The audit did not change those repository rules. Confirm the web server honors the nested helper/config restrictions and no-store API policy.
5. Keep the existing PHPMailer autoloader available to the public backend. It is a hosting dependency, not bundled again in this public update. Private configuration remains outside `public_html`; do not copy credentials into JavaScript or a public PHP configuration.
6. Configure the existing CLI support-upload cleanup command at least every five minutes. Use the host's verified PHP CLI binary, full path to `chatbot/support-cleanup.php` and the same private configuration/storage as the website. See the existing `docs/support-deployment.md` for details; HTTP requests to the cleanup endpoint do not schedule cleanup.

If the host supports staged/atomic public releases, use that facility. Otherwise avoid serving a half-extracted update: upload new assets/modules before replacing the HTML entry pages, and use an appropriate quiet release window.

## Verify after upload

- Check homepage, services, pricing/packages, projects, contact, consultation, estimator and support pages on mobile and desktop.
- Confirm the browser loads `20261018-qa1` references and the newly referenced CSS/knowledge files without 404s. Clear only relevant stale public cache entries if necessary; no cache rule or DNS change was made by the audit.
- Reproduce the fixed quotation-pricing retry, catalogue mobile theme, VoIP review/add-ons/light theme and no-JavaScript routing guidance.
- Check API session responses are uncached and use secure cookies. Confirm helper/config files are denied by the actual server. A plain empty HTTP 200 from a helper is not the expected deny policy.
- Verify private upload creation/cleanup and hosting logs with authorised synthetic data. Do not test using real identity/bank documents.
- Have the mail administrator perform separately approved controlled live tests. Record application acceptance, SMTP acceptance and actual sales/support/customer mailbox receipt separately. Do not treat an on-screen success or SMTP response as proof of inbox delivery.
- Restore FCG Cloud and confirm its correct destinations with the owner. The audit preserved links rather than guessing a replacement provider.

## Rollback

Restore the affected public files from the hosting backup if the smoke tests fail. The local pre-audit snapshot is also available at `C:/Users/admin/.codex/tmp/fcg-full-audit-20261018/before.zip`; it is a development/source rollback archive and must not be extracted wholesale into `public_html`. Use the hosting backup for production restoration. Leave portal/auth/private settings untouched. Do not remove old hashed assets while visitors may still have older HTML cached.

The release decision remains **NOT YET VERIFIED AS PRODUCTION-READY** until deployment, mail and external-service checks are completed.
