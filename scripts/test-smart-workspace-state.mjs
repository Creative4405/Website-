import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createWorkspaceState } from '../src/smart-workspace-state.js';
const config = JSON.parse(await readFile(new URL('../src/smart-workspace-zones.json', import.meta.url),'utf8'));
const state = createWorkspaceState(config);
assert.equal(state.visibleZones().length,11);
for (const zone of config.zones) assert.equal(state.selectZone(zone.id).id,zone.id);
for (const layer of config.layers) { state.setLayer(layer); assert(state.visibleZones().length > 0); }
state.toggleService('security'); state.toggleService('networking'); state.toggleService('security');
assert.deepEqual(state.getSnapshot().services,['networking']);
state.resetView(); assert.deepEqual(state.getSnapshot(),{zone:null,layer:'all',services:['networking']});
assert.throws(()=>state.selectZone('not-a-zone'),RangeError);
assert.throws(()=>state.setLayer('not-a-layer'),RangeError);
assert.throws(()=>state.toggleService('not-a-service'),RangeError);
console.log('PASS: selection, layers, enquiry selection and reset.');
