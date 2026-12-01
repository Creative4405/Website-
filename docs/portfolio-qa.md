> Historical portfolio-stage report. The later homepage now features four projects; see [homepage redesign QA](homepage-redesign-qa.md) for current results.

# Portfolio verification — 15 October 2026

## Executed checks

- `node scripts/build-projects.mjs` completed successfully. A second build produced identical hashes for the homepage, sitemap and seven generated pages.
- `node scripts/check-portfolio.mjs` passed: seven routes, unique titles/descriptions, canonical URLs, Open Graph images, valid JSON-LD, breadcrumbs, sitemap entries, unique IDs, 680 local file/anchor references, six homepage cards and safe external-link attributes.
- Node syntax checks passed for the generator, static checker, browser test and portfolio interaction script.
- Headless Chromium 153: **35 responsive route checks** across 320, 390, 768, 1440 and 1920px. No horizontal overflow or broken portfolio images.
- Chromium interaction coverage: all six category filters, counts and keyboard selection; all six card destinations; all six screenshot galleries; arrow controls; focus containment and restoration; Escape; theme switching; mobile menu; keyboard package dropdown; homepage-to-case-study navigation; content and links with JavaScript disabled.
- **Four axe WCAG 2 A/AA and 2.1 AA scans** passed with zero detected violations within `.pf-scope`: index dark/desktop and light/mobile, CM Alarm dark/mobile, Muhluri light/desktop. These are scoped automated scans, not a certification of the entire existing website.
- Microsoft Edge 155: **18 page/layout/navigation checks** across 390, 768 and 1440px, covering the homepage, project index, both new client case studies, existing website packages and contact pages. Mobile menu controls passed.
- Existing forms and inline homepage scripts were compared with the pre-change backup and are unchanged. Navigation-only edits were checked against the original content. Portal/auth files were compared byte-for-byte and are unchanged.
- Actual desktop, mobile, light-theme and case-study screenshots were rendered and visually reviewed. The original client screenshots and the matching mobile captures were inspected.

## Findings resolved

- Added explicit keyboard cycling in the screenshot dialog so one-image galleries retain focus on their available control.
- Darkened filled portfolio buttons slightly to meet text contrast requirements.
- Replaced an outdated Muhluri mobile preview with a fresh capture of the matching current local export.
- Self-hosted the existing brand fonts on new pages, eliminating their external font stylesheet dependency. The homepage font setup remains unchanged.

## Performance

Final mobile lab run: **76/100 performance, 100/100 SEO**. First contentful paint 2.4s; largest contentful paint 3.2s; total blocking time 524ms; cumulative layout shift 0.004.

The mobile Lighthouse report is stored as `qa/lighthouse-mobile-final.json` in the external delivery folder. Scores and timing are local lab measurements, not production Core Web Vitals or field data. The new page retains existing shared header/footer styles; Lighthouse may identify unused shared CSS. No whole-site stylesheet rewrite was performed.

## Known limits

- The existing homepage makes a third-party Apollo tracking request that returns HTTP 400 in Edge. This predates the portfolio changes; the original tracking script remains unchanged. New project pages produced no application or local resource errors in the browser tests.
- External websites were checked without bypassing security. SK View Supplier currently serves a hosting suspension notice. CM Alarm, FCG Cloud and Xikalichani restrict some automated access. See `portfolio-assets.md` for per-site results.
- Three approved mobile screenshots remain outstanding: FCG Cloud, SK View Supplier and Xikalichani Brands. Their pages explicitly identify the missing mobile preview.
- Safari/WebKit, Firefox and physical Android/iPhone devices were not tested. Mobile layouts were tested using browser viewport emulation.
- Contact forms were not submitted, no enquiries were sent, and no portal authentication or payment workflow was exercised. Those systems were preserved and their navigation targets checked.
- Production hosting, redirects, CDN cache and production compression cannot be verified until the static release is uploaded. This delivery is local only.

## Reproduce

Serve the repository root with a local static server, then run the static checker. For browser QA, set `PLAYWRIGHT_MODULE` to an existing Playwright package, `AXE_MODULE` to an existing `@axe-core/playwright` package, and `PORTFOLIO_QA_DIR` to a report directory outside the public web root; run `node scripts/test-portfolio.mjs`. `PORTFOLIO_BASE_URL` defaults to `http://127.0.0.1:8765`.

Detailed JSON reports and screenshots are retained at `C:/Users/admin/.codex/portfolio-redesign-20261015/qa/`.
