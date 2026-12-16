import {workshopMetal} from './workshop-metal.js';
import {wine,wineStops} from './wine.js';
import {commerce,commerceStops,commerceRoutes} from './commerce.js';
import {source,sourceFacing,sourceRoutes,sourceStops} from './source.js';
import {infusions,infusionRoutes,infusionStops} from './infusions.js';
import {spots,lookup} from './world.js';

const {finish,...culture}=commerceRoutes;
export const shipment=finish;
const paths={...sourceRoutes,wine:wineStops.map(s=>s.id),...infusionRoutes,...culture};
export const routes=Object.fromEntries(Object.entries(paths).map(([id,sequence])=>[id,[...sequence,...finish]]));
export const workshops=[...wineStops,...sourceStops,...infusionStops,...commerceStops];
for(const s of workshops){
  s.workshop=true;
  s.academies=Object.keys(routes).filter(key=>routes[key].includes(s.id));
  spots.push(s);
  lookup[s.id]=s;
}

// Stop on the viewing side of each bench. Routing to the nearest corner
// of the machine would sometimes leave the student behind the operator.
function viewingSide(s) {
  if(s.id==='wine-ferment'||s.id==='wine-pick')return -1;
  if(s.id.startsWith('wine-'))return s.z>15?-1:1;
  if(s.id.startsWith('source-'))return sourceFacing(s.z);
  if(s.id.startsWith('leaf-'))return s.z<0?(s.z< -23?1:-1):(s.z<14?1:-1);
  return -1;
}
export function buildWorkshops(k,metal=workshopMetal(k)){
  wine(k,metal);source(k,metal);infusions(k,metal);commerce(k,metal);
  metal.finish();
  for(const s of workshops)if(!s.id.startsWith('wine-'))k.pool(s.x,s.z,3.5,3.5,.45);
}
export function aimForBench(k){
  for(const s of workshops){
    const side=viewingSide(s),floor=k.ground(s.x,s.z);
    const seen=[];
    for(let x=Math.round(s.x)-3;x<=s.x+3;x++)for(let z=Math.round(s.z)-3;z<=s.z+3;z++){
      const dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz);
      if(d>3.12||d<1.52||!k.valid(x,z)||Math.abs(k.height(x,z)-floor)>.98)continue;
      // The east side of the service counter looks out across the bistro.
      const [across,ahead]=s.id==='trade-sommelier'?[dz,dx]:[dx,dz*side];
      const cost=Math.abs(across)*1.35+Math.abs(2.28-ahead)+Math.abs(k.height(x,z)-floor)*1.6;
      seen.push({cost,x,z});
    }
    seen.sort((a,b)=>a.cost-b.cost);
    s.view=seen[0];
    // The shop replaces a narrow counter. Step back from the sliding
    // doors so the staff member at the side fits in a portrait lesson.
    if(s.id==='trade-retail'&&k.valid(s.x,29))s.view={x:s.x,z:29};
    if(s.id==='wine-pick'&&k.valid(-49,8))s.view={x:-49,z:8};
  }
}
