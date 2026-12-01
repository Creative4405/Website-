# SEO implementation results - 16 October 2026

45 public HTML pages were reviewed and upgraded while preserving the current URL structure, eight-section homepage, pricing, all form controls/actions, six genuine project case studies, assistant and portal files. Existing canonicals already preferred https://www.futurecreativegroup.co.za, so that preference was retained.

## Verified before/after

| Check | Before | After |
| --- | --- | --- |
| Incomplete metadata/social preview sets | 37 pages | 0 |
| Missing static JSON-LD | 24 pages | 0 |
| Missing image dimensions | 11 elements | 0 |
| Heading-level skips | 7 | 0 |
| Sitemap URLs | 41 | 43 canonical indexable pages |
| Duplicate titles/descriptions | None | None |
| Broken local page/anchor links | None | None |

The success page is now explicitly noindex, VoIP signup remains noindex, and private application/API responses have Apache noindex rules. Robots allows public rendering resources. Redirect rules cover public HTTPS/www, direct index aliases and directory slashes while excluding POST/application/certificate routes. Actual hosting execution remains a deployment check.

All public pages have relevant canonical/OG/Twitter metadata and appropriate preview assets. Service pages include short, useful FAQs and coverage-qualified Gauteng context using published areas. The graph uses Organization, WebSite, WebPage types, Service and BreadcrumbList, retaining genuine CreativeWork/FAQ data. Unverified street/coordinate claims and unconditional stock availability were removed. No ratings, fake locations or invented project results were added.

## Performance evidence

The homepage CSS output is 104,931 bytes versus 150,074 bytes (about 30% smaller), retaining original selector/declaration serialization. The 51 existing phone-image WebP derivatives total 1,109,624 bytes versus 18,292,880 PNG bytes (about 94% smaller as an asset set). Originals and project showcase images remain intact; these are file-size comparisons, not claims about disk space freed or all pages' network transfer.

| Local mobile Lighthouse page | Score before / after | LCP ms before / after | TBT ms before / after | CLS before / after |
| --- | --- | --- | --- | --- |
| Home | 74 / 74 | 4214 / 3540 | 274 / 555 | 0.0000 / 0.0000 |
| Projects | 85 / 88 | 3309 / 3386 | 216 / 0 | 0.0038 / 0.0038 |

These are single local lab samples with the same Lighthouse 13.5.0 simulated-mobile configuration, not production field data. CPU warnings and all measurements are recorded in `seo-performance.json`. Homepage LCP improved, but TBT did not; an overall Core Web Vitals/INP improvement is not claimed. Further startup/production profiling is a remaining item. Aggressive selector compaction was not retained after profiling. Server compression/caching rules need hosted verification before claiming their benefit.

## Verification and next actions

Static SEO checks passed. Existing homepage (65 layouts), portfolio (35 layouts), quotation/assistant and booking suites passed, including editing, validation, SMTP fixtures, duplicate handling, acknowledgements, mobile emulation and accessibility. The final small theme change was checked again through navigation/routing/theme interactions. No private portal/auth or shared SMTP/form implementation file changed. Existing form controls/actions, HTML tables and catalogue price values were checked against the backup.

The SEO suites did not send additional internet email. The prior booking implementation separately verified one actual sales message and one acknowledgement; the shared mailer and private configuration remain unchanged. The deployed PHP environment still needs its own smoke test.

An existing Google verification TXT was found and preserved. No Search Console property/profile was created or submitted. Google account ownership, Business Profile verification/address/category decisions, Google-hosted structured-data validation, live redirects/headers, field Core Web Vitals and physical-phone checks remain unverified. Automated production probes were blocked by Cloudflare; that is not evidence Googlebot is blocked.

See [deployment and rollback](seo-deployment.md), [Google owner checklist](google-setup.md), [baseline](seo-baseline.md), [changed files](seo-changes.md), [QA details](seo-qa.json), and [performance measurements](seo-performance.json).
