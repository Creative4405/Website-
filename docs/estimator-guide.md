# Website and CCTV estimators — 17 October 2026

The new public route is `/price-estimator/`. It contains a six-step website estimator and an eight-step CCTV estimator. Both hand over to the existing reviewed quotation form and `/chatbot/api.php`; CCTV also hands over to the existing consultation booking page. The assistant offers links to the calculators and can prefill a camera count. No paid API, new email handler, portal integration or database was added.

## Pricing and calculation rules

Maintain **`chatbot/estimator-pricing.json`**. This is public customer-facing information; never add supplier costs, margins or credentials. Presentation is in `assets/price-estimator.mjs` and its stylesheet. `chatbot/estimator.mjs` calculates browser estimates; `chatbot/estimator-server.php` independently validates and recalculates from the same JSON at review/submission. Parity tests cover the two implementations.

- All amounts are integer ZAR cents. Quantity products and totals must stay within JavaScript's safe integer range. Currency is displayed consistently as `R2,999.00`. Missing values stay `null`, appear in the custom quotation list, and are excluded from known-item subtotals. A missing base price never becomes R0.
- Published package starting prices were already reviewed on 15 October 2026 and are due for review by 15 January 2027. Each package retains its public source, inclusion list, status and review dates. Unpublished, future or expired package prices and inclusions are withheld. Review the real business prices before extending these dates.
- Website starting packages: Starter R2,999; Business R5,999; Advanced R8,499; E-commerce R12,999. Redesign options: Refresh R2,500; Professional R4,999; Advanced Upgrade R7,999. The package/type mapping prevents using an unrelated package. Landing pages and custom applications have no verified standard base rate and require quotation.
- Included pages and features are not charged again. Additional pages are counted only beyond a known allowance. Unlimited pages have no extra page charge. E-commerce and Advanced Upgrade have no published page limit, so their requested page scope needs confirmation.
- Hosting, domain, email and maintenance subscriptions remain separate from one-time development costs. A published free hosting period or included email allowance is displayed as an inclusion; ongoing renewal pricing remains unconfigured. No recurring fee is inferred from a free period.
- CCTV kits use the smallest published recorder capacity that covers the chosen count and recorder selection: 4 channels R4,999; 8 channels R8,999; 16 channels R16,999; 32 channels R29,999. A larger selected recorder can select a larger kit. Existing-recorder upgrades and configurations beyond the published kits require quotation. Kit prices are never divided into invented per-camera rates.
- The published Hikvision solar/4G **4MP PT** camera is R4,500 each including installation, multiplied by quantity. PT is not a promise of optical PTZ zoom. Storage, connectivity and extra site work still require technical review.
- The 4-channel kit explicitly lists standard cabling and installation. These are not charged twice. No included cable-distance allowance is invented. Extra cabling can be calculated only when both an approved allowance (`includedCableMeters`) and approved extra-metre rate exist; only the distance beyond that allowance is charged. Other kit labour/material inclusions are not assumed.
- Published monitor add-ons are separate: 22-inch R1,500; 27-inch R2,899; 32-inch R2,950. They have their own review dates. Other accessory rates are unknown.
- IP/DVR, analogue/NVR and solar/conventional recorder mismatches are rejected. A specific recorder must have enough channels. Camera resolution, model support, existing equipment, storage and installation still need technical confirmation. Wi-Fi-only cameras, vehicle detection and PTZ zoom are not represented as verified priced categories.
- Retention choices are targets, never guarantees. No storage-capacity claim is calculated without supported bitrate, frame rate, compression and schedule details. Complex properties, higher camera counts, height/access, power/network provision and cable routes trigger assessment notes.
- **VAT remains unconfirmed.** No VAT, VAT number, discount or tax treatment is invented. `policy.vat` records the unknown status and customer notice. The current engine does not add/remove tax. Confirm the business's VAT treatment and review the implementation before enabling a different tax regime.

## Prices still requiring business approval

Additional pages; all non-included website features; domain registration/renewal; hosting/email renewal; maintenance; urgency; CCTV specification upgrades; storage; recorder upgrades; cabinet/UPS; materials beyond an approved allowance; labour not explicitly included; travel and extra site work. Unknown items stay visible even when a known package subtotal exists.

For optional numeric rates, set `policy.additionalRates.status` to `published` and supply approved `verifiedOn` and `reviewAfter` dates. Then set the relevant integer-cent values. Unapproved or expired optional-rate settings are ignored and remain quotation-based. Do not simply fill missing rates with zero. A genuinely approved zero-cost item may use `0` with a current approval. Subscription periods must remain `monthly` or `annual`. No discount rule is configured.

The effective date is not published, so `effectiveDate` is `null` and the UI describes the source review date instead. Keep source pages, the assistant's published package knowledge and this configuration consistent when the business approves changes. Re-run the build and calculation/API/browser tests after editing rules or rates.

## Quotation, booking and privacy

The estimator passes selections, not client prices. The quotation form displays the full indicative estimate. Estimator-controlled technical answers are changed with **Edit Configuration**; contacts and notes remain editable. Editing carries the draft within this browser tab for up to 30 minutes, consumes it on handover and avoids personal information in URLs. Remove Estimate switches to a normal enquiry. Changing away from the linked service also removes the estimate.

The server binds its recalculated result and pricing-file revision to the review token. A price change before submission requires another review. Status checks use the server's reviewed snapshot, so checking an attempted submission after a price change cannot send a second email. Duplicate identity includes the selected configuration and excludes pricing revisions/source/language. Existing CSRF, origin, honeypot, rate, review, retry and duplicate protections remain in place. Enquiry duplicate state stores hashes/counters, not enquiry content.

Only explicit confirmation calls the existing mail transport. The website/CCTV subjects identify an ESTIMATE ENQUIRY; branded sales email includes the reference, contact details, full configuration, known amounts by period, unknown items, assessment notes, source, timestamp and sales-review note. The configured recipient remains the existing sales mailbox. Success appears only after backend acceptance. Appointment requests still require staff confirmation and fee/availability review.

There is no extra pricing request on the homepage. Calculator modules and public pricing data load on the estimator page or an estimator quotation handover. Existing assistant and quotation modules remain lazy. Source builds run `build-estimator.mjs` before the final SEO pass, generating metadata, navigation links and the sitemap entry.

## Developer checks

Run `npm.cmd run build`, `npm.cmd run check`, and `npm.cmd run test:estimator`. The API and browser suites create a private temporary fake SMTP configuration and send only to a local fixture. They never use production SMTP. The API price-change tests mutate an isolated copy of the public pricing file.

Browser tooling uses the project's development dependencies or `PLAYWRIGHT_MODULE` / `AXE_MODULE`. Set `PORTFOLIO_BROWSER_CHANNEL=msedge` and `CHATBOT_QA_DIR` outside the public root. Existing quotation, booking, homepage, portfolio, SEO and performance suites are retained. A local PHP server does not test Apache `.htaccess` processing or prove production mailbox delivery.

Implementation references: [safe integer handling](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isSafeInteger), [PHP timing-safe comparison used by the existing endpoint](https://www.php.net/manual/en/function.hash-equals.php).
