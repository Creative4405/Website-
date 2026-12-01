import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = async name => JSON.parse(await readFile(new URL(`../${name}`, import.meta.url), 'utf8'));
const [workspace, services] = await Promise.all([read('src/smart-workspace-zones.json'), read('src/homepage-services.json')]);
const slugs = new Set(services.map(service => service.slug));
assert.equal(workspace.zones.length, 11, 'The concept must cover eleven zones');
assert.equal(new Set(workspace.zones.map(zone => zone.id)).size, 11, 'Zone ids must be unique');
for (const zone of workspace.zones) {
  assert(zone.layers.length && zone.layers.every(layer => workspace.layers.includes(layer)), `Unknown layer: ${zone.id}`);
  assert(zone.illustrative && zone.topics.length > 0, `Missing concept context: ${zone.id}`);
  assert(zone.serviceSlugs.length && zone.serviceSlugs.every(slug => slugs.has(slug)), `Unverified service mapping: ${zone.id}`);
}
console.log('PASS: 11 unique conceptual zones mapped to existing service categories.');
