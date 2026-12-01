# How We Work timeline — release and rollback, 22 October 2026

**HOLD. Local candidate prepared for review; not deployed. Explicit approval is required before production deployment.**

Review `FCG_HOW_WE_WORK_TIMELINE_REPORT.md`, `process-timeline-review.html`, both manifests/checksums and the changed-file inventory. The minimal update contains five public files: `index.html`, the two matching compiled homepage CSS bundles, `assets/homepage2.css` and `assets/performance/styles-c7532f6709a9f146.css`. The full candidate has 249 public runtime files. No deletions, new browser JavaScript or PHP business-engine changes. Source, scripts, reports, screenshots, test fixtures, backups and private state are excluded from both public runtime archives.

The minimal update requires exactly `fcg-services-bento-candidate-2026-10-22-v1.zip`, SHA-256 `efd81311ebb886073e64ab9c4f0a584eba30eb0780bc1e6a606d8d440e58989f`. Read-only production inspection still found the earlier homepage, without the Homepage 2.0, bento or timeline markers. **Do not apply this patch blindly to the older live homepage.** Verify actual hosting file identity or separately review and approve the full candidate's inherited feature scope. Cloudflare-transformed public HTML is not a complete host filesystem comparison.

| Reviewed archive | SHA-256 |
| --- | --- |
| `fcg-process-timeline-candidate-2026-10-22-v1.zip` | `479a2de90e263f535db37fc71dc0601c8c9d17f9137b34d91dbb56e6d5a86743` |
| `fcg-process-timeline-update-2026-10-22-v1.zip` | `638d33de31cccf423a9988443dd5c2718effdb7bb2c0f8a7edf1b6b167c69b67` |

Before an approved release:

1. Confirm the exact document root, current host/base files, DirectAdmin/PHP prerequisites, retained dependencies and private settings. Verify private upload/receipt storage, scheduled cleanup and helper access restrictions under the existing release procedure.
2. Download a **fresh current hosting backup**, including applicable hidden rules and private configuration/state outside public_html. Check CRC, SHA-256, completeness and restoration access. The local development snapshot `C:/Users/admin/.codex/tmp/fcg-process-timeline-20261022/before.zip` is CRC/SHA verified but excludes dependencies and is **not** a current hosting backup.
3. Review the report's actual lab performance comparison and complete available physical-device checks for this candidate. Resolve or explicitly review the applicable inherited external suspension and enquiry-delivery gates. Local fixture SMTP is not proof of current mailbox receipt.
4. Obtain explicit approval of the exact reviewed candidate and its base/inherited scope.

After approval, stage the exact ZIP outside public_html. Verify its checksum, manifest, safe relative paths and stated base. Merge only the allowlisted public files into the verified document root, with no enclosing folder. Preserve `portal/`, `fcgportal/`, `auth/`, private configuration, uploads, receipts, customer records, retained dependencies and scheduled jobs. Do not change DirectAdmin configuration, DNS, SMTP credentials/recipients, FCG Cloud, Cloudflare security/email settings or portal data.

Deploy matching homepage and CSS files together. The homepage contains the complete matching CSS inline, including the no-JavaScript timeline; old hashed assets are retained. Follow only the established affected-URL cache procedure. Keep all source/build scripts, ZIPs, backups, review screenshots, reports and fixtures outside the public document root.

Repeat critical production smoke tests after deployment: horizontal/vertical connector alignment, all three process descriptions, both themes, keyboard focus and touch, native no-JavaScript information, Start Your Project opening the existing quotation review with the Sales route, booking request page and Our approach anchor. Verify the header/sticky menus, all six bento services, projects, prices, reviews, quotation/booking/estimator/order/managed-service/support/assistant workflows, footer and client portal. Clearly mark authorised live test enquiries, record references and confirm **actual mailbox receipt** for any tested submission. Do not confuse SMTP acceptance with delivery. Record actual iPhone/Android model, OS and browser separately from emulation; record production performance separately from local Lighthouse.

If a critical issue appears, stop and restore only the affected public files from the **fresh pre-release host backup**, keeping the homepage and matching CSS together. Preserve newer customer records, private state and unrelated applications. Remove a new asset only after checking its exact resolved path is inside the intended document root and belongs to this release. Apply the approved affected-URL cache procedure and repeat smoke tests. Never restore an old whole-site backup over newer work. No production restore or hosting configuration change was performed by this task.

For local source rollback, use the development snapshot and `docs/process-timeline-changed-files-2026-10-22.json`: restore only modified existing files and remove only task-created paths. Preserve earlier release artifacts and customer state. Snapshot: 1,130 files / 92,280,871 bytes; SHA-256 `738833893d512fc271eede849f3f6dbe77eb90a27fcdcd0f67062b16b414efc9`; CRC PASS.

Reproduce with `npm run build`, `npm run check`, `npm run test:process-timeline` and the existing regression suites. Keep QA output outside the public site. The existing external module installation is at `C:/Users/admin/iCloudDrive/Websites/CM security websi/website/node_modules`; set `POSTCSS_MODULE`, `PLAYWRIGHT_MODULE`, `AXE_MODULE` and `PORTFOLIO_BROWSER_CHANNEL=msedge` where required. Finish complete builds before browser tests, and run Lighthouse serially without competing browsers. `scripts/package-process-timeline.py` refuses archive overwrite, checks the exact base, paths, runtime import closure, unchanged catalogue sources and private-value absence. `scripts/test-process-timeline-package.mjs` verifies the exact full ZIP and base/update overlay with isolated local fixtures.
