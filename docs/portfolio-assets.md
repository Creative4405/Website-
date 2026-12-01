# Portfolio asset provenance

Reviewed 15 October 2026. All previews represent actual websites; no artificial website screenshots were generated. Original assets are retained. WebP derivatives use 800px and 1600px desktop widths, with 390px mobile captures.

| Project | Desktop source | Mobile source |
| --- | --- | --- |
| CM Alarm Security | Exact supplied reference: `Pictures/Screenshots/Screenshot 2026-10-15 190106.png` | Captured from the authorised static export in `Downloads/cm-alarm-full-website-public-html`, 390 × 844 |
| Muhluri Bee Holdings | Exact supplied reference: `Pictures/Screenshots/Screenshot 2026-10-15 190131.png` | Captured from the matching current `Downloads/muhluri website/dist` export, 390 × 844 |
| FCG Cloud | Existing `project-fcg-cloud-hosting-platform.png` | Needed: approved 390 × 844 or similar mobile homepage screenshot |
| SK View Supplier | Existing `project-sk-view-supplier.png` | Needed: approved mobile storefront screenshot from the original project |
| Xikalichani Brands | Existing `project-xikalichani-brands.png` | Needed: approved mobile homepage screenshot |
| Ntsako Innovative | Existing `project-ntsako-innovative-solutions.png` | Captured from the public website, 390 × 844 |

An older Muhluri archive was inspected but its outdated mobile design was not used. Client website source files were read for verification, not modified.

The new pages self-host Latin subsets of FCG’s existing Archivo, Manrope, IBM Plex Mono and Playfair Display fonts (approximately 113 KB total), downloaded from Google Fonts. The corresponding SIL Open Font Licences are included under `assets/projects/fonts/`. The existing homepage font setup is preserved.

For projects without mobile assets, the case study displays a clearly labelled “Mobile preview coming soon” panel. It does not squeeze a desktop screenshot into a simulated mobile view. Once a real mobile capture is available, save it under `assets/projects/`, add a `galleryImages` entry with `kind: "mobile"`, and regenerate the portfolio.

## Live website checks

The six requested destinations are retained exactly. A working portfolio link cannot guarantee availability of a separately hosted client website.

- CM Alarm Security: automated web access denied by its protection layer. Used authorised local source and supplied screenshot; did not bypass the protection.
- Muhluri Bee Holdings: HTTP 200 with the expected current company page.
- FCG Cloud: readable service content through web research, but direct automated browser capture was blocked. Used the existing approved desktop screenshot.
- SK View Supplier: HTTP 200 containing a hosting suspension notice, not the storefront. Retained the archived storefront screenshot and requested URL.
- Xikalichani Brands: automated browser access blocked. Used the existing approved desktop screenshot.
- Ntsako Innovative: HTTP 200 with the expected company page; mobile capture succeeded.

Copy is grounded in the user's brief, existing approved portfolio descriptions, screenshots and available client source. No conversion figures, visitor totals, testimonials, payment integrations or unsupported technology stacks were added. `evidence` fields in the project data document the content basis without appearing in the public UI.
