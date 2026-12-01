// The scene markup is scoped and decorative; native controls live outside the
// canvas so every view is available to keyboard and touch users.
export function renderHeroMachine() {
  return `<div class="fcg-hero-machine" id="fcg-hero-machine" data-fcg-machine aria-hidden="true" hidden>
    <div id="fcg-machine-scene"></div><div id="fcg-machine-labels"></div><div class="fcg-stage-caption" data-stage-caption aria-hidden="true"></div>
    <div id="fcg-machine-tooltip"><strong></strong><p></p></div>
  </div>`;
}

export function renderMachineControls() {
  return `<div class="fcg-machine-slot"><div class="fcg-machine-tools" data-machine-tools hidden>
    <button type="button" data-machine-open aria-controls="fcg-hero-machine" aria-expanded="false">Explore live 3D<span aria-hidden="true"> ↗</span></button>
    <div class="fcg-machine-actions" data-machine-actions hidden>
      <button type="button" data-machine-play aria-pressed="false">Animate 3D</button>
      <button type="button" data-machine-tour aria-pressed="false">Scroll tour</button>
      <details><summary>3D controls</summary><div class="fcg-machine-options">
        <label>System view<select data-machine-mode><option value="assembled">Connected system</option><option value="cutaway">Inside the infrastructure</option><option value="stations">Explore modules</option><option value="order">Data flow</option></select></label>
        <label>Camera view<select data-machine-camera><option value="overview">Overview</option><option value="side">Side</option><option value="top">Top</option><option value="station">Module</option><option value="flight">Orbit view</option></select></label>
        <label>Explore a module<select data-machine-station><option value="engine">IT infrastructure</option><option value="admin">Networking</option><option value="storefront">Web &amp; digital</option><option value="cabinet">Security &amp; CCTV</option><option value="cashdesk">Cloud &amp; VoIP</option></select></label>
        <p>Illustrative connected IT systems. Drag to rotate on a desktop; use these controls on touch devices.</p>
        <a class="fcg-machine-service-link" data-machine-service href="/services/it-support/">Explore IT Support &amp; Maintenance <span aria-hidden="true">?</span></a>
        <a class="fcg-machine-service-link" data-machine-voip href="/services/voip/" hidden>Explore VoIP &amp; Communication Systems <span aria-hidden="true">?</span></a>
        <p class="fcg-machine-credit">Scene adapted from <a href="https://github.com/eugeneshilow/agentic-3d-templates" target="_blank" rel="noopener noreferrer">Agentic Factory</a> by Eugene Shilow.</p>
      </div></details>
    </div>
    <span data-machine-status role="status" aria-live="polite"></span>
  </div></div>`;
}
