> The cumulative homepage-and-portfolio release supersedes this earlier release. See [current deployment notes](homepage-redesign-deployment.md).

# Portfolio delivery and deployment

This is an update to the existing static FCG website. It introduces no database, CMS, framework, production package installation or server rewrite. It has not been published to the live domain.

## New routes

- `/projects/`
- `/projects/cm-alarm-security/`
- `/projects/muhluri-bee-holdings/`
- `/projects/fcg-cloud/`
- `/projects/sk-view-supplier/`
- `/projects/xikalichani-brands/`
- `/projects/ntsako-innovative/`

Each route contains a physical `index.html`, matching the existing directory URL convention. Canonical and social URLs retain the site's existing `https://www.futurecreativegroup.co.za` convention.

## Deploy to the existing hosting account

1. Back up the current live copies of the files listed in the release manifest. A local pre-change backup is also available at `C:/Users/admin/.codex/portfolio-redesign-20261015/before.zip`.
2. Extract the supplied **portfolio update ZIP into the same document root that currently contains `index.html` and `logo.png`**. Preserve its relative directories. The ZIP contains only the changed public HTML, sitemap and new portfolio assets; it does not contain portal code, credentials, client data or source archives.
3. Keep the existing shared `assets/package-pages.css`, `assets/package-pages.js`, `assets/site-polish.css`, `assets/site-polish.js`, `assets/theme.css`, fonts, logo and icons in place. The new pages reuse them.
4. Clear any hosting/CDN HTML cache. The new portfolio CSS and JS have versioned URLs. Existing portal and FCG Cloud deployment/configuration remain untouched.
5. Open `/projects/` and each detail URL on the live domain. Check the mobile menu, filters, screenshot gallery, theme toggle, homepage cards, contact/quote destinations and `/portal/` link. Check live external destinations separately; known availability limitations are in `portfolio-assets.md`.
6. Confirm the new entries in `/sitemap.xml`. The existing `robots.txt` already points to that sitemap.

No Node process is required on hosting. Do not deploy the backup, test reports, source client exports or development tools into the public web root.

## Maintain project content

`src/projects.json` is the single source for all project descriptions, links, features, services, categories, order, featured status and screenshot references. The generator writes static HTML so search engines, no-JavaScript browsers and visitors all receive the complete content.

From this repository run:

```powershell
node scripts/build-projects.mjs
node scripts/check-portfolio.mjs
```

Edit the JSON rather than the generated card/detail markup. Add new project objects with unique IDs/slugs and real preview files. `featured` controls the index's featured collection; all projects appear in the homepage and all-projects grid. Supported filter categories appear only when a project uses them. Keep `screenshotWidth` and `screenshotHeight` accurate for the 1600px hero derivative. Mobile gallery images currently use the standard 390 × 844 capture size.

The generator takes the established navigation/footer from `index.html`, replaces only the marked homepage portfolio region, and generates the projects directory and sitemap entries. Keep the `PORTFOLIO:START` / `PORTFOLIO:END` comments. If the header markup or its section boundary changes, review the shell extraction in the build script. Set the sitemap modification date when publishing future content changes.

## Rollback

Restore the changed original public HTML and `sitemap.xml` from your live backup. The new `projects/` directory and portfolio assets can then be removed if desired; they are additive and do not affect the old site once its original HTML is restored. Do not restore unrelated portal data or other live changes from a whole-site backup.

## Delivery records

- `portfolio-changed-files.md`: complete file list and navigation-only edits.
- `portfolio-assets.md`: source provenance, three outstanding mobile captures, and external-site status.
- `portfolio-qa.md`: executed checks and verification limits.
- Browser screenshots and machine-readable reports: `C:/Users/admin/.codex/portfolio-redesign-20261015/qa/`.

Git was not configured in this checkout, so no feature branch or commit was created. The pre-change ZIP and hashes provide the local rollback record.
