# Navigation release and rollback — 19 October 2026

**HOLD — local candidate only. Obtain approval before deployment, as required by the navigation brief's section 12.** No portal, hosting, DNS or SMTP setting was changed during this task.

## Scope and prerequisites

This implementation changes the public header, its responsive CSS/JavaScript and the build integration. The local baseline already includes the separately prepared customer-reviews feature, which has not been deployed or approved. The full public candidate retains those files to keep the new Client Reviews destinations functional. It must not be mistaken for a navigation-only patch against the currently live ordering release. Approval must cover the exact archive and any still-held reviews functionality.

Before production release:

1. Review `FCG_NAVIGATION_RESTRUCTURE_REPORT.md`, the link inventory, before/after screenshots, candidate checksum and allowlisted file manifest.
2. Resolve the applicable earlier release gates, including review-email/private-record retention and moderation ownership if deploying that feature, new review delivery verification, and unresolved external/hosting checks. Do not describe the FCG Cloud issue as repaired by moving links.
3. Obtain a fresh backup of the **current live** document root and required private state outside public_html. Download and verify its CRC, SHA-256, layout, hidden hosting rules, current ordering runtime and retained PHPMailer dependencies. Check storage and the restoration process. The local navigation source snapshot is valid for local rollback; it is not a current live-host backup. The older before-ordering host backup must not be restored wholesale over live ordering.
4. Obtain explicit approval of the exact tested candidate before upload/extraction. Do not change DNS, hosting settings, SMTP configuration, recipients, protected apps or scheduled jobs as part of this navigation task.

## Release

The established document root is:
`/home/futurec2/domains/futurecreativegroup.co.za/public_html`.

Upload the approved immutable archive to the domain parent outside public_html. Verify SHA-256, CRC, file count and archive layout against the manifest before extraction. The files belong directly in public_html, without an enclosing folder. Merge allowlisted public files; retain `portal/`, `fcgportal/`, `auth/`, private configuration/state/uploads and existing vendor dependencies. Do not upload sources, staff tools, docs, backups or test files.

The changed navigation helpers use `20261019-nav1`; bundled CSS uses content hashes. Retain existing cache rules. If old public HTML/scripts remain cached, use the established authorised cache procedure for affected URLs, without changing DNS or unrelated settings. Keep the ZIP outside public_html and check that no archive or private file is publicly downloadable.

Repeat production checks for all service/tool/About destinations, direct Projects/Pricing/Contact/Portal links, quotation anchors, keyboard/touch controls, Escape/focus restoration, themes, and 320/390/768/1024/1366/1920 layouts. Do not enter protected apps without separate scope. Verify critical existing workflows using authorised controlled tests; do not equate local synthetic SMTP acceptance with actual company mailbox receipt. Record PASS, FAIL, BLOCKED and NOT TESTED separately. Physical Safari/Android and screen-reader checks remain manual verification items.

## Rollback

Stop the release if a critical regression occurs. Restore changed existing public files from the fresh before-release host backup, using the final manifest and changed-file inventory. Restore the matching HTML, hashed styles, navigation CSS and affected JavaScript together so old and new menu controllers cannot be mixed. Keep private configuration/state, portal data, dependencies and existing scheduled jobs intact.

If removing new public files, identify their exact paths from the manifest and verify the resolved absolute targets remain inside the intended document root. Do not recursively remove a computed directory or overwrite the complete host with an older before-ordering backup. Restore only the approved release scope. Purge affected public cache entries through the established authorised procedure, repeat navigation and critical workflow checks, and record the rollback. Preparing a backup and procedure is not a claim that production restoration has been rehearsed.

For local rollback, the immutable pre-navigation snapshot and hashes are at:
`C:/Users/admin/.codex/tmp/fcg-navigation-20261019/`.
Restore only the modified existing source/public files from `before.zip`, and remove only task-created files listed in the change inventory. Preserve older immutable release ZIPs and reports.
