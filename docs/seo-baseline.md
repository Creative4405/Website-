# SEO baseline - 16 October 2026

This report was recorded before changing public pages. The repository is a static HTML/CSS/JavaScript site with PHP/PHPMailer enquiry endpoints, deployed using DirectAdmin behind Cloudflare. Page generators live under `scripts/`; the client portal is a separate PHP application. The public-only backup and complete file hashes are outside the website at `C:/Users/admin/.codex/tmp/fcg-seo-20261016/`.

## Verified strengths

- 45 public HTML pages. Each already had one H1; existing titles and descriptions were unique. Public content covered the homepage, seven service-detail pages, package lists, six project case studies, company/contact/legal pages and booking requests.
- No broken local page links or unresolved public anchors were found. Portal links resolve to PHP directory indexes; the audit checks for those without reading customer records.
- All existing canonical tags used `https://www.futurecreativegroup.co.za`. The sitemap and existing generators also used www, so that preference is retained rather than moving the site to a different hostname.
- The sitemap had 41 canonical URLs with no known noindex entry, and robots.txt allowed public resources.
- Project showcases already used genuine WebP screenshots, responsive srcset, descriptive alt text and lazy loading below the fold. The assistant loads its knowledge and full interface only when opened.
- A live DNS query found an existing Google site verification TXT record. No HTML/meta verification marker was present locally. The DNS record is preserved; its presence does not establish current Search Console ownership, property access or sitemap submission.

## Verified gaps

| Finding | Baseline |
| --- | --- |
| Incomplete social/metadata sets | 37 pages, primarily missing Twitter preview tags |
| No static JSON-LD | 24 pages; phone catalogue also had runtime product markup |
| Images missing explicit dimensions | 11 static image elements |
| Heading-level skips | 7 instances |
| Public marketing URLs absent from sitemap | Contact and Fanvil device package page |
| Transactional success page | `thankyou.html` had no noindex directive; VoIP signup was already noindex |
| Homepage business schema | Street address/coordinates appeared only in markup, not verified visible business information; global opening hours conflicted with the general footer hours |
| Phone catalogue product schema | Unconditional InStock claims were present without verified stock data |
| Root Apache SEO rules | Local `.htaccess` was empty; existing production/edge redirect settings remain unverified |

The homepage retained eight sections. Public copy identifies Tembisa, Gauteng, and lists Gauteng service areas including Johannesburg, Pretoria and Midrand on `/about/coverage/`. General footer contact hours are Monday-Friday 08:00-17:00. The repair offering has separate hours and must not replace general company contact hours.

## Image and performance evidence

The original homepage CSS bundle was 150,074 bytes. The existing Fanvil PNG set contained 51 files totalling 18,292,880 bytes. These are measured asset sizes, not measured page-transfer totals. Project screenshots were already compressed and are preserved.

Lighthouse 13.5.0 was available locally. A baseline mobile performance audit of the homepage, served from the local PHP server using headless Edge and Lighthouse's default simulated mobile throttling, recorded performance 74/100, LCP 4,214 ms, CLS 0 and TBT 274 ms. These are lab measurements, not field Core Web Vitals or INP. Before/after reports are kept outside the public root and summarized in `seo-performance.json` after verification.

## Unverified items and recommendations

Automated HEAD requests to all four HTTP/HTTPS and www/non-www homepage variants were blocked at Cloudflare with 403 responses. Public search retrieval could read the homepage but did not provide reliable redirect headers. Existing live redirect chains, SSL mode, authenticated Search Console reports, Business Profile ownership, search rankings and field Core Web Vitals cannot be established from these checks. Cloudflare's bot response to this test client does not establish that Googlebot is blocked.

Preserve the existing preferred hostname, add consistent metadata and truthful schema, make the sitemap exhaustive and maintainable, exclude transactional pages from indexing, optimize measured asset opportunities, and perform a hosting redirect/Google URL Inspection smoke test after upload. Confirm any storefront address and Business Profile configuration with the owner before publishing location-specific business schema. No ranking or indexing deadline is promised.
