#!/usr/bin/env node
// node tools/check-equipment.mjs [path/to/sip-equip]
// Pass a local Sipopedia integration directory for an independent search ID check.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {catalog} from '../docs/campus/equipment-catalog.js';
import {stationEquipment} from '../docs/campus/station-equipment.js';
import {routes, shipment, workshops} from '../docs/campus/workshops.js';
import {spots} from '../docs/campus/world.js';

const academies = spots.filter(s=>s.guild).map(s=>s.id).sort();
assert.equal(academies.length,15);
assert.deepEqual(Object.keys(catalog).sort(),academies,'Missing academy catalog');
assert.deepEqual(Object.keys(routes).sort(),academies,'Missing academy route');
const index = new Set();
const compared = new Set();
const visited = new Set();
let steps=0, uses=0, rooms=0, extras=0, markers=0, notes=0;
const text = value => typeof value==='string' && value.trim().length>0;
for (const academy of academies) {
  // The same short ID can refer to different equipment in two academies.
  const inventory = new Set(), covered = new Set();
  const source = ({wine:'winery',beer:'brewery',spirits:'distillery'})[academy] || academy;
  for (const room of catalog[academy]) {
    const {tour,items,legacy,extra} = room;
    const location = academy+'/'+room.id;
    assert.equal(tour.id,source,location);
    assert(text(room.name) && text(room.intro) && tour.stations.length,location);
    assert.equal(items.length,legacy?0:tour.stations.length,location+' model count');
    rooms++;
    for (const [i,s] of tour.stations.entries()) {
      const item=items[i];
      const sources=item?.sources?.length ? item.sources : tour.sources;
      assert(sources?.length && sources.every(ref=>text(ref.label) && new URL(ref.url).protocol==='https:'),
        'Missing reference at '+location+'/'+s.id);
      if(s.comparison){
        assert(text(s.comparison.label) && text(s.comparison.note) && new URL(s.comparison.url).protocol==='https:');
        compared.add(academy);
      }
      if(item?.family==='service')assert(!s.description.startsWith('Explore '),'Missing service notes for '+s.id);
      const key = location+'/'+s.id;
      assert.notDeepEqual(s.parts?.map(p=>p.name),['Sample holder','Measuring instrument','Readout'],
        'Generic test instrument labels at '+key);
      assert(text(s.id) && !inventory.has(s.id),'Missing or duplicate ID at '+key);
      inventory.add(s.id);
      index.add(source+'/'+(extra?'walkthrough':'atlas/'+room.id)+'/'+s.id);
      if (extra) extras++;
      if (!legacy) {
        assert(item.id===s.id && item.title===s.title && text(item.family) && text(item.model),
          'Wrong model at '+key);
      }
      assert(text(s.title) && text(s.description) && s.demoSteps.length===3 &&
        s.demoSteps.every(text),'Incomplete demonstration at '+key);
      assert(s.parts.length,'Missing part notes at '+key);
      for (const part of s.parts) {
        const label = key+' / '+part.name;
        assert(text(part.name) && text(part.note),'Empty part at '+label);
        // Tasting tables and craft notes lack physical markers in the source.
        if (part.position===undefined) {
          assert(extra && items[i].family!=='estate-extra','Missing marker at '+label);
          notes++;
        } else {
          assert(Array.isArray(part.position) && part.position.length===3 &&
            part.position.every(Number.isFinite),'Invalid 3D marker at '+label);
          markers++;
        }
      }
    }
  }

  const route = routes[academy];
  assert.equal(new Set(route).size,route.length,'Duplicate stop in '+academy);
  assert.deepEqual(route.slice(-shipment.length),shipment,'Shipment sequence in '+academy);
  for (const stop of route) {
    const key = academy+'/'+stop;
    const ids = stationEquipment(academy,stop);
    assert(ids.length,'No equipment for '+key);
    assert.equal(new Set(ids).size,ids.length,'Duplicate equipment at '+key);
    for (const id of ids) {
      assert(inventory.has(id),'Unknown equipment '+id+' at '+key);
      covered.add(id);
    }
    visited.add(stop);
    steps++;
    uses+=ids.length;
  }
  for (const id of inventory) assert(covered.has(id),'Unmapped equipment '+academy+'/'+id);
}
assert.deepEqual(visited,new Set(workshops.map(s=>s.id)),'Route and workshop IDs differ');
assert.deepEqual([...compared].sort(),academies,'Missing equipment comparison');
assert.equal(steps,145);
assert.equal(index.size,584);
assert.equal(extras,30);
assert.equal(markers,1683);
assert.equal(notes,65);
if (process.argv[2]) {
  const path = join(process.argv[2],'upstream/lib/academy-data/search.json');
  const rows = JSON.parse(readFileSync(path,'utf8'));
  assert.equal(rows.length,index.size,path);
  for (const {entry} of rows) assert(index.has(entry.id),'Missing Sipopedia ID '+entry.id);
  assert.equal(new Set(rows.map(row=>row.entry.id)).size,index.size,'Duplicate search IDs');
  console.log('All Sipopedia search destinations matched.');
}
console.log(`${academies.length} academies, ${steps} route steps, ${visited.size} stops, ${uses} equipment links.`);
console.log(`${rooms} rooms, ${index.size} entries (${index.size-extras} Atlas + ${extras} tour only).`);
console.log(`${markers} 3D part markers and ${notes} additional notes.`);
