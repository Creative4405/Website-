# Homepage restructuring plan

The current static homepage has 25 top-level sections. Retain the existing HTML/CSS/JavaScript architecture and the completed project pages. A pre-change backup (including the portfolio work) is stored outside the document root at `C:/Users/admin/.codex/homepage-redesign-20261015/before.zip`.

## Eight homepage sections

1. Hero: concise business proposition, services and quotation actions.
2. About: company introduction, existing registration/B-BBEE and nationwide positioning.
3. Core services: six service families, each linked to a dedicated page.
4. Featured projects: CM Alarm, Muhluri, SK View Supplier and Xikalichani from the existing shared project data.
5. How we work: consultation, planning and delivery.
6. Featured packages: three existing offers, with their unchanged prices and four benefits each.
7. Why choose us: a compact summary with links to full company information.
8. Contact: direct contact options and the existing quote form in an accessible expandable panel, followed by the existing professional footer.

## Content relocation

- Detailed website package cards → `/services/website-development/`.
- Corporate-design pricing → `/services/branding-digital/`.
- Full VoIP plans, tables and device information → `/services/voip/`.
- Cloud division information → `/services/cloud-hosting/`.
- Original service descriptions, including repairs, cybersecurity guidance, marketing and design → relevant service pages and the services hub.
- Business bundle → `/pricing/`; all existing package URLs and their pricing remain available.
- Company history, management message, goals, industries, partner/technology information, reviews and client-portal information → `/about/`.
- Detailed nationwide coverage → `/about/coverage/`.
- FAQs and their structured data → `/faq/`.
- Repeated CTA and package-summary sections are consolidated into the eight homepage sections and links to dedicated pages.

Preserve original content in `src/homepage-original-sections.json` and render detailed sections on their appropriate public pages. Preserve old fragment URLs with a homepage fragment router, and update internal links to the new destinations. Keep original form field names, hidden settings, department routing and submission destination; improve label associations.

Navigation becomes Home, Services, Projects, Pricing, About, Contact, Client Portal. Services exposes the detailed service pages, branding/digital work and phone catalogue. Existing `/packages.html`, package pages, phone catalogue, contact, portal, hosting and project URLs remain valid.

## Validation

Measure rendered homepage height before and after, check exactly eight sections, six services, four specified projects and three unchanged prices. Test desktop/mobile layouts, menus, form department routing without sending enquiries, original fragment destinations, local links, project generation, metadata, content preservation, console errors and performance. Record any existing external-service errors separately.
