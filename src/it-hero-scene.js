/* FCG connected IT systems: purpose-built procedural geometry.
 * Interaction/layout reference: Agentic Factory by Eugene Shilow / vibecoding.tech,
 * https://github.com/eugeneshilow/agentic-3d-templates (project use permitted;
 * redistribution as a template/starter prohibited). Three.js is MIT licensed.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function initMachineScene(root, fontFamily, options = {}) {
  const cleanups = [], geometries = new Set(), materials = new Set(), textures = new Set();
  const cache = new Map(), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(33, 1, .1, 150);
  let renderer, controls, environment, raf = 0, disposed = false, contextLost = false;
  let inViewport = true, width = 1, height = 1, sized = false, ready = false;
  let mode = 'assembled', cameraMode = 'overview', selected = 'engine', hovered = null;
  let playing = false, touring = false, simTime = 0, frames = 0, spread = 0, lastFrame = performance.now();
  let cameraMoving = false, renderFrame = () => {}, dragging = false, down = null;
  const targetPosition = new THREE.Vector3(), targetLook = new THREE.Vector3();
  const viewDirection = new THREE.Vector3(10.5, 10.8, 17).normalize();
  const cutPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10);
  let distance = 25;
  const $ = id => root.querySelector(`#fcg-machine-${id}`);
  const listen = (target, type, fn, opts) => {
    target.addEventListener(type, fn, opts);
    cleanups.push(() => target.removeEventListener(type, fn, opts));
  };
  function requestRender() {
    if (!disposed && !contextLost && inViewport && !document.hidden && !raf) {
      raf = requestAnimationFrame(now => { raf = 0; renderFrame(now); });
    }
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    raf = 0;
    for (const fn of cleanups.reverse()) fn();
    controls?.dispose();
    geometries.forEach(g => g.dispose());
    materials.forEach(m => m.dispose());
    textures.forEach(t => t.dispose());
    environment?.dispose();
    renderer?.dispose();
    renderer?.forceContextLoss();
    renderer?.domElement.remove();
    if ($('labels')) $('labels').replaceChildren();
    delete window.FCGHeroMachine;
    delete window.FCGHeroMachineDebug;
  }
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(devicePixelRatio, root.clientWidth < 900 ? 1.25 : 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.localClippingEnabled = true;
    $('scene').append(renderer.domElement);
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = .08;
    controls.enablePan = controls.enableZoom = false;
    controls.enabled = !matchMedia('(pointer: coarse)').matches;
    controls.minPolarAngle = .09;
    controls.maxPolarAngle = Math.PI * .47;
    controls.rotateSpeed = .45;
    renderer.domElement.style.touchAction = 'pan-y';
    const pmrem = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment();
    environment = pmrem.fromScene(room, .04);
    scene.environment = environment.texture;
    scene.environmentIntensity = .65;
    room.dispose(); pmrem.dispose();
    scene.add(new THREE.HemisphereLight(0xddeef8, 0x071521, 2));
    const key = new THREE.DirectionalLight(0xeaf8ff, 4);
    key.position.set(-4, 12, 7); key.castShadow = true;
    key.shadow.mapSize.set(root.clientWidth < 900 ? 512 : 1024, root.clientWidth < 900 ? 512 : 1024);
    Object.assign(key.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: .5, far: 35 });
    key.shadow.normalBias = .035; scene.add(key);
    const rim = new THREE.DirectionalLight(0x7fd8eb, 3);
    rim.position.set(5, 7, -8); scene.add(rim);
    const makeMaterial = (color, extra = {}) => {
      const m = new THREE.MeshStandardMaterial({ color, metalness: .5, roughness: .32, ...extra });
      materials.add(m); return m;
    };
    const M = {
      navy: makeMaterial(0x102c3b), dark: makeMaterial(0x07131e), steel: makeMaterial(0x7a98a8, { metalness: .85 }),
      silver: makeMaterial(0xbfcdd4, { metalness: .78 }), white: makeMaterial(0xdcecf0),
      teal: makeMaterial(0x26adc4), black: makeMaterial(0x030b13),
      glow: makeMaterial(0x54d6e8, { emissive: 0x26adc4, emissiveIntensity: 1.3 }),
      trace: makeMaterial(0x21788e, { emissive: 0x167188, emissiveIntensity: .7 }),
      shell: makeMaterial(0x15374a, { clippingPlanes: [cutPlane], clipShadows: true, side: THREE.DoubleSide })
    };
    function geometry(key, create) {
      if (!cache.has(key)) { const g = create(); cache.set(key, g); geometries.add(g); }
      return cache.get(key);
    }
    function mesh(parent, g, m, x = 0, y = 0, z = 0) {
      geometries.add(g);
      const object = new THREE.Mesh(g, m); object.position.set(x, y, z);
      object.castShadow = object.receiveShadow = true; parent.add(object); return object;
    }
    function box(parent, w, h, d, x, y, z, m = M.navy, radius = .035) {
      const g = geometry(`b${w},${h},${d},${radius}`, () => radius ? new RoundedBoxGeometry(w, h, d, 1, radius) : new THREE.BoxGeometry(w, h, d));
      return mesh(parent, g, m, x, y, z);
    }
    function cylinder(parent, radius, h, x, y, z, m = M.steel, sides = 24) {
      return mesh(parent, geometry(`c${radius},${h},${sides}`, () => new THREE.CylinderGeometry(radius, radius, h, sides)), m, x, y, z);
    }
    function sphere(parent, radius, x, y, z, m = M.white) {
      return mesh(parent, geometry(`s${radius}`, () => new THREE.SphereGeometry(radius, 20, 12)), m, x, y, z);
    }
    function path(parent, points, radius = .016, material = M.trace) {
      const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
      mesh(parent, new THREE.TubeGeometry(curve, 36, radius, 6, false), material);
      return curve;
    }
    function screen(parent, w, h, x, y, z, title, subtitle = '') {
      const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 320;
      const c = canvas.getContext('2d'); c.fillStyle = '#091b29'; c.fillRect(0, 0, 640, 320);
      c.fillStyle = '#43c7dc'; c.fillRect(28, 34, 48, 5);
      c.font = `600 31px ${fontFamily}`; c.fillStyle = '#f1f8fb'; c.fillText(title, 28, 95);
      c.font = `500 19px ${fontFamily}`; c.fillStyle = '#a5cad7'; c.fillText(subtitle, 28, 136);
      for (let i = 0; i < 3; i++) {
        c.fillStyle = '#143e50'; c.fillRect(28 + i * 198, 176, 182, 101);
        c.fillStyle = '#47c4d6'; c.fillRect(43 + i * 198, 191, 37, 4);
        c.fillStyle = '#6a91a4'; c.fillRect(43 + i * 198, 220, 125, 3); c.fillRect(43 + i * 198, 235, 91, 3);
      }
      const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; textures.add(texture);
      const material = makeMaterial(0xffffff, { map: texture, metalness: 0, roughness: .5, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: .25 });
      return mesh(parent, new THREE.PlaneGeometry(w, h), material, x, y, z);
    }
    const board = new THREE.Group(); scene.add(board);
    box(board, 11.8, .22, 7.35, 0, -.12, 0, M.dark, .12);
    box(board, 11.64, .035, 7.19, 0, .01, 0, M.steel, .06);
    box(board, 11.52, .035, 7.06, 0, .04, 0, M.navy, .04);
    for (let x = -5; x <= 5; x += .5) box(board, .008, .004, 6.6, x, .065, 0, M.dark, 0);
    for (let z = -3; z <= 3; z += .5) box(board, 11, .004, .008, 0, .065, z, M.dark, 0);
    const plaque = screen(board, 3.1, .48, -2.7, .083, 3.0, 'FUTURE CREATIVE GROUP', 'CONNECTED TECHNOLOGY');
    plaque.rotation.x = -Math.PI / 2;
    const hub = new THREE.Group(); hub.position.set(0, .1, 0); board.add(hub);
    cylinder(hub, .72, .22, 0, .12, 0, M.dark, 6);
    cylinder(hub, .66, .035, 0, .25, 0, M.glow, 6);
    cylinder(hub, .59, .06, 0, .28, 0, M.navy, 6);
    const hubText = screen(hub, .72, .36, 0, .318, 0, 'FCG', 'IT SYSTEMS'); hubText.rotation.x = -Math.PI / 2;
    const definitions = [
      { id: 'engine', name: 'IT infrastructure', desc: 'Server infrastructure and IT support.', pos: [-3.55, .08, -.9] },
      { id: 'admin', name: 'Networking', desc: 'Connected business networks and communications.', pos: [-.75, .08, -2.2] },
      { id: 'storefront', name: 'Web & digital', desc: 'Websites and digital experiences for business.', pos: [3.05, .08, 1.65] },
      { id: 'cabinet', name: 'Security', desc: 'Security systems and CCTV.', pos: [-1.15, .08, 2.05] },
      { id: 'cashdesk', name: 'Cloud & VoIP', desc: 'Cloud services, hosting and VoIP.', pos: [2.85, .08, -1.9] }
    ];
    const stations = definitions.map((d, i) => {
      const group = new THREE.Group(); group.position.fromArray(d.pos); board.add(group);
      const glow = makeMaterial(0x268da6, { emissive: 0x26adc4, emissiveIntensity: .45 });
      box(group, 2.25, .09, 1.8, 0, .06, 0, glow, .08);
      box(group, 2.16, .07, 1.71, 0, .14, 0, M.dark, .05);
      const label = document.createElement('div'); label.className = 'station-label';
      label.innerHTML = `<div class="label-card"><div class="label-title"><span>${String(i + 1).padStart(2, '0')}</span>${d.name}</div><div class="label-meta">Connected IT systems</div></div>`;
      $('labels').append(label);
      return { ...d, group, glow, label, base: new THREE.Vector3(...d.pos) };
    });
    // Infrastructure: two server racks, exposed blades, front panels and LEDs.
    const infrastructure = stations[0].group;
    for (const x of [-.48, .49]) {
      box(infrastructure, .91, 2.65, 1.27, x, 1.52, -.06, M.shell, .055);
      box(infrastructure, .81, 2.46, .025, x, 1.51, .59, M.black, 0);
      for (let row = 0; row < 7; row++) {
        const y = .47 + row * .3;
        box(infrastructure, .72, .23, .93, x, y, .12, M.steel, .018);
        box(infrastructure, .67, .19, .025, x, y, .602, M.dark, .008);
        for (let vent = 0; vent < 5; vent++) box(infrastructure, .065, .025, .012, x - .23 + vent * .07, y + .025, .62, M.navy, 0);
        box(infrastructure, .035, .035, .014, x + .25, y + .04, .622, M.glow, 0);
      }
      box(infrastructure, .75, .035, 1.0, x, 2.85, -.06, M.teal, .008);
    }
    // Network core: switches, RJ45 ports, patch leads and wireless antennas.
    const network = stations[1].group;
    for (let level = 0; level < 3; level++) {
      const y = .4 + level * .28;
      box(network, 1.95, .23, 1.15, 0, y, 0, level === 2 ? M.silver : M.navy, .04);
      for (let port = 0; port < 8; port++) {
        box(network, .16, .1, .025, -.78 + port * .22, y, .59, M.black, .004);
        box(network, .04, .018, .016, -.8 + port * .22, y + .075, .602, M.glow, 0);
      }
    }
    for (const x of [-.8, .8]) cylinder(network, .035, .88, x, 1.28, -.4, M.dark, 12);
    for (let n = 0; n < 3; n++) path(network, [[-.65 + n * .3, .96, .62], [-.65 + n * .3, .7, 1], [.6, .26, .9 - n * .1]], .018, M.teal);
    // Digital: a real 3D monitor with an illustrative FCG website interface.
    const digital = stations[2].group;
    box(digital, 1.95, .12, 1.05, 0, .28, .2, M.silver, .07);
    box(digital, .3, .72, .2, 0, .68, -.18, M.steel, .025);
    box(digital, 2.25, 1.49, .15, 0, 1.53, -.16, M.dark, .07);
    screen(digital, 2.11, 1.31, 0, 1.55, -.075, 'FUTURE CREATIVE GROUP', 'Websites & digital experiences');
    box(digital, 1.42, .06, .5, 0, .38, .52, M.dark, .025);
    for (let row = 0; row < 3; row++) for (let col = 0; col < 9; col++) box(digital, .11, .012, .075, -.57 + col * .14, .416, .39 + row * .13, M.steel, 0);
    // Security: dimensional shield/check plus a CCTV camera, not a checkout.
    const security = stations[3].group;
    const shield = new THREE.Shape();
    shield.moveTo(0, 1); shield.lineTo(.67, .7); shield.lineTo(.56, -.2); shield.quadraticCurveTo(.35, -.65, 0, -.9); shield.quadraticCurveTo(-.35, -.65, -.56, -.2); shield.lineTo(-.67, .7); shield.closePath();
    const shieldMesh = mesh(security, new THREE.ExtrudeGeometry(shield, { depth: .12, bevelEnabled: true, bevelThickness: .045, bevelSize: .045, bevelSegments: 2, steps: 1 }), M.teal, -.18, 1.3, .18);
    shieldMesh.rotation.y = .12;
    path(security, [[-.53, 1.31, .39], [-.27, 1.05, .39], [.2, 1.63, .39]], .055, M.white);
    cylinder(security, .06, 1.2, .72, .84, -.3, M.steel, 12);
    box(security, .66, .4, .72, .72, 1.57, -.23, M.white, .08);
    const lens = cylinder(security, .15, .08, .72, 1.57, .17, M.black); lens.rotation.x = Math.PI / 2;
    const lensRing = mesh(security, new THREE.TorusGeometry(.16, .025, 8, 24), M.teal, .72, 1.57, .22);
    lensRing.rotation.y = 0;
    // Cloud/VoIP: cloud cluster over hosting layers, with a handset silhouette.
    const cloud = stations[4].group;
    for (let row = 0; row < 3; row++) {
      box(cloud, 1.65, .2, 1.05, 0, .4 + row * .28, 0, row === 2 ? M.teal : M.silver, .055);
      for (let led = 0; led < 4; led++) box(cloud, .07, .035, .02, -.56 + led * .18, .4 + row * .28, .54, M.glow, 0);
    }
    box(cloud, 1.55, .47, .65, 0, 1.66, 0, M.white, .2);
    sphere(cloud, .45, -.49, 1.82, 0); sphere(cloud, .61, .01, 2.01, 0); sphere(cloud, .43, .53, 1.83, 0);
    path(cloud, [[-.38, 1.59, .57], [-.28, 1.41, .66], [.1, 1.34, .67], [.38, 1.5, .59]], .065, M.teal);
    // Fine circuit traces replace the factory conveyor. Packets move only on request.
    const traces = new THREE.Group(); board.add(traces);
    const curves = stations.map(s => path(traces, [[0, .13, 0], [s.base.x * .35, .13, s.base.z * .25], [s.base.x * .7, .13, s.base.z], [s.base.x, .17, s.base.z]], .017));
    const packets = curves.map((curve, i) => ({ curve, mesh: sphere(scene, .065, 0, .2, 0, M.glow), phase: i / curves.length }));
    // Small, bounded data points only appear while the visitor plays the scene.
    const particleGeometry = new THREE.BufferGeometry();
    const particleBase = new Float32Array(36 * 3);
    for (let i = 0; i < 36; i++) {
      particleBase[i * 3] = Math.sin(i * 12.19) * 5.2;
      particleBase[i * 3 + 1] = .4 + (i % 7) * .36;
      particleBase[i * 3 + 2] = Math.cos(i * 8.71) * 3.0;
    }
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particleBase.slice(), 3));
    geometries.add(particleGeometry);
    const particleMaterial = new THREE.PointsMaterial({ color: 0x87e7f2, size: .055, transparent: true, opacity: .35, depthWrite: false });
    materials.add(particleMaterial);
    const particles = new THREE.Points(particleGeometry, particleMaterial); particles.visible = false; scene.add(particles);
    // Merge static meshes by material in each independently movable module.
    function compact(group) {
      group.updateWorldMatrix(true, true);
      const inverse = group.matrixWorld.clone().invert(), batches = new Map();
      group.traverse(object => {
        if (!object.isMesh || Array.isArray(object.material)) return;
        const key = object.material.uuid;
        if (!batches.has(key)) batches.set(key, []);
        batches.get(key).push(object);
      });
      for (const list of batches.values()) {
        if (list.length < 2) continue;
        const source = list.map(object => {
          const g = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
          return g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, object.matrixWorld));
        });
        const merged = mergeGeometries(source, false); source.forEach(g => g.dispose());
        if (!merged) continue;
        for (const object of list) object.removeFromParent();
        mesh(group, merged, list[0].material);
      }
    }
    for (const station of stations) {
      compact(station.group);
      station.group.traverse(object => { object.userData.station = station.id; });
    }
    function cameraGoal() {
      if (cameraMode === 'station') {
        const module = stations.find(s => s.id === selected);
        targetLook.copy(module.group.position).add(new THREE.Vector3(0, 1.2, 0));
        targetPosition.copy(targetLook).addScaledVector(viewDirection, width <= 1100 ? 8.5 : 11);
      } else {
        targetLook.set(0, .9, 0);
        const d = distance * (mode === 'stations' ? 1.13 : 1);
        // Stay inside OrbitControls' polar limit so a top-view transition can
        // settle instead of continually chasing an unreachable camera angle.
        if (cameraMode === 'top') targetPosition.set(.01, Math.cos(.12) * d, Math.sin(.12) * d).add(targetLook);
        else if (cameraMode === 'side') targetPosition.set(13, 5, 20).normalize().multiplyScalar(d).add(targetLook);
        else targetPosition.copy(viewDirection).multiplyScalar(d).add(targetLook);
      }
    }
    function layout() {
      if (!root.clientWidth || !root.clientHeight) return;
      width = root.clientWidth; height = root.clientHeight; sized = true;
      renderer.setSize(width, height); camera.aspect = width / height;
      const mobile = width <= 1100;
      camera.setViewOffset(width, height, mobile ? 0 : -width * .24, 0, width, height);
      const nexus = root.closest('[data-experience="nexus"]');
      distance = Math.max((nexus ? 13.2 : 17.3) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect * (mobile ? .91 : .55)), (nexus ? 8.2 : 11.5) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * .85)) * (mobile ? .97 / 1.15 : 1 / 1.1);
      camera.updateProjectionMatrix(); cameraGoal(); camera.position.copy(targetPosition); controls.target.copy(targetLook); controls.update(); cameraMoving = false; requestRender();
    }
    function play() { if (reduced.matches) return false; touring = false; playing = true; lastFrame = performance.now(); requestRender(); return true; }
    function pause() { playing = false; touring = false; cameraMoving = false; requestRender(); return true; }
    function scrollCamera() {
      if (!touring || reduced.matches || dragging || !inViewport || document.hidden) return;
      const rect = root.getBoundingClientRect();
      const progress = THREE.MathUtils.clamp((innerHeight - rect.top) / (innerHeight + rect.height), 0, 1);
      targetLook.set(0, .9, 0);
      targetPosition.copy(viewDirection).applyAxisAngle(new THREE.Vector3(0, 1, 0), (progress - .5) * .55).multiplyScalar(distance).add(targetLook);
      cameraMoving = true; requestRender();
    }
    function setScrollTour(enabled) {
      if (enabled && reduced.matches) return false;
      touring = !!enabled; playing = false;
      if (touring) { mode = 'assembled'; cameraMode = 'overview'; scrollCamera(); }
      else { cameraMoving = false; requestRender(); }
      return true;
    }
    function setMode(name) {
      const value = ({ assembled: 'assembled', system: 'assembled', cutaway: 'cutaway', inside: 'cutaway', stations: 'stations', modules: 'stations', order: 'order', 'data flow': 'order', 'one order': 'order' })[String(name).toLowerCase()];
      if (!value) return false;
      touring = false;
      mode = value;
      if (mode === 'order') { simTime = 0; play(); cameraMode = 'overview'; }
      else if (cameraMode === 'station') cameraMode = 'overview';
      cameraGoal(); cameraMoving = true; requestRender(); return true;
    }
    function setCamera(name) {
      const value = String(name).toLowerCase();
      if (!['overview', 'side', 'top', 'station', 'flight'].includes(value)) return false;
      touring = false;
      cameraMode = value; if (mode === 'order') mode = 'assembled';
      cameraGoal(); cameraMoving = true; requestRender(); return true;
    }
    function focusStation(id) {
      if (!stations.some(s => s.id === id)) return false;
      touring = false;
      selected = id; cameraMode = 'station'; if (mode === 'order') mode = 'assembled';
      cameraGoal(); cameraMoving = true; requestRender(); return true;
    }
    window.FCGHeroMachine = { play, pause, setMode, setCamera, focusStation, setScrollTour };
    const ray = new THREE.Raycaster(), pointer = new THREE.Vector2(), anchor = new THREE.Vector3();
    function pick(event) {
      const r = renderer.domElement.getBoundingClientRect();
      pointer.set((event.clientX - r.left) / r.width * 2 - 1, -(event.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(stations.map(s => s.group), true)[0];
      return hit ? stations.find(s => s.id === hit.object.userData.station) : null;
    }
    listen(renderer.domElement, 'pointermove', event => {
      if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 5) down.moved = true;
      if (dragging || event.pointerType === 'touch') return;
      const station = pick(event); hovered = station?.id || null;
      renderer.domElement.style.cursor = station ? 'pointer' : 'grab';
      const tooltip = $('tooltip'); tooltip.classList.toggle('visible', !!station);
      if (station) {
        const r = root.getBoundingClientRect(); tooltip.querySelector('strong').textContent = station.name; tooltip.querySelector('p').textContent = station.desc;
        tooltip.style.left = Math.max(10, Math.min(width - 230, event.clientX - r.left + 12)) + 'px'; tooltip.style.top = Math.max(10, Math.min(height - 90, event.clientY - r.top - 65)) + 'px';
      }
      requestRender();
    });
    listen(renderer.domElement, 'pointerleave', () => { hovered = null; $('tooltip').classList.remove('visible'); requestRender(); });
    listen(renderer.domElement, 'pointerdown', event => { down = { x: event.clientX, y: event.clientY, moved: false }; });
    listen(renderer.domElement, 'pointerup', event => {
      if (!down || down.moved) return;
      const station = pick(event); down = null;
      if (station) { focusStation(station.id); options.onStation?.(station.id); }
    });
    listen(controls, 'start', () => { dragging = true; touring = false; cameraMoving = false; options.onStation?.(); requestRender(); });
    listen(controls, 'end', () => { dragging = false; requestRender(); });
    listen(controls, 'change', requestRender);
    listen(window, 'resize', layout);
    listen(window, 'scroll', scrollCamera, { passive: true });
    const resize = new ResizeObserver(layout); resize.observe(root); cleanups.push(() => resize.disconnect());
    const intersection = new IntersectionObserver(entries => { inViewport = entries[0].isIntersecting; lastFrame = performance.now(); requestRender(); }, { threshold: .01 });
    intersection.observe(root); cleanups.push(() => intersection.disconnect());
    listen(document, 'visibilitychange', () => { lastFrame = performance.now(); requestRender(); });
    listen(reduced, 'change', () => { if (reduced.matches) pause(); requestRender(); });
    listen(renderer.domElement, 'webglcontextlost', event => { event.preventDefault(); contextLost = true; options.onError?.(); });
    listen(renderer.domElement, 'webglcontextrestored', () => { contextLost = false; lastFrame = performance.now(); options.onRestore?.(); requestRender(); });
    renderFrame = now => {
      if (!inViewport || contextLost || document.hidden || disposed) return;
      if (playing && width <= 1100 && now - lastFrame < 1000 / 30) { requestRender(); return; }
      const dt = Math.max(.001, Math.min((now - lastFrame) / 1000, .045)); lastFrame = now;
      if (playing) simTime += dt;
      particles.visible = playing;
      if (playing) {
        const positions = particleGeometry.attributes.position;
        for (let i = 0; i < 36; i++) positions.array[i * 3 + 1] = particleBase[i * 3 + 1] + Math.sin(simTime * .8 + i) * .1;
        positions.needsUpdate = true;
      }
      const ease = reduced.matches ? 1 : 1 - Math.exp(-dt * 5);
      spread = THREE.MathUtils.lerp(spread, mode === 'stations' ? 1 : 0, ease);
      cutPlane.constant = THREE.MathUtils.lerp(cutPlane.constant, mode === 'cutaway' ? .99 : 10, ease);
      stations.forEach((s, i) => {
        s.group.position.copy(s.base); s.group.position.x *= 1 + spread * .25; s.group.position.z *= 1 + spread * .25; s.group.position.y += spread * (i % 2 ? .25 : .4);
        s.glow.emissiveIntensity = hovered === s.id || (cameraMode === 'station' && selected === s.id) ? 1.6 : .45;
      });
      traces.scale.set(1 + spread * .25, 1, 1 + spread * .25);
      packets.forEach(p => { p.curve.getPoint((simTime * .18 + p.phase) % 1, p.mesh.position); p.mesh.position.x *= 1 + spread * .25; p.mesh.position.z *= 1 + spread * .25; p.mesh.position.y += .06; });
      if (cameraMode === 'station' && cameraMoving) cameraGoal();
      if (cameraMode === 'flight' && playing && !dragging) {
        targetLook.set(0, .9, 0); targetPosition.set(Math.sin(simTime * .12 + .55) * distance * .83, distance * .55, Math.cos(simTime * .12 + .55) * distance * .83).add(targetLook); cameraMoving = true;
      }
      if (cameraMoving && !dragging) {
        const speed = reduced.matches ? 1 : 1 - Math.exp(-dt * 3);
        camera.position.lerp(targetPosition, speed); controls.target.lerp(targetLook, speed);
        if ((cameraMode !== 'flight' || !playing) && camera.position.distanceTo(targetPosition) < .015 && controls.target.distanceTo(targetLook) < .015) cameraMoving = false;
      }
      const orbitChanged = controls.update(dt);
      stations.forEach((s, i) => {
        const show = mode === 'stations'; s.label.classList.toggle('visible', show);
        if (!show) return;
        anchor.copy(s.group.position).add(new THREE.Vector3(0, 2, 0)).project(camera);
        s.label.style.transform = `translate(${THREE.MathUtils.clamp((anchor.x * .5 + .5) * width - 60, width <= 1100 ? 9 : width * .425, width - 165)}px,${THREE.MathUtils.clamp((-.5 * anchor.y + .5) * height - 25 + (i % 2 ? -24 : 0), 30, height - 100)}px)`;
      });
      renderer.render(scene, camera); frames++;
      if (!ready && sized) { ready = true; options.onReady?.(); }
      const morphing = Math.abs(spread - (mode === 'stations' ? 1 : 0)) > .002 || Math.abs(cutPlane.constant - (mode === 'cutaway' ? .99 : 10)) > .002;
      if (playing || cameraMoving || morphing || orbitChanged || dragging) requestRender();
    };
    window.FCGHeroMachineDebug = { getState: () => ({ mode, camera: cameraMode, selected, playing, touring, time: simTime, frames, pendingFrame: !!raf, contextLost, visible: inViewport && !document.hidden, reducedMotion: reduced.matches, spread, cutHeight: cutPlane.constant, width, height, embedded: true, drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles, pixelRatio: renderer.getPixelRatio(), stations: stations.map(s => { const p = s.group.position.clone().add(new THREE.Vector3(0, 1, 0)).project(camera); return { id: s.id, x: (p.x * .5 + .5) * width, y: (-p.y * .5 + .5) * height }; }) }) };
    // Build-time poster export: the same real scene, centered with transparent
    // surroundings. Visitors receive the visual before any WebGL download.
    window.FCGHeroMachineDebug.capture = (captureWidth = 1200, captureHeight = 900) => {
      const captureCamera = camera.clone();
      captureCamera.clearViewOffset(); captureCamera.aspect = captureWidth / captureHeight; captureCamera.updateProjectionMatrix();
      const ratio = renderer.getPixelRatio(); renderer.setPixelRatio(1); renderer.setSize(captureWidth, captureHeight, false);
      renderer.render(scene, captureCamera);
      const snapshot = document.createElement('canvas'); snapshot.width = captureWidth; snapshot.height = captureHeight;
      const context = snapshot.getContext('2d'); context.drawImage(renderer.domElement, 0, 0);
      const pixels = context.getImageData(0, 0, captureWidth, captureHeight).data;
      let left = captureWidth, right = 0, top = captureHeight, bottom = 0;
      for (let y = 0; y < captureHeight; y++) for (let x = 0; x < captureWidth; x++) if (pixels[(y * captureWidth + x) * 4 + 3] > 8) {
        left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
      }
      const output = document.createElement('canvas'), padding = 32;
      output.width = right - left + padding * 2; output.height = bottom - top + padding * 2;
      output.getContext('2d').drawImage(snapshot, left, top, right - left, bottom - top, padding, padding, right - left, bottom - top);
      const data = output.toDataURL('image/webp', .94);
      renderer.setPixelRatio(ratio); renderer.setSize(width, height, false); renderer.render(scene, camera);
      return data;
    };
    layout(); renderer.compile(scene, camera); requestRender();
  } catch (error) {
    dispose(); options.onError?.(); throw error;
  }
  return dispose;
}
