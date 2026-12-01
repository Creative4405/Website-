# FCG Connected Systems

The public homepage now uses a 3D-first editorial composition, the existing FCG logo, fonts and navy/teal palette. The HTML, PHP and vanilla JavaScript architecture remains the foundation. An optional, lazy-loaded React island uses Motion for React for the live 3D caption; the content and controls do not depend on it.

## Maintained sources

- `scripts/hero-slider.mjs`, `src/hero-slides.json`, `assets/hero-slider.js`: five slides, responsive poster selection, links, keyboard/pause controls and photography fallback.
- `assets/homepage-nexus.css` and `assets/homepage-flagship-20261102.css`: the homepage visual system and flagship refinements.
- `scripts/services-bento.mjs`: six existing service destinations and their short service labels.
- `src/homepage-motion.js`: Motion 14.7.1 choreography, section/timeline reveals, service/project interactions and button feedback.
- The hero uses a larger static 3D stage and responsive light field. Fine-pointer desktops receive subtle pointer depth; reduced motion removes that movement. Live WebGL stays opt-in.
- `src/flagship-stage.jsx`, `scripts/build-flagship-stage.mjs`: optional React 19.3.1 / Motion 14.7.1 caption, built as a separate bundle and requested only when live 3D is ready.
- `src/it-hero-scene.js`, `src/hero-machine-loader.js`: Three.js 0.186.1 interactive IT system with an optional scroll-driven camera tour. Downloaded only after Explore live 3D. Animation is opt-in; rendering stops when idle, hidden or offscreen. Reduced motion supplies static views and native controls.
- `assets/fcg-system.css`, `scripts/build-navigation.mjs`: shared public navigation/footer treatment, with a restrained inner-page hero treatment. Protected portal/auth PHP and the standalone receipt are excluded.
- Public inner pages share the typography, card treatments and decorative 3D hero art in `assets/fcg-system.css`. `build-navigation.mjs` assigns service-specific `fcg-visual-*` classes when applying the public shell; other inner pages use the connected-system overview. Artwork is decorative and has no JavaScript or WebGL dependency.
- `assets/nexus/`, `src/nexus-posters.json`: transparent WebP exports from the actual IT scene, with 720px variants. They are illustrative technology, not claimed customer work.

Run `npm run build` to regenerate HTML, CSS/JS bundles, metadata and sitemap through the existing workflow. Run `npm run check` for content, route, SEO and pricing checks. `test:nexus` tests the new poster-first contract; the older signature-hero photography-first assertions describe the superseded presentation.

## Poster regeneration

In a local browser, open live 3D and use `FCGHeroMachineDebug.capture(1800,1350)`. The helper renders a separate camera aspect, crops transparent bounds with padding, exports WebP, and restores the live renderer. Capture overview for system, then the web, security, infrastructure and cloud modules for the remaining assets. Resize exports to 720px wide for the small variants and keep the actual width descriptors in `src/nexus-posters.json` and the hero slider sources synchronized.

Content is visible without JavaScript. The initial hero loads a responsive static 3D render, without the WebGL bundle or hidden photography. Each service slide selects its own composition. Live 3D and original photography remain accessible through the existing native controls. CSS first-paint movement is cancelled when Motion takes ownership of slide transitions.

No deployment or production form submission is part of this local implementation. Component attribution/licensing context remains in `docs/hero-machine-integration.md`. 21st.dev was unavailable in this session; this design is custom and does not claim to use that integration.
