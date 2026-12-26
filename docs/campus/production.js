// Track material, not a sequence of rooms. The four groups of workshops
// describe one representative product each. Storage and service depend on
// the package that actually leaves the line.
import {source} from './process-source.js';
import {cask} from './process-cask.js';
import {leaf} from './process-leaf.js';
import {culture} from './process-culture.js';
import {products} from './products.js';

const recipes={...source,...cask,...leaf,...culture};
// Pack description, receiving conditions, presentation, service equipment.
// @ names a step without a corresponding model in the Sip Equip snapshot.
const deliveries={
  water:['Still water bottles','Keep the glass cases upright and away from strong odors.','Glass of spring water',['water-service-cold','@Bottle opener']],
  juice:['Orange juice bottles','Check the refrigerated delivery record and move the juice into cold storage.','Pulp and juice in the glass',['juice-service-cold','@Juice glass']],
  milk:['Whole milk cartons','Check the temperature on arrival and keep the cartons refrigerated.','Milk for the café',['milk-service-cold','milk-service-milk']],
  wine:['Corked bottles','Protect the wine from heat and direct light.','Red wine by the glass',['winery-service-cellar','winery-service-wine']],
  beer:['Sealed ale kegs','Keep the kegs chilled and record each returnable keg number.','Draft golden ale',['brewery-service-cold','brewery-service-draft']],
  spirits:['Whisky bottles','Keep the bottles upright in their protective partitions.','Measured whisky pour',['@Spirit measure','@Tasting glass']],
  coffee:['Valve bags of beans','Check the seals. Store the beans dry and away from strong aromas.','Fresh espresso',['coffee-service-grind','coffee-service-espresso']],
  tea:['Pouches of black tea','Hold the sealed pouches in a dry room away from strong aromas.','Cup of black tea',['tea-service-brew','@Leaf strainer']],
  kombucha:['Kombucha bottles','Check for damaged closures and keep the live drink refrigerated.','Chilled kombucha',['kombucha-service-cold','@Serving glass']],
  health:['Citrus blend bottles','Keep the blend refrigerated through delivery.','Chilled citrus blend',['health-service-cold','@Serving glass']],
  protein:['Protein shake bottles','Verify the chiller record before moving the shakes to cold storage.','Chilled pea shake',['protein-service-cold','@Serving glass']],
  energy:['Guarana drink bottles','Match the caffeine declaration and serving size to the purchase order.','Guarana drink',['energy-service-cold','@Serving glass']],
  carbonated:['Pressure-sealed bottles','Check for leaks and keep the cold cases upright.','Glass of lime soda',['carbonated-service-cold','@Tilted glass']],
  fermented:['Still cider bottles','Check the still cider labels before assigning chilled stock.','Dry cider by the glass',['fermented-service-cold','@Cider glass']],
  regional:['Hibiscus drink bottles','Verify the cold chain before releasing the sealed bottles.','Chilled agua de jamaica',['regional-service-cold','@Serving glass']]
};
const cold=new Set(['juice','milk','beer','kombucha','health','protein','carbonated','fermented','regional']);
const dock='trade-dispatch',warehouse='trade-receiving',service='trade-sommelier',store='trade-retail';
function makeLine(id,{start,steps}) {
  const [pack,care,pour,serviceTools]=deliveries[id];
  const [scan,receive,serve,sell]=products[id].finish;
  const chilled=cold.has(id);
  const orders=pack+' · two orders';
  const sequence=steps.concat([
    [dock,pack+' in transit',scan+' The clerk scans the lot onto a manifest before loading the '+(chilled?'refrigerated ':'')+'van.',
      'cart',['@Case scanner','@Shipping manifest',chilled?'@Refrigerated van':'@Delivery van']],
    [warehouse,orders,receive+' '+care+' The distributor splits this lot between the restaurant and shop.',
      'check',['@Receiving ledger',...(chilled?['@Temperature probe']:[]),'@Order staging bays']],
    [store,pack+' for sale',sell+' The shop receives its sealed share directly from the distributor.',
      'rest',[chilled?'@Refrigerated display':'@Stock shelves','@Price strip','@Register']],
    [service,pour,serve+' Only the restaurant’s share is opened for service.',
      'rest',serviceTools]
  ]);
  const line=[];
  for(const [stop,output,note,mode,tools] of sequence){
    // The itinerary follows the shop first. Neither order supplies the other.
    const parent=stop===service?line.find(stage=>stage.id===warehouse):line.at(-1);
    if(parent)parent.to.push(stop);
    line.push({id:stop,input:parent?.output??start,output,note,mode,tools,
      from:parent?[parent.id]:[],to:[]});
  }
  return line;
}
export const lines=Object.fromEntries(Object.entries(recipes).map(([id,recipe])=>[id,makeLine(id,recipe)]));
export const references=Object.fromEntries(Object.entries(recipes).map(([id,recipe])=>[id,recipe.sources]));
export const stageFor=(academy,stop)=>lines[academy]?.find(stage=>stage.id===stop);
export const modelKey=(id,tool)=>tool.startsWith('@')?null:tool.includes('/')?tool:id+'/'+tool;
export const lotNumber=id=>String(Object.keys(products).indexOf(id)+1).padStart(2,'0');
export const branch=id=>id===store?'Shop order':id===service?'Restaurant order':'';
