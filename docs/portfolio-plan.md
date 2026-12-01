# Portfolio implementation plan

Reviewed 15 October 2026 before implementation.

- Keep the static HTML, CSS and JavaScript architecture and folder/index.html routes. Leave portal, cloud systems, forms and hosting configuration intact.
- No Git repository is configured. Original HTML, CSS, JS, sitemap and hosting configuration backed up outside the web root at `C:/Users/admin/.codex/portfolio-redesign-20261015/before.zip`; hashes recorded alongside it.
- Preserve FCG navy/teal colours, logo, existing fonts, package dropdown, theme switch, contact widget and footer.
- Maintain project information in `src/projects.json`. Generate crawlable HTML for the homepage section, `/projects/` and six detail pages with a dependency-free Node script. No database or new runtime framework.
- Use the four existing screenshots and the two exact user-supplied screenshots found in Pictures/Screenshots. Use real mobile captures from local client exports where available. Record missing captures rather than fabricate them.
- Add scoped portfolio CSS, progressive filter controls, native-dialog image enlargement, reduced-motion support, unique metadata, breadcrumbs, JSON-LD and sitemap entries.
- Update existing public navigation links with small targeted changes. Back up before editing; keep original project images.
- Verify static links, metadata, image loads, filters, gallery keyboard behavior, responsive layouts, themes and preservation of existing functionality. Report external-site and browser-test limits honestly.
