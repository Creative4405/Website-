# Services bento release and rollback — 22 October 2026

**HOLD. Prepared for review only. No production deployment is authorised by this task.**

Review `FCG_PREMIUM_SERVICES_BENTO_GRID_REPORT.md`, `services-bento-review.html`, the changed-file inventory, both manifests and SHA-256 files. The full candidate has 248 public runtime files; the minimal update has five files. Neither archive contains source, scripts, reports, screenshots, test fixtures, private configuration, customer state, dependencies or portal applications. There are no deletions or browser JavaScript/PHP business-engine changes.

The update is based specifically on `fcg-premium-homepage-2-candidate-2026-10-22-v1.zip`, SHA-256 `db1b2e11b3a2e15142e251ea54b66aaf711e0e98cfa2c7405b2f7590952a69bc`. The live homepage inspected on 22 October still shows the earlier homepage. **Do not apply the minimal update to that unverified live base.** Verify host file identity directly, or separately review and approve the full candidate's inherited Homepage 2.0 and earlier feature scope. Cloudflare-transformed HTML alone does not establish the host's exact files.

The reviewed archives are:

| Archive | SHA-256 |
| --- | --- |
| `fcg-services-bento-candidate-2026-10-22-v1.zip` | `efd81311ebb886073e64ab9c4f0a584eba30eb0780bc1e6a606d8d440e58989f` |
| `fcg-services-bento-update-2026-10-22-v1.zip` | `195afbb6d2d0c0d25c4605cfbc00f2b238759d5486a19ccfbe618a4fa842928c` |

Before any approved release, reconfirm the established document root, DirectAdmin/PHP requirements, retained dependencies, private configuration/storage, scheduled cleanup and helper access restrictions. Obtain and download a **fresh current hosting backup**, including applicable hidden rules and private configuration/state outside public_html. Verify CRC, SHA-256, completeness and restoration access. The CRC/SHA-verified development snapshot `C:/Users/admin/.codex/tmp/fcg-bento-services-20261022/before.zip` has 1,119 files and excludes dependencies; it is **not** a current hosting backup or proof of production restoration.

Resolve or explicitly review the applicable existing release gates, including FCG Cloud and suspended client-site destinations. Preserve their genuine destinations. Complete available physical-device checks for this exact candidate. The mobile lab LCP target remains unmet; inspect the report's measured comparison before approval. Local fixture tests are not proof of current production SMTP delivery or actual mailbox receipt.

After explicit approval, stage the exact reviewed ZIP outside public_html and check its checksum, manifest and safe relative paths. Confirm the chosen archive's base requirement. Merge only its allowlisted public files into the verified document root with no enclosing directory. Preserve `portal/`, `fcgportal/`, `auth/`, uploads, private settings, customer records, retained dependencies and scheduled jobs. Keep backups, ZIPs, source, scripts, review material and test fixtures outside the public document root. Do not modify DNS, hosting accounts, Cloudflare security/email settings, SMTP recipients/credentials or portal databases.

Deploy the matching `index.html`, both compiled homepage CSS bundles, `assets/homepage2.css` and `assets/performance/styles-379db49796c19c01.css` together. The homepage contains its matching complete CSS inline, including for no-JavaScript rendering. Retain older hashed assets. Follow only the established affected-URL cache procedure; this task makes no Cloudflare changes.

Repeat production smoke tests after release: all six whole-card service destinations, all-services and branding links; both themes; phone/tablet/desktop wrapping; keyboard focus/activation; touch operation; reduced motion; header menus/sticky behaviour; footer; hero; projects; prices; quotation routes and review; consultation; website/CCTV estimators; ordering/managed services; reviews; virtual assistant; remote support attachments; client portal and company-profile download. Use clearly marked authorised test enquiries only, record references, and verify **actual mailbox receipt** for tested workflows. Do not treat SMTP acceptance as delivery. Record physical device model/OS/browser and production performance separately from browser emulation and local Lighthouse.

If a critical failure appears, stop and restore only affected public files from the **fresh pre-release host backup**, keeping the matching homepage/styles together. Preserve all newer customer records, private state and unrelated applications. Remove a new asset only after validating its exact resolved path is inside the intended document root and belongs to this release. Apply the approved affected-URL cache procedure and repeat critical smoke tests. Do not restore an old full-site backup wholesale over newer work. No production restore was rehearsed here.

For local rollback, use the development snapshot and `docs/services-bento-changed-files-2026-10-22.json`: restore only task-modified existing files and remove only task-created paths. Preserve earlier candidate archives and customer state. No recursive deletion is needed.

Reproduce with `npm run build`, `npm run check`, `npm run test:services-bento`, `npm run test:homepage2` and the existing regression suites. Set QA directories outside the public site. Set `POSTCSS_MODULE`, `PLAYWRIGHT_MODULE`, `AXE_MODULE` and `PORTFOLIO_BROWSER_CHANNEL=msedge` to the existing external installation where required. Finish builds before browser tests; run Lighthouse serially without competing browsers. `scripts/package-services-bento.py` refuses archive overwrite and validates safe paths, runtime imports, unchanged catalogue sources and private-value absence. `scripts/test-services-bento-package.mjs` verifies the extracted full archive and exact base/update overlay using isolated local fixtures.
