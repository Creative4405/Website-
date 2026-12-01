/** State shared by the eventual workspace renderer and accessible controls. */
export function createWorkspaceState(config) {
  const zones = new Map(config.zones.map(zone => [zone.id, zone]));
  const layers = new Set(config.layers);
  const serviceIds = new Set(config.zones.flatMap(zone => zone.serviceSlugs));
  let currentZone = null;
  let currentLayer = 'all';
  const selected = new Set();
  return Object.freeze({
    selectZone(id) {
      if (!zones.has(id)) throw new RangeError(`Unknown workspace zone: ${id}`);
      currentZone = id;
      return zones.get(id);
    },
    setLayer(layer) {
      if (!layers.has(layer)) throw new RangeError(`Unknown workspace layer: ${layer}`);
      currentLayer = layer;
    },
    toggleService(id) {
      if (!serviceIds.has(id)) throw new RangeError(`Unknown service: ${id}`);
      if (selected.has(id)) selected.delete(id); else selected.add(id);
    },
    resetView() { currentZone = null; currentLayer = 'all'; },
    getSnapshot() {
      return { zone: currentZone, layer: currentLayer, services: [...selected] };
    },
    visibleZones() {
      return config.zones.filter(zone => currentLayer === 'all' || zone.layers.includes(currentLayer));
    }
  });
}
