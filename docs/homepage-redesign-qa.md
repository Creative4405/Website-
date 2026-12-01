# Homepage redesign — validation

Completed locally on 15 October 2026. The website remains static HTML/CSS/JavaScript. No production deployment was performed.

## Structure and preservation

- Homepage reduced from 25 sections to the eight requested sections, followed by the footer: six service cards, four specified projects and three packages with four benefits each.
- All six projects remain on `/projects/` and their detail pages.
- Added 12 routes: seven service pages, services hub, pricing, about, coverage and FAQs. Detailed service descriptions, pricing tables, company information and FAQs moved there. Original sections also remain archived in `src/homepage-original-sections.json`.
- Featured prices verified against existing package files and official package pages: Starter Website from R2,999 once-off; 4CH Starter CCTV from R4,999 once-off; Small Business IT Care from R1,499/month. Build assertions verify names, prices and benefits against the package sources.
- Existing forms compared across 31 public pages: unchanged. Existing package price strings: unchanged. The homepage keeps the original form fields, hidden settings, submission service and five department destinations, with accessible labels and an expandable presentation.
- Portal/auth implementation was not edited. The three portal/auth files represented in original baseline hashes still match.
- Homepage title, description, canonical, social metadata and LocalBusiness schema preserved. FAQ schema moved with the FAQ content. New routes have metadata, canonicals and sitemap entries.
- Old homepage section/nested fragment links route to their new destinations using client-side `location.replace`. Original physical URLs remain available.

## Measured length

Same viewport and collapsed quotation form:

| Viewport | Before | After | Reduction |
| --- | ---: | ---: | ---: |
| 1440px desktop | 31,799px | 6,054px | 81.0% |
| 390px mobile | 59,376px | 10,520px | 82.3% |

The reduction exceeds the approximate 50–65% target because detailed tables and repeated content moved off the homepage. No empty spacing was introduced to meet a height target.

## Checks

- `check-homepage.mjs`: requested section/card counts, 13 routes, 1,097 local references, unique IDs, JSON-LD, preserved service cards and relocated anchors passed.
- `check-portfolio.mjs`: seven routes, 694 references/anchors, metadata, sitemap and four homepage cards passed.
- Chromium: 65 layouts across the homepage and 12 new pages at 320, 390, 768, 1440 and 1920px. No horizontal overflow or application/local-resource errors.
- Portfolio regression: 35 layouts, seven interaction groups and four scoped WCAG scans passed, covering filters, six galleries, focus handling, menu navigation and no-JavaScript rendering.
- Homepage interactions passed: mobile navigation, Escape, desktop keyboard dropdown, themes, quote expansion, required fields, five department destinations, legacy fragments and no-JavaScript content/form disclosure. No enquiry was submitted.
- Four scoped homepage accessibility scans passed: dark/light themes at 390 and 1440px. Automated checks are not an accessibility certification.
- Edge 155: 24 layout/navigation/console checks across eight routes at 390, 768 and 1440px passed. The existing Apollo tracker still returns a third-party HTTP 400; this predates the redesign and was retained.
- Screenshots visually reviewed. Mobile widths were emulated; physical devices and Safari were unavailable.
- Repeated builds were identical. No production runtime dependencies were added.

## Performance

Final mobile Lighthouse lab run: **79 performance, 100 SEO**, FCP 2.1s, LCP 3.7s, total blocking time 360ms, CLS 0. Homepage styles now use one request and its three prominent fonts are preloaded locally. Project screenshots use responsive, lazy-loaded WebP. Existing shared styles, contact widget and tracker remain. These are local lab results, not production field measurements.

Reports and screenshots are outside the web root at `C:/Users/admin/.codex/homepage-redesign-20261015/`: `qa/layout-report.json`, `qa-final/report.json`, `portfolio-qa/`, `qa/edge-report.json`, and `qa/lighthouse-mobile-final.json`.
