# Google Search Console and Business Profile setup

Prepared for Future Creative Group on 16 October 2026. No Google property/profile was created, verified, edited or submitted by the agent. No DNS, mail, MX or SPF record was changed.

## Search Console

1. Sign into the Google account that manages the business and check for an existing property before adding another. A public DNS query already found a Google site-verification TXT record for `futurecreativegroup.co.za`. Preserve it. It is evidence of a configured verification token, not proof of current access or ownership in this session.
2. Prefer the existing Domain property for `futurecreativegroup.co.za` if available. It covers the domain's hostname/protocol variants. The site's existing canonical preference is `https://www.futurecreativegroup.co.za/`; this upgrade preserves it. Do not delete an existing property or verification record.
3. If a new verification is required, select the appropriate property in Search Console and copy the exact TXT name/value Google supplies into the domain's DNS manager. Do not replace existing TXT/MX/SPF entries or invent a token. Return to Search Console and verify. DNS changes may take time to become visible.
4. Upload the SEO release first. Confirm the public sitemap is reachable, then submit `https://www.futurecreativegroup.co.za/sitemap.xml` in Sitemaps. The generated sitemap has 43 canonical public marketing/information URLs and excludes the success and VoIP transaction pages, aliases and all portal/auth/API URLs.
5. Use URL Inspection for the homepage, each priority service, `/projects/`, representative case studies, `/contact/` and `/book-consultation/`. Check HTTP status, crawl permission, selected canonical, rendered content and indexing eligibility. Request indexing where appropriate; no submission or indexing deadline is guaranteed.
6. Check the Page indexing, Performance and Core Web Vitals reports where data is available. Compare queries, impressions, clicks, CTR, countries, devices and enquiry outcomes over meaningful periods. Field metrics require sufficient traffic and time; local Lighthouse numbers are not Search Console field data.
7. Monitor sitemap processing, unexpected noindex/redirect/404 responses, canonical selection, structured-data reports, security issues and manual actions. Keep the sitemap generated from the actual public pages as services/projects change.

Automated probes from this environment received Cloudflare 403 responses before origin content could be inspected. This does not establish that Googlebot is blocked. If URL Inspection fails, check the corresponding verified-crawler requests in Cloudflare/server logs and adjust the responsible rule through the owner account. Do not disable security globally or bypass browser warnings. Retain an appropriate Full (strict) TLS setup and verify origin HTTPS flags for the enquiry endpoint.

## Free structured-data and performance validation

After deployment, test the homepage, a service and a project in [Google Rich Results Test](https://search.google.com/test/rich-results). Use [Schema.org Validator](https://validator.schema.org/) to check vocabulary and non-rich-result types. The automated checks in this release parse JSON-LD and validate the implemented contracts; they do not represent a completed Google-hosted validation.

The site uses truthful Organization, WebSite, WebPage/CollectionPage/AboutPage/ContactPage, Service and BreadcrumbList markup, plus existing genuine CreativeWork and FAQ data where applicable. FAQ markup does not promise eligibility for Google FAQ rich results. Product catalogue data retains visible prices but no longer claims stock availability without evidence. No reviews, ratings or coordinates are invented.

The old homepage LocalBusiness schema had an address/coordinates not confirmed by the visible public business information. The release uses a service-area Organization/provider graph instead. Confirm a real, appropriate business address with the owner before adding address-based LocalBusiness markup for Google's local-business feature. Do not invent an address or coordinates to satisfy a validator.

Use [PageSpeed Insights](https://pagespeed.web.dev/) on mobile and desktop for the deployed pages once accessible. Review lab and field sections separately. Record the URL, date, device profile and test conditions before comparing runs. A single score is variable and is not a ranking guarantee.

## Business Profile owner checklist

Search Google Maps and the owner's existing Business Profile manager for Future Creative Group before creating any profile. Claim/manage the correct existing business rather than creating duplicates. The website and this implementation do not establish profile ownership.

| Field | Prepared information / owner action |
| --- | --- |
| Public business name | Future Creative Group, matching the real-world brand; legal company name is Future Creative Group (Pty) Ltd |
| Website | `https://www.futurecreativegroup.co.za/` |
| Main business phone | `011 568 0279` / `+27 11 568 0279` |
| Sales email | `sales@futurecreativegroup.co.za` |
| General contact hours | Monday-Friday 08:00-17:00, from the published footer; confirm current hours and exceptions with the owner |
| Location representation | Tembisa-based, Gauteng service business. No extra offices in Johannesburg, Pretoria or Midrand are asserted |
| Address | Owner must verify the real operating location and whether customers can visit during staffed hours. Do not copy the old schema-only address without confirmation |
| Service areas | Choose places actually served from the real operating base. Tembisa, Kempton Park, Johannesburg, Midrand and Pretoria are published coverage examples; include only those the team can genuinely serve under Google's service-area rules |
| Primary category | Candidate: Computer support and services, if this best represents the main business. Confirm the closest current category in Google's South African picker and select according to actual core activity |
| Additional categories | Consider Website designer and the applicable security-installation/networking categories only if offered in the current picker and accurately supplied by the business |
| Services | Verified website development/redesign/e-commerce, IT support/maintenance, CCTV, alarms/access control, Wi-Fi/networking, VoIP, design/digital marketing and FCG Cloud hosting/email enquiries |
| Logo | Existing genuine `logo.png` (square 500 x 500); the website also has `assets/fcg-logo-trimmed.webp` |
| Photographs | Owner-approved genuine team/site/installation photographs; the six project pages provide authentic website screenshots. Do not fabricate premises, customer reviews or completed work |

For a service-area business that does not receive customers at its operating address, hide the street address from the public Profile and provide accurate service areas. Google may still require the real location privately for verification. A storefront/hybrid listing needs a real eligible staffed customer-facing location; do not use a virtual office or create listings for cities without offices.

Suggested description for owner review:

> Future Creative Group provides IT, security and digital solutions from Tembisa, Gauteng. Services include business IT support, websites and e-commerce, CCTV, alarms and access control, Wi-Fi and networking, VoIP, branding and digital marketing. FCG Cloud is our hosting, business email and domain division. We support suitable projects across Gauteng, with selected remote and on-site services elsewhere in South Africa, subject to scope and availability. Contact our team to discuss requirements, request a quotation or arrange a consultation or site assessment.

Owner verification, current categories, the actual operating address, holiday hours, photographs and profile access remain manual. Do not keyword-stuff the business name, add fake ratings, or promise rankings.

## Primary guidance consulted

- [Google canonicalization guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls): align canonicals, redirects and sitemap URLs.
- [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap): include canonical URLs and truthful modification dates.
- [Google robots/noindex specifications](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag): a crawler must access a page to see its noindex directive; authentication protects private data.
- [Google LocalBusiness structured data](https://developers.google.com/search/docs/appearance/structured-data/local-business): verify feature requirements rather than inventing address data.
- [Google Business Profile representation guidelines](https://support.google.com/business/answer/3038177): accurately represent the real business and its service area.
- [Cloudflare redirect-loop guidance](https://developers.cloudflare.com/ssl/troubleshooting/too-many-redirects/): origin redirects must be compatible with the TLS/proxy setup.
