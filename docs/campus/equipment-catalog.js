// Preserve the generated Sip Equip snapshot. Apply the same corrections to
// the atlas, the guided viewer, search, and the standalone build on import.
import {attachStudy} from './atlas-studies.js?v=fitting3';
import {catalog} from './equipment-data.js';
import {refineInstruments} from './special-instruments.js';
import {reviseReferences} from './equipment-references.js';
import {comparisons} from './machine-reading.js';

const service={
  infusion:'The basket holds pieces of fruit above the tap. Water can circulate through the mesh while the fruit stays in the vessel as a glass fills.',
  cold:'Look for a sliding door, shelves and a front bottle rest. The door can open behind the counter without swinging into the service aisle.',
  ice:'The insulated well holds service ice. The narrow rail beside it keeps bottles within reach, and the scoop has its own cradle outside the ice.',
  wash:'Follow the rack from the loading rail into the enclosed wash chamber. The landing on the other side keeps clean glasses apart from incoming ones.',
  hand:'A dedicated hand basin keeps handwashing separate from glasswashing. Look for the tap sensor, splash guards, soap and paper towels.',
  blend:'The motor stays in the base when the jug lifts away. A coupling carries rotation through the bottom of the jug to the blades.',
  prep:'The pans organise garnishes. The small measure beside them controls the portion that goes into the larger mixing vessel.',
  milk:'The chilled compartment holds the milk. The spring-loaded rinser directs water inside an inverted pitcher between uses. A rinse alone does not sanitise it.',
  brew:'The boiler supplies hot water to a separate serving vessel. Follow the spout to see where the water leaves the boiler and where the drink is poured.',
  wine:'A corkscrew lifts the closure. The wide decanter gives the wine a larger surface in contact with air and can leave sediment behind in the bottle.',
  cellar:'Horizontal bays keep bottles in assigned positions. The inventory tray and return slot help staff track a bottle from storage to service.',
  grind:'Beans fall from a hopper into the burr set. The fork below the chute holds the portafilter under the stream of ground coffee.',
  espresso:'The group holds the portafilter against a seal. A separate steam wand reaches into a milk pitcher, while the slotted tray catches drips beneath the cups.'
};
const draft={
  water:'Follow the chilled sparkling water from the keg to the spout. The tray drains spills below the glass, separate from the supply line.',
  beer:'The keg coupler joins the keg to the dispense line. The faucet at the tower controls the pour and the slotted tray catches the last drops.',
  spirits:'This example stores a mixed cocktail in a keg. The lever opens the drink line at the bar, so the same blend reaches each glass.',
  kombucha:'Follow the kombucha line from the chilled keg to the paddle at the tower. This counter dispenses a finished drink.',
  carbonated:'This tower dispenses premixed soda from a keg. A post-mix fountain would bring syrup and carbonated water together at the nozzle.'
};

// Keep each marker on its model, and name the actual material passing it.
const annotations={
  'coffee/mucilage-tank':[
    ['Pulped coffee inlet','The outer skin has been removed. Sticky mucilage still clings to the parchment around the bean.'],
    ['Parchment and mucilage','The translucent coating represents mucilage. This tank shows one route for loosening that layer before washing.'],
    ['Transfer to washing','The wet parchment goes on to washing and drying. The batch still contains whole coffee seeds.']
  ],
  'beer/yeast-propagator':[
    ['Culture connection','The upper fitting is part of a closed connection to a separate brewery vessel.'],
    ['Yeast vessel','The tank in this exhibit represents the yeast handling area of the brewery.'],
    ['Transfer connection','The line carries a yeast suspension. Finished beer follows a different route to packaging.']
  ],
  'kombucha/starter-reserve':[
    ['Reserve inlet','This vessel keeps a separately identified portion of starter liquid.'],
    ['Reserve vessel','The liquid in this tank has a different purpose from the drink in the serving keg.'],
    ['Liquid outlet','The connection belongs to the reserve circuit, separate from the bottling line.']
  ],
  'fermented/mother-culture':[
    ['Inlet connection','This inlet belongs to the dairy’s separate culture equipment.'],
    ['Culture vessel','This is an intermediate vessel in the dairy. A finished-drink tank has a different role.'],
    ['Transfer outlet','This outlet connects to another process vessel. The bottled product leaves through the packaging line.']
  ],
  'juice/maturity-kit':[
    ['Orchard sample','Fruit from the same orchard block carries a common sample code.'],
    ['Firmness and soluble solids','A pressure tester measures resistance to penetration. A refractometer uses light to estimate soluble solids in the juice.'],
    ['Maturity record','Firmness and soluble solids can change at different rates. The grower considers both alongside fruit colour and starch.']
  ],
  'milk/milk-quality':[
    ['Collection sample','The sample identity ties this container to a particular delivery.'],
    ['Test cells','The cells stand for separate measurements of composition and quality. No single reading covers every acceptance criterion.'],
    ['Delivery record','The dairy associates the results with the delivery before accepting the milk.']
  ],
  'fermented/starter-activity':[
    ['Sample position','The holder keeps one identified sample aligned with the probe.'],
    ['pH probe','The probe measures acidity as pH. Its signal does not identify individual organisms.'],
    ['Response trace','The horizontal axis represents time. Comparing curves reveals changes that a single reading could miss.']
  ],
  'fermented/kefir-milk-check':[
    ['Incoming milk','A collection identifier links the sample to a milk delivery.'],
    ['Acceptance tests','The test cells represent separate checks on the incoming milk. The normal appearance of milk alone cannot establish suitability.'],
    ['Lot record','The displayed record keeps the results associated with that delivery.']
  ],
  'fermented/kefir-gas-check':[
    ['Package fixture','The support holds an identified package in the measuring position.'],
    ['Gas measurement','The instrument represents a package test. Pressure and dissolved gas concentration are different quantities.'],
    ['Storage record','Sampling date and temperature give context to readings from different packages.']
  ],
  'fermented/kefir-retain':[
    ['Retained package','A sample from the finished lot stays available for comparison with earlier records.'],
    ['Inspection position','Look for separation in the liquid and changes in the container. Appearance is only one part of a shelf-life assessment.'],
    ['Observation history','The record links each observation to the lot, storage history and inspection date.']
  ]
};

refineInstruments(catalog);
reviseReferences(catalog);
for(const [academy,rooms] of Object.entries(catalog)){
  for(const room of rooms)room.tour.stations.forEach((station,i)=>{
    const item=room.items[i],key=academy+'/'+station.id;
    if(item?.family==='service'){
      const type=item.model.slice('service-'.length);
      station.description=type==='draft'?draft[academy]:service[type];
    }
    if(annotations[key]){
      station.parts=station.parts.map((part,j)=>{
        const [name,note]=annotations[key][j];
        return {...part,name,note};
      });
    }
    if(comparisons[key])station.comparison=comparisons[key];
    attachStudy(academy,room,station,i);
  });
}
export {catalog};
