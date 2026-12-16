// Loaded on the first visit to a workshop. A production list is deliberately
// smaller than the atlas. Borrowed machines keep their original catalogue IDs.
import {catalog} from './equipment-catalog.js?v=fitting3';
import {stageFor,modelKey} from './production.js';
import {benchModel} from './bench-models.js';
import {tradeModel} from './trade-models.js';

const original=new Map();
for(const [id,rooms] of Object.entries(catalog)){
  for(const room of rooms)room.tour.stations.forEach((station,index)=>{
    original.set(id+'/'+station.id,{id,room,station,index});
  });
}
// A single skid can perform two jobs. Point at the fitting that matters on
// this visit. Contextual titles stay local to this walk, leaving the source
// descriptions and independent Atlas search results intact.
const focus={
  'source-bright/bright-tank':['Bright tank · carbonation stone',0],
  'source-keg/bright-tank':['Closed keg coupling',2],
  'source-still/pot-still':['Copper pot and lyne arm',1],
  'source-coil/pot-still':['Still condenser',2],
  'source-blend/whisky-bottling':['Blending tank and water inlet',1],
  'source-whisky-pack/whisky-bottling':['Whisky filling head',2],
  'trade-fill/juice-cold-store':['Chilled case racks',0],
  'trade-strain/tea-screen':['Infusion strainer',0],
  'trade-strain/wine-plate-temperature-control':['Infusion cooler',0]
};
// Contextual copy is limited to the particular machine on loan. Keep the
// original station ID for its animation and atlas inspection history.
const sharedTerms={
  'juice/flavour-washer':{'Fruit-flavour washing line':'Orange washing line','a flavouring branch':'juice production'},
  'juice/carbonated-4':{'prepared blend ahead of carbonation':'pasteurized juice before filling','blend':'juice'},
  'carbonated/flavour-washer':{'Fruit-flavour washing line':'Lime washing line','a flavouring branch':'lime soda'},
  'carbonated/beer-carbonation':{Beer:'Soda',beer:'soda'},
  'fermented/racking':{wine:'cider','lees stays':'lees stay'},
  'fermented/wine-depth-filtration':{wine:'cider'},
  'fermented/wine-alcohol-density':{wine:'cider'},
  'regional/tea-screen':{
    'Tea liquor':'Hibiscus infusion','loose tea leaf':'hibiscus pieces',
    'Tea inlet':'Infusion inlet','Liquor receiver':'Infusion receiver',
    'Leaf fragments':'Hibiscus pieces','leaf fragments':'hibiscus pieces',
    'the leaves':'the solids','leaf bed':'bed of solids'
  },
  'regional/wine-plate-temperature-control':{Wine:'Infusion',wine:'infusion'},
  'regional/brix-bench':{Juice:'Hibiscus',juice:'infusion'}
};
function sharedCopy(academy,station){
  const terms=station.id==='juice-cold-store'?{Juice:'Chilled',juice:'drink'}:
    sharedTerms[academy+'/'+station.id];
  if(!terms)return station;
  const swaps=Object.entries(terms);
  const text=line=>swaps.reduce((s,[a,b])=>s.replaceAll(a,b),line);
  return {...station,title:text(station.title),description:text(station.description),
    demoSteps:station.demoSteps.map(text),
    parts:station.parts.map(part=>({...part,name:text(part.name),note:text(part.note)}))};
}
export function toolsAt(id,stop){
  const stage=stageFor(id,stop);
  const extra=benchModel(stop,id)??tradeModel(stop,id);
  if(extra){
    const station={...extra,id:'uni-'+stop};
    const room={name:'Campus workshop',tour:{stations:[station]}};
    return [{id,room,index:0,station,local:true}];
  }
  return stage.tools.map(tool=>{
    const key=modelKey(id,tool);
    if(!key)return {label:tool.slice(1)};
    const item=original.get(key);
    if(!item)throw Error('Missing machine '+key);
    const target=focus[stop+'/'+item.station.id];
    const station=item.id===id?item.station:sharedCopy(id,item.station);
    return target?{...item,station:{...station,title:target[0]},pin:target[1]}:{...item,station};
  });
}
