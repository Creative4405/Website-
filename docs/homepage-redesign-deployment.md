# Homepage redesign — maintenance and deployment

The repository contains the completed implementation. Nothing has been uploaded to production.

## Regenerate

Run from the repository root in this order:

```powershell
node scripts/build-homepage.mjs
node scripts/build-projects.mjs
node scripts/check-homepage.mjs
node scripts/check-portfolio.mjs
```

The homepage generator creates the homepage, 12 dedicated routes, shared navigation, CSS bundle and fragment routing. Existing page bodies are preserved when updating navigation. The project generator then refreshes the homepage portfolio and project pages.

Edit service summaries in `src/homepage-services.json`, projects and `homepageFeatured` flags in `src/projects.json`, and relocated original content in `src/homepage-original-sections.json`. Homepage composition and featured-package selections are in `scripts/build-homepage.mjs`. Package assertions verify prices/benefits against the existing package pages. Shared header/footer/form sources live in `src/`. Edit individual CSS files and rebuild; do not hand-edit `assets/homepage-bundle.css`.

Browser tests use development-only Playwright via `PLAYWRIGHT_MODULE` and optionally axe via `AXE_MODULE`. Set `HOMEPAGE_QA_DIR` or `PORTFOLIO_QA_DIR` outside the web root. Serve locally with `python -m http.server 8765 --bind 127.0.0.1`, then run `node scripts/test-homepage.mjs` and `node scripts/test-portfolio.mjs`.

## Prepared cumulative upload

`C:/Users/admin/.codex/homepage-redesign-20261015/release/fcg-homepage-and-portfolio-20261015.zip`

Includes the earlier portfolio work plus the current redesign; supersedes the portfolio-only ZIP. Paths are relative to the existing document root. Contains public HTML/assets/sitemap only, without credentials, portal/auth source, development scripts or backups.

When deployment is requested, back up the live document root, upload/extract while preserving paths, and clear hosting/CDN caches. Retain unrelated files, portal/auth implementation and server configuration. `.htaccess` was not changed. New routes use ordinary directory `index.html` files.

After upload, check home, services, pricing, about, FAQs, projects, existing packages, phone catalogue, portal navigation, `/#voip`, both themes and the quotation panel. Actual form delivery requires a separately authorized test enquiry.

## Backup

`C:/Users/admin/.codex/homepage-redesign-20261015/before.zip` contains the public/source text baseline immediately before this restructure, including completed portfolio work. `before-hashes.json` and `changed-public-files.json` identify the baseline and changed files. Use a server backup for production rollback; the local text backup is not a complete server backup.

See `homepage-restructure-plan.md` for the content map and `homepage-redesign-qa.md` for validation.
