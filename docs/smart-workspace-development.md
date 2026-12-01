# Smart Workspace 360? local implementation

The local `/smart-workspace/` page uses the existing HTML/PHP site architecture. The room navigator and its service categories are driven by `src/smart-workspace-zones.json`, `src/smart-workspace-state.js` and `src/smart-workspace-floorplan.js`; `src/smart-workspace-quotation.js` hands a draft to the existing quotation flow. No request is submitted by the handoff.

`src/smart-workspace-scene.js` is an original, interactive Three.js **schematic**, not a finished architectural digital twin. It is loaded on request, runs only on interaction or during camera transitions, and has a room navigator and a no-JavaScript information fallback. The tour is opt-in and disabled under reduced motion. `scripts/build-smart-workspace.mjs` creates the generated bundles as part of `npm run build`.

Outstanding: detailed licensed or original architectural and equipment models, device-level hotspots and information, richer layers, full-screen and exit controls, performance and real-device profiling, and a proper homepage visual preview. The present schematic does not meet the brief?s final visual quality standard and must not be presented as the finished experience. Service and product claims require verification; no partnerships are implied.

No production deployment has been performed.

## Local iteration

The procedural scene now includes additional room furnishings, topic markers, an illustrative connection pathway, optional tour-driven data movement, and a 3D exit. Canvas markers and equivalent keyboard-accessible topic buttons open related service information. A generated image of the scene is used by the homepage preview. These models are still simplified conceptual geometry, not a finished architectural digital twin. Product-specific models, detailed information and real-device performance profiling remain open.

## Motion and interaction milestone

The local experience supports previous, next, pause, resume and exit for the tour, plus optional fullscreen. Topic selection focuses its marker and presents verified service descriptions; selected services hand off to the existing editable quotation form. Network paths and illustrative security coverage respond to filters, with motion only while the opt-in tour runs. Reduced motion disables autoplay and uses immediate camera transitions. The 3D artwork remains schematic: detailed accurate equipment models, full device-specific explanations, realistic architectural materials and real-device performance profiling remain incomplete.
