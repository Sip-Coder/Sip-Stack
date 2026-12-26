#!/usr/bin/env node
// Offline. Pass --snapshot to audit the uncorrected import, --json for item
// lists, --urls for one URL per line, or --status FILE for curl status data.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {catalog} from '../docs/campus/equipment-data.js';
import {reviseReferences} from '../docs/campus/equipment-references.js';
import {spots} from '../docs/campus/world.js';

const args=process.argv.slice(2);
const snapshot=args.includes('--snapshot'), report=args.indexOf('--status');
const status=new Map();
if(report>=0){
  for(const line of readFileSync(args[report+1],'utf8').trim().split(/\r?\n/)){
    const [code,address]=line.split('\t');
    assert(/^\d{3}$/.test(code)&&address,'Expected a three-digit status, tab and original URL');
    status.set(address,code);
  }
}
if(!snapshot){
  reviseReferences(catalog);
  const initial=JSON.stringify(catalog);
  assert.equal(JSON.stringify(reviseReferences(catalog)),initial,'Opening the atlas twice changed the readings');
}
const academies=spots.filter(s=>s.guild);
assert.equal(new Set(academies.map(s=>s.guild)).size,5);
assert.deepEqual(academies.map(s=>s.id).sort(),Object.keys(catalog).sort());
const entries=[],summary=[],urls=new Set(),issues=[];
let firstOK=0;
for(const {guild,id:academy} of academies){
  const rooms=catalog[academy],local=new Set();
  const tally={guild,academy,rooms:rooms.length,atlas:0,field:0,roomList:0,single:0,urls:0};
  for(const {id:room,tour,items,extra} of rooms){
    for(const [index,station] of tour.stations.entries()){
      const key=academy+'/'+room+'/'+station.id;
      const item=items[index];
      if(item)assert.equal(item.id,station.id,key+' source index drift');
      // Mirror the item-first selection in the atlas inspector.
      const own=Boolean(item?.sources?.length);
      const list=own?item.sources:tour.sources;
      assert(list?.length,key+' lacks a reading list');
      const seen=new Set();
      for(const ref of list){
        assert(ref?.label?.trim()&&ref.url,key+' has an empty citation');
        const parsed=new URL(ref.url);
        assert(parsed.protocol==='https:'&&!parsed.username&&!parsed.password,key+' invalid source');
        if(!snapshot)assert(!seen.has(ref.url),key+' duplicate source '+ref.url);
        seen.add(ref.url);local.add(ref.url);urls.add(ref.url);
        if(report>=0)assert(status.has(ref.url),'Missing status for '+ref.url);
      }
      if(report>=0){
        if(status.get(list[0].url)==='200')firstOK++;
        else if(![...seen].some(url=>status.get(url)==='200'))issues.push(key);
      }
      tally[extra?'field':'atlas']++;
      if(!own)tally.roomList++;
      if(seen.size===1)tally.single++;
      entries.push({key,guild,title:station.title,scope:own?'item':'room',sources:list});
    }
  }
  tally.urls=local.size;
  summary.push(tally);
}
assert.equal(entries.length,584);
const availability=report<0?undefined:{firstOK,withoutHTTP200:issues};
if(args.includes('--json'))console.log(JSON.stringify({summary,entries,availability},null,2));
else if(args.includes('--urls'))console.log([...urls].sort().join('\n'));
else{
  console.table(summary);
  const links=entries.reduce((n,r)=>n+r.sources.length,0);
  console.log(entries.length+' entries, '+links+' citations, '+urls.size+' distinct HTTPS addresses.');
  if(report>=0){
    const responses={};
    for(const url of urls)responses[status.get(url)]=(responses[status.get(url)]??0)+1;
    console.log('Unique URL responses',responses);
    console.log(firstOK+' first links returned HTTP 200.');
    console.log(issues.length+' entries with no reported HTTP 200. A 200 response alone cannot verify content.');
    for(const key of issues)console.log(key);
  }
}
