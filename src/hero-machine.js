import { initMachineScene } from './it-hero-scene.js';

// Loaded only after the visitor requests the interactive scene. The existing
// hero content, photography and slider remain independent of this bundle.
window.FCGHeroMachineMount = (root, options) => initMachineScene(root, getComputedStyle(root).fontFamily, {
  embedded: true,
  ...options
});
