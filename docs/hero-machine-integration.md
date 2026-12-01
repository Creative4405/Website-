# Hero machine integration

Future Creative Group's homepage keeps its HTML, CSS, vanilla JavaScript and PHP architecture. The supplied component provided the initial interaction reference; its factory model has been replaced with purpose-built IT infrastructure geometry for FCG. No React, shadcn, Tailwind or TypeScript runtime is needed.

## Maintained sources and build

- `src/it-hero-scene.js`: maintained vanilla JavaScript scene: server racks, network switches and patch leads, security shield/CCTV, cloud/VoIP hosting layers, a web interface and animated data paths. The obsolete video-factory source is no longer shipped or built.
- `src/hero-machine.js`: small bundle entry exposing the scene mount function.
- `src/hero-machine-loader.js`: progressive enhancement, native control wiring, one-download/one-mount guard and fallback behavior. Appended to the existing generated homepage JavaScript.
- `scripts/hero-machine.mjs`: scoped scene markup and accessible HTML controls, inserted by the existing hero renderer.
- `assets/hero-machine.css`: scoped responsive styling using the site's existing fonts and navy/teal identity.
- `scripts/build-hero-machine.mjs`: bundles the locally installed `three@0.186.1` and its official addons through the existing esbuild workflow. `npm run build` invokes it.
- `scripts/test-hero-machine.mjs`: rendered browser integration tests, available as `npm run test:hero-machine`.

The correct source path in this project is `src/`, with maintained CSS in `assets/`. A React-oriented `components/ui` directory would not be used by this site's runtime or build. It was therefore not introduced for the vanilla adaptation selected by the user.

Generated output: `assets/hero-machine.js`, `assets/homepage.js`, the homepage CSS bundles/performance stylesheet, and `index.html`. Rebuild with `npm.cmd run build`; do not hand-edit generated output.

## Experience and accessibility

The existing five-slide hero remains the first usable frame, including its original text, imagery, links, keyboard controls, announcements and pause behavior. “Explore 3D” downloads and initializes the scene only after activation. It starts paused. “Show photography” restores the original visual presentation without rebuilding the scene.

The IT system uses a wide visual field beside the headline on desktop and a separate visual band below the headline on smaller screens. Native controls expose the connected system, infrastructure interior, individual modules and data-flow views, plus five cameras and five module choices. The canvas is decorative to assistive technology; its equivalent controls and state are ordinary HTML. No content depends on hovering over the canvas. Touch devices retain vertical scrolling and use the native controls for views. New controls stay clear of the existing fixed contact actions on narrow screens.

“Animate 3D” explicitly starts simulation. Paused scenes have no permanent frame loop; frames are requested for user interaction, short view changes and responsive resizing. Rendering also stops offscreen and in hidden tabs. Mobile animation is capped at 30 frames per second, with limited pixel ratio and shadow resolution. Continuous automatic orbiting was removed.

Reduced-motion users receive a static 3D view, immediate camera/mode changes and disabled simulation. Live preference changes stop playback. The original hero Pause control also pauses the machine. Photography, content and all original actions stay available if JavaScript, the 3D bundle or WebGL fails. No loading screen blocks the homepage.

No store, context provider, account data, remote model, stock image or icon dependency is needed. The supplied `height` prop becomes responsive CSS; `embed` is always true; `onReady` reveals the scene only after a rendered frame; `onStation` synchronizes the accessible station control.

There are no film reels, checkout counters, sales receipts, fictional customer names or sample prices. The IT scene is labelled an illustrative concept; it makes no claim about a real FCG product or customer.

## Attribution and licence

Adapted from **Agentic Factory** by Eugene Shilow / vibecoding.tech, supplied by the user and published at <https://github.com/eugeneshilow/agentic-3d-templates>. The repository's stated licence permits personal and commercial project use, including client websites, and prohibits redistribution or resale of the templates as templates/starters. Attribution is retained in the source, bundle and the 3D controls. This integration is for the FCG website, not a redistributable starter.

Three.js is MIT licensed; its licence notice is retained in the built bundle. Official installation guidance: <https://threejs.org/manual/pages/installation.html>.

## Browser checks

Serve locally, then set `MACHINE_BASE_URL` (default `http://127.0.0.1:8877`) and `MACHINE_QA_DIR` to an artifact folder outside the public site. Run `npm.cmd run test:hero-machine`. Optional `PLAYWRIGHT_MODULE` and `AXE_MODULE` overrides select existing local browser tooling. Run `npm.cmd run check` for the site's existing content, link, SEO and estimator contracts.

Testing does not submit enquiries, publish the site or contact customers. See the local QA report for captures, recordings, dependency audit, performance measurements and device-testing limitations.
