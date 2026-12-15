#!/usr/bin/env node
/**
 * Regenerate Uni’s equipment catalog from a trusted Sipopedia checkout.
 * Pass the Sip Equip integration directory containing exhibit-runtime.ts,
 * upstream.json and upstream/. Use esbuild on PATH or set ESBUILD to its path.
 *
 *   node tools/build-equipment.mjs /path/to/sip-equip [--check]
 *
 * Only the generated module ships. No access to a live site is required.
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const [, , input, mode] = process.argv;
if (!input || input.startsWith('-') || mode && mode !== '--check') {
  throw new Error('Usage: node tools/build-equipment.mjs /path/to/sip-equip [--check]');
}
const root = resolve(input);
const output = new URL('../docs/campus/equipment-data.js', import.meta.url);
const manifest = JSON.parse(readFileSync(resolve(root,'upstream.json'),'utf8'));
function upstream(file) {
  const path = 'lib/' + file;
  const bytes = readFileSync(resolve(root,'upstream',path));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), manifest.files[path], path);
  return bytes;
}
const read = id => JSON.parse(upstream(`academy-data/${id}.json`));
const summary = read('summary');
const search = read('search');
const index = new Map(search.map(({entry}) => [entry.id,entry]));
assert.equal(index.size, summary.searchCount);
assert.equal(search.length, index.size);

// Run the same corrections and tour-fact selection that Sipopedia uses.
// This imports its TypeScript only at build time, including all part overrides.
for (const file of ['tour-learning.ts','tasting-scenes.ts','gravity-winery-layout.ts']) upstream(file);
const runtime = execFileSync(process.env.ESBUILD || 'esbuild',
  ['--bundle','--platform=node','--format=esm','--log-level=warning'], {
    cwd:root, maxBuffer:8*1024*1024,
    input:`export {withExhibits, exhibits} from './exhibit-runtime.ts';
           export {equipmentFacts} from './upstream/lib/tour-learning.ts';`
  });
const {withExhibits, exhibits, equipmentFacts} = await import('data:text/javascript;base64,'+runtime.toString('base64'));

const ids = {
  water:'water', juice:'juice', milk:'milk', wine:'winery', beer:'brewery', spirits:'distillery',
  coffee:'coffee', tea:'tea', kombucha:'kombucha', health:'health', protein:'protein', energy:'energy',
  carbonated:'carbonated', fermented:'fermented', regional:'regional'
};
assert.deepEqual(Object.values(ids).sort(),Object.keys(summary.academies).sort());
const refs = [], links = new Map();
function source(ref) {
  const label=ref.label || ref.title;
  assert(label && ref.url,'Incomplete reference');
  const key=JSON.stringify([label,ref.url]);
  if (!links.has(key)) links.set(key,refs.push({label,url:ref.url})-1);
  return links.get(key);
}

// The 30 walk-only discoveries use the tour factories, never an Atlas fallback.
function tourFamily(entry) {
  if (entry.id.endsWith('-tasting-scene')) return 'tasting';
  if (entry.id.startsWith('rickhouse-')) return 'rickhouse';
  if (['nitrogenated-stout-pour','hand-wax-dipping'].includes(entry.id)) return 'signature';
  throw new Error('Unknown tour model '+entry.id);
}

const catalog = {};
let rooms=0, atlasCount=0, walks=0, corrections=0, variants=0, markers=0, notes=0;
for (const [academy, upstreamId] of Object.entries(ids)) {
  const data = withExhibits(read(upstreamId));
  const {atlas,walk,learning,modelFamilies} = data;
  const counts = summary.academies[upstreamId];
  assert.equal(atlas.id, upstreamId);
  assert.equal(atlas.rooms.length, counts.spaces);
  assert.equal(atlas.equipmentCount, counts.equipmentCount);
  assert.equal(walk.equipment.length, counts.discoveries);
  const tour = new Map(walk.equipment.map(e=>[e.id,e]));
  const sources = new Map(atlas.sources.map(s=>[s.id,s]));
  const seen = new Set();
  assert.equal(tour.size, walk.equipment.length);

  // The same station ID can appear in different academies. Check the full
  // search destination before counting an entry and reject any unvisited ID.
  function check(station, room) {
    const dest = room ? 'atlas/'+room.id : 'walkthrough';
    const key = `${atlas.id}/${dest}/${station.id}`;
    const entry = index.get(key);
    assert(entry && !seen.has(station.id),key);
    assert.equal(entry.title,station.title,key);
    assert.equal(entry.description,station.description,key);
    if (room) assert.equal(entry.roomName,room.name,key);
    assert.equal(station.demoSteps.length,3,key);
    assert(station.demoSteps.every(s=>s.trim()),key);
    assert.equal(station.position.length,2,key);
    assert(station.position.every(Number.isFinite),key);
    if (room) assert.equal(station.parts.length,3,key);
    assert(station.parts.length,key);
    for (const p of station.parts) {
      assert(p.name && p.note,key);
      if (p.position) {
        assert(p.position.length===3 && p.position.every(Number.isFinite),key);
        markers++;
      } else {
        assert(!room,'Missing Atlas marker '+key);
        notes++;
      }
    }
    index.delete(key);
    seen.add(station.id);
    return station;
  }

  const collection = catalog[academy] = atlas.rooms.map(room=>{
    const {id,name,environment,intro,legacy} = room;
    const {product,stations} = room.tour;
    assert.equal(room.items.length,legacy ? 0 : stations.length,id);
    const items = room.items.map((item,i)=>{
      const {model,exhibitFamily,details} = item, family=modelFamilies[model];
      assert.equal(item.id,stations[i].id);
      assert.equal(item.title,stations[i].title);
      assert(family,item.id);
      if (exhibitFamily) corrections++;
      return {model,family,exhibitFamily,details,sources:item.sourceIds.map(key=>source(sources.get(key)))};
    });
    const rows = stations.map((s,i)=>{
      const {id,title,description,demoSteps,demoIntro,position,targetHeight,parts,equipment} = s;
      const station = {id,title,description,demoSteps,demoIntro,position,targetHeight,parts,equipment};
      const e = tour.get(id);
      if (e) {
        assert.equal(e.roomId,room.id,id);
        assert.equal(e.stationIndex,i,id);
        // Some tours teach a different use for the very same machine.
        if (e.title!==title || e.description!==description || e.steps.some((step,j)=>step!==demoSteps[j])) {
          station.walk = {title:e.title,description:e.description,demoSteps:e.steps,details:e.item?.details};
          variants++;
        }
      }
      if (learning?.context[id]) station.context=learning.context[id];
      return check(station,room);
    });
    return {id,name,environment,intro,legacy,items,
      tour:{id:room.tour.id,product,stations:rows,sources:room.tour.sources.map(source)}};
  });
  rooms+=collection.length;
  assert.equal(seen.size,counts.equipmentCount,academy);
  atlasCount+=seen.size;
  walks+=tour.size;

  const extras = walk.equipment.filter(e=>!seen.has(e.id));
  const items=[], stations=[], references=new Set();
  for (const e of extras) {
    const {id,title,description,steps:demoSteps,item} = e;
    assert.equal(e.stationIndex,-1,id);
    const family=atlas.id==='winery' && item ? 'estate-extra' : tourFamily(e);
    const links=e.sources.map(source);
    links.forEach(i=>references.add(i));
    items.push({model:item?.model || id,family,details:item?.details,sources:links});
    // Only the seven winery additions have spatial markers. Tasting scenes
    // supply facts, and eight other exhibits use their authored item notes.
    const facts = equipmentFacts(e,data);
    const parts = facts.length ? facts : item.details.map(({title,body})=>({name:title,note:body}));
    stations.push(check({id,title,description,demoSteps,parts,position:[e.position.x,e.position.z],
      context:learning?.context[id],place:walk.chapters[e.chapter].place}));
  }
  if (extras.length) collection.push({
    id:'tour-extras',name:'Field visits',extra:true,tourOnly:true,legacy:false,
    intro:'Explore additional stops from the Sip Equip walking tour.', items,
    tour:{id:atlas.id,product:collection[0].tour.product,stations,sources:[...references]}
  });
  console.log(academy,counts.spaces,'rooms,',counts.equipmentCount,'Atlas +',extras.length,'tour only');
}
assert.equal(index.size,0,'Missing destinations: '+[...index.keys()].join(', '));
assert.equal(corrections,exhibits.filter(e=>e.exhibitFamily).length);

// Store references once. Rebuild the two repeated item fields from the
// matching station, keeping the room shape used by the model loader.
const groups = Object.entries(catalog).map(([key,rooms]) =>
  `  ${key}:[\n    ${rooms.map(room=>JSON.stringify(room)).join(',\n    ')}\n  ]`);
const generated = `// Generated by tools/build-equipment.mjs from Sipopedia / Sip Equip.
// Sip-Equip ${manifest.sourceCommit}, corrected by Sipopedia exhibit-runtime.ts.
// ${rooms} equipment rooms, ${atlasCount} Atlas stations and ${summary.searchCount-atlasCount} additional walking discoveries.
const refs=${JSON.stringify(refs)};
export const catalog={
${groups.join(',\n')}
};
for (const rooms of Object.values(catalog)) for (const room of rooms) {
  const {tour,items}=room;
  tour.sources=tour.sources.map(i=>refs[i]);
  items.forEach((item,i)=>{
    const {id,title}=tour.stations[i];
    Object.assign(item,{id,title,sources:item.sources.map(j=>refs[j])});
  });
}
`;
if (mode === '--check') assert(readFileSync(output,'utf8')===generated,'Equipment catalog is stale');
else writeFileSync(output,generated);
console.log(summary.searchCount,'destinations,',walks,'walk entries,',variants,'tour variants,',
  exhibits.length,'corrections,',markers,'markers,',notes,'unplaced notes,',Buffer.byteLength(generated),'bytes');
