#!/usr/bin/env node
// node tools/check-production.mjs [--csv /path/to/production.csv]
// Offline checks for the guided drinks. The larger equipment atlas intentionally
// contains alternatives, including recipes made with entirely different crops.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {toolsAt} from '../docs/campus/line-tools.js';
import {catalog} from '../docs/campus/equipment-data.js';
import {lines, references, modelKey, stageFor} from '../docs/campus/production.js';
import {products} from '../docs/campus/products.js';
import {routes, workshops} from '../docs/campus/workshops.js';

let views=0,workshopModels=0;
const args=process.argv.slice(2);
assert(!args.length || (args.length===2 && args[0]==='--csv' && /\.csv$/i.test(args[1])),
  'Usage: node tools/check-production.mjs [--csv /path/to/production.csv]');
const stopNames=new Map(workshops.map(s=>[s.id,s.name]));
const stages=(prefix,ids)=>ids.split(' ').map(id=>prefix+'-'+id);
const trade=stages('trade','dispatch receiving sommelier retail');
const containers={milk:/carton/i,beer:/keg/i,coffee:/bag/i,tea:/pouch/i};
const refrigerated=new Set(['juice','milk','beer','kombucha','health','protein','carbonated','fermented','regional']);
const modes=new Set(['cart','belt','check','pipe','pack','rest']);

// Keep the independently reviewed process order separate from the rendered
// itinerary. Moving an operation in both modules must not silently pass.
const recipes={
  // Equipment path, starting ingredient, distinctive operation, source subject.
  water:[stages('source','spring filter uv water-pack'),/water|spring/i,/ultraviolet|\buv\b/i,/water|spring/i],
  juice:[stages('source','sort press juice-heat juice-pack'),/orange|citrus/i,/pasteuri|heat treatment/i,/juice|orange|citrus/i],
  milk:[stages('source','chill cream milk-heat carton'),/milk/i,/pasteuri/i,/milk|dairy/i],
  wine:[stages('wine','pick sort crush ferment press oak clear bottle'),/grape|vine/i,/cap|punchdown/i,/wine|vinification/i],
  beer:[stages('source','mill mash kettle ale bright keg'),/barley|malt/i,/hops?|hoppe/i,/beer|brew/i],
  spirits:[stages('source','mill mash wash still coil oak blend whisky-pack'),/barley|malt/i,/vapou?r/i,/whisk|distill/i],
  coffee:[stages('leaf','cherry pulp dry hull roast bag'),/cherr|arabica|coffee/i,/roast/i,/coffee|arabica/i],
  tea:[stages('leaf','tips roll tea-pack'),/tea|leaves|shoot/i,/oxidi|oxida/i,/tea|camellia/i],
  kombucha:[stages('leaf','tips roll tea-pack steep culture cold'),/tea|leaves|shoot/i,/culture|ferment/i,/kombucha/i],
  health:[stages('leaf','citrus press blend heat fill case'),/ginger|citrus/i,/ginger/i,/ginger|citrus|orange|juice/i],
  protein:[stages('leaf','peas mill blend heat fill case'),/pea|pulse/i,/classif|fraction|airflow/i,/pea|pulse|protein/i],
  energy:[stages('leaf','guarana dose blend heat fill case'),/guaran/i,/caffeine/i,/guaran|caffeine|energy.drink/i],
  carbonated:[stages('trade','lime ream blend spark release fill'),/lime/i,/carbonat|carbon dioxide|co[₂2]/i,/soft.drink|soda|carbona|lime/i],
  fermented:[stages('trade','apple crush cider clear release fill'),/apple/i,/yeast/i,/cider|apple/i],
  regional:[stages('trade','flor steep strain taste release fill'),/hibiscus|jamaica/i,/steep|extract|infus/i,/jamaica|hibiscus|roselle/i]
};
const equal=(a,b)=>a.length===b.length && a.every((v,i)=>v===b[i]);
const text=s=>typeof s==='string' && s.trim().length>0;
const errors=[];
function check(ok,where,reason) {
  if(!ok) errors.push(where+' · '+reason);
}
const tools=new Map();
for(const [id,rooms] of Object.entries(catalog)) {
  for(const room of rooms) for(const s of room.tour.stations) tools.set(id+'/'+s.id,s);
}
const equipment=new Set(), local=new Set(), visited=new Set(), links=new Set();
let uses=0, localUses=0, borrowed=0, edges=0, shipments=0;
const rows=[['Academy','Product','Step','Stop ID','Stop','From','Input','Output','To','Mode',
  'Equipment IDs','Equipment names','Process note','Sources']];

function verifySources(id,topic){
  const refs=references[id];
  if(!Array.isArray(refs)||!refs.length) {
    errors.push(id+' · No sources');
    return '';
  }
  const unique=new Set();
  const labels=[];
  for (const pair of refs) {
    if(!Array.isArray(pair)||pair.length!==2||!pair.every(text)) {
      errors.push(id+' · Expected a source label and URL');
      continue;
    }
    const [label,url]=pair;
    const u=URL.parse(url);
    check(u && /^https?:$/.test(u.protocol) && u.hostname.includes('.') &&
      !u.username && !u.password && !/^(www\.)?example\.(com|org|net)$/.test(u.hostname),id,'Invalid source '+url);
    check(!unique.has(url),id,'Duplicate source '+url);
    unique.add(url); links.add(url);
    labels.push(label+' — '+url);
  }
  check(labels.some(s=>topic.test(s)),id,'No reference identifies the product or ingredient');
  return labels.join(' | ');
}

// Physical milestones are ordered, even when several tools share one stop.
// Only tools on these guided examples are in scope. An apple press is fine
// for cider, whereas the Fermented academy's own kefir line is not.
const milestones={
  water:'intake-strainer water-1 water-2 water-5 water-still-bottle',
  juice:'picking-bag kombucha/flavour-washer citrus-reamer pulper-finisher juice-5 carbonated/carbonated-4 juice-6',
  milk:'milking-cluster milk-1 milk-2 milk-3 milk-4 milk-5 milk-6',
  wine:'harvest-snips destemmer fermenter cap-punchdown press barrels racking bottling',
  beer:'steep-vessel germination-bed malt-kiln grain-mill mash-lauter kettle heat-exchanger beer-fermenter bright-tank',
  spirits:'distilling-steep distilling-germination distilling-kiln malt-mill whisky-mash washback pot-still spirit-receiver whisky-casks whisky-bottling',
  coffee:'selective-picking cherry-pulper raised-beds parchment-huller coffee-2 coffee-3',
  tea:'leaf-basket tea-1 tea-2 tea-3 tea-4 tea-5 barrier-packer',
  kombucha:'tea/leaf-basket tea/tea-1 tea/tea-2 tea/tea-3 tea/tea-4 kombucha-1 kombucha-2 kombucha-3 kombucha-6',
  health:'herb-wash juice/citrus-reamer health-2 health-4 health-5 health-6',
  protein:'pulse-cleaner pulse-fine-mill protein-air-classifier protein-1 protein-2 protein-5 protein-4 protein-6',
  energy:'ingredient-chromatography ingredient-balance energy-2 energy-4 energy-5 energy-6',
  carbonated:'juice/citrus-reamer carbonated-2 carbonated-4 carbonated-5 carbonated-6',
  fermented:'juice/juice-1 juice/juice-2 juice/juice-3 wine/fermentation-monitor wine/racking wine/wine-depth-filtration energy/energy-6',
  regional:'health/botanical-sample kombucha/tea-screen health/health-4 juice/brix-bench energy/energy-6'
};
// Reviewed supporting tools, including shared machines from other academies.
const supporting={
  water:'raw-buffer turbidimeter bottle-vision water-case-store',
  juice:'bin-tipper juice-cold-store',
  milk:'farm-pre-cooler farm-bulk-tank milk-quality milk-cold-store',
  wine:'grape-sampling wine-peristaltic-transfer fermentation-monitor wine-thief blending-bench wine-depth-filtration wine-turbidity labelling-line',
  beer:'barley-combine barley-grader malt-deculmer beer-density beer-carbonation draught-line',
  spirits:'distilling-barley-harvest distilling-grain-cleaner beer/heat-exchanger spirit-sampling-safe rickhouse-extraction rickhouse-evaporation spirit-density wine/labelling-line',
  coffee:'flotation-tank demucilager parchment-washer moisture-meter destoner coffee-1 coffee-4 coffee-5',
  tea:'tea-6 tasting-set',
  kombucha:'tea/tea-5 ingredient-balance tea-screen sampling-valve ph-meter ethanol-analyser kombucha-4 kombucha-5 pack-inspection cold-cellar',
  health:'botanical-sample health-1 health-3 extract-ph',
  protein:'pulse-combine pulse-sample pulse-huller',
  energy:'energy-1 energy-3',
  carbonated:'kombucha/flavour-washer carbonated-1 fermented/fruit-screen sugar-dissolver liquid-metering beer/beer-carbonation csd-labeller csd-casepacker juice/juice-cold-store',
  fermented:'wine/wine-alcohol-density juice/juice-cold-store',
  regional:'energy/ingredient-balance wine/wine-plate-temperature-control health/extract-sensory carbonated/liquid-metering juice/juice-cold-store'
};

function review(id) {
  const [production,ingredient,operation,topic]=recipes[id];
  const expected=[...production,...trade], line=lines[id];
  const sources=verifySources(id,topic);
  if (!Array.isArray(line) || !equal(line.map(s=>s.id),expected) || !equal(routes[id],expected)) {
    errors.push(id+' · Expected physical sequence '+expected.join(' → '));
    return;
  }
  const required=milestones[id].split(' ');
  const allowed=new Set([...required,...supporting[id].split(' ')]);
  const actual=[];
  check(ingredient.test(line[0].input),id,'Wrong initial ingredient');
  check(operation.test(line.slice(0,-4).map(s=>s.note+' '+s.output).join(' ')),id,'Missing defining operation');
  const [packed,dispatch,receiving,service,retail]=line.slice(-5);
  check(packed.mode==='pack',id,'Finished product must be packed before dispatch');
  const packageType=containers[id] || /bottle/i;
  for (const step of [dispatch,receiving,retail]) {
    check(packageType.test(step.output),id,'Wrong shipping container at '+step.id);
  }
  check(service.output!==retail.output,id,'Service and retail must describe separate orders');
  if (refrigerated.has(id)) {
    for (const step of [dispatch,receiving,retail]) {
      check(/cold|refrigerat|chill/i.test(step.note+' '+step.tools),id,'Missing cold storage at '+step.id);
    }
  }
  for (const [n,s] of line.entries()) {
    const where=id+'/'+s.id;
    const from=n===0?[]:[s.id===trade[3]?trade[1]:expected[n-1]];
    const to=s.id===trade[1]?trade.slice(2):n>=expected.length-2?[]:[expected[n+1]];
    check(stopNames.has(s.id)&&stageFor(id,s.id)===s,where,'Incorrect workshop lookup');
    check(modes.has(s.mode),where,'Unknown transfer mode '+s.mode);
    check([s.input,s.output,s.note].every(text),where,'Missing material or process note');
    check(Array.isArray(s.from)&&equal(s.from,from),where,'Expected upstream '+JSON.stringify(from));
    check(Array.isArray(s.to)&&equal([...s.to].sort(),[...to].sort()),where,'Expected downstream '+JSON.stringify(to));
    if (from.length) {
      const before=line.find(step=>step.id===from[0]);
      check(before.output===s.input,where,`Handoff from ${before.id} changed “${before.output}” to “${s.input}”`);
    }
    edges+=to.length;
    visited.add(s.id);
    if(s.id===trade[1]) shipments++;
    if(!Array.isArray(s.tools)||!s.tools.length||!s.tools.every(text)){
      errors.push(where+' · Missing equipment');
      continue;
    }
    const viewsAtStop=toolsAt(id,s.id).filter(item=>item.station);
    check(viewsAtStop.length,where,'No interactive equipment');
    for(const {station,local,pin} of viewsAtStop){
      views++;
      const text=[station.title,station.description,...station.demoSteps,
        ...station.parts.flatMap(p=>[p.name,p.note])].join(' ');
      const unrelated={carbonated:/\bbeer\b/i,fermented:/\bwine\b/i,
        regional:/\b(?:tea|wine|juice)\b/i,juice:/\bcarbonation\b/i};
      if(unrelated[id])check(!unrelated[id].test(text),where,'Unrelated product in '+station.title);
      if(local){
        workshopModels++;
        check(typeof station.build==='function',where,'Missing local model');
        check(station.parts?.length&&station.demoSteps?.length,where,'Missing demonstration');
      }
      if(pin!==undefined)check(station.parts[pin]?.position?.length===3,where,'No fitting at selected pin');
    }
    const names=[], keys=[];
    for(const tool of s.tools) {
      if(tool.startsWith('@')) {
        const label=tool.slice(1);
        check(label===label.trim()&&/\p{L}/u.test(label)&&!/^(@|todo|tbd|placeholder)/i.test(label),where,'Invalid local tool '+tool);
        check(modelKey(id,tool)===null,where,'Local equipment resolved to an Atlas model');
        names.push(label); keys.push('Local · '+label); local.add(label); localUses++;
        continue;
      }
      const key=tool.includes('/')?tool:id+'/'+tool;
      const machine=tools.get(key);
      check(machine&&modelKey(id,tool)===key,where,'Unknown equipment '+key);
      if(!key.startsWith(id+'/')) borrowed++;
      const sharedPacking=['pack','belt'].includes(s.mode)&&['carbonated/csd-labeller','carbonated/csd-casepacker'].includes(key);
      const service=n>=production.length && !tool.includes('/') && tool.includes('-service-');
      check(allowed.has(tool)||sharedPacking||service,where,'Review tool for this drink: '+key+' ('+machine?.title+')');
      if(n<production.length) actual.push(tool);
      const view=viewsAtStop.find(t=>t.id+'/'+t.station.id===key);
      check(view,where,'No view for '+key);
      uses++; equipment.add(key);keys.push(key);names.push(view.station.title);
    }
    check(new Set(keys).size===keys.length,where,'Duplicate equipment');
    rows.push([id,products[id].product,n+1,s.id,stopNames.get(s.id),from.join(' | '),s.input,s.output,
      to.join(' | '),s.mode,keys.join(' | '),names.join(' | '),s.note,sources]);
  }
  let cursor=0;
  for(const tool of required) {
    const i=actual.indexOf(tool,cursor);
    if(i<0) errors.push(id+' · Missing or out-of-order machine '+tool);
    else cursor=i+1;
  }
}

const academies=Object.keys(recipes).sort();
for(const data of [lines,references,products,routes,catalog])assert.deepEqual(Object.keys(data).sort(),academies);
for(const id of academies)review(id);
if(errors.length)throw new Error('Production checks failed\n'+errors.join('\n'));
assert.equal(rows.length-1,145);
assert.equal(visited.size,workshops.length);
assert.equal(edges,rows.length-1-academies.length);
assert.equal(shipments,academies.length);
if(args.length){
  const quote=cell=>'"'+String(cell).replaceAll('"','""')+'"';
  writeFileSync(args[1],rows.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n');
  console.log('Production review saved to',args[1]);
}
console.log(`${academies.length} products, ${visited.size} stops, ${rows.length-1} stages, ${edges} handoffs, ${shipments} distributor splits.`);
console.log(`${equipment.size} atlas entries used ${uses} times (${borrowed} borrowed), ${local.size} local tools used ${localUses} times, ${links.size} distinct reference URLs.`);
console.log(views,'interactive views including',workshopModels,'campus configurations.');
