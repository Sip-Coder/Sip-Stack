import * as cellar from './atlas-cellar.js';
import * as generic from './atlas-generic.js';
import * as harvest from './atlas-harvest.js';
import * as service from './atlas-service.js?v=fitting3';
import * as core from './atlas-core.js';
import * as process from './atlas-process.js';

// The factory family chooses the drawing, but the station key chooses the
// lesson. A single geometry may represent several different applications.
const families={
  cooper:cellar, 'estate-extra':cellar, cellar, maturation:cellar, rickhouse:cellar, lab:cellar,
  generic,
  field:harvest, food:harvest, water:harvest,
  service, signature:service, tasting:service,
  core,
  process
};
export function attachStudy(academy,room,station,index){
  const item=room.items[index],family=item?.family||'core';
  const group=families[family];
  if(!group)throw Error("Missing equipment family "+family);
  const record={key:academy+'/'+station.id,academy,room:room.id,station,item,family,
    model:item?.model||station.id,sources:item?.sources?.length?item.sources:room.tour.sources};
  const {source,note}=group.study(record);
  station.comparison={label:source.label,url:source.url,note};
  station.detail=kit=>group.detail(kit,record);
}
