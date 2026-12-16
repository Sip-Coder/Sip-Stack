// Shared notes for the Steep conservatory. Multiples of a specimen keep
// their own picking bounds but teach the same identifying feature.
import {crops} from './farm.js';

const plants={
  lemon:['Lemon tree','Citrus × limon',
    'Find a white blossom and a pointed yellow fruit on the same branch. A lemon tree can flower while an earlier crop ripens. The peel supplies fragrant oil and the juice gives a spritz its acidity.'],
  lime:['Persian lime','Citrus × latifolia',
    'These oval limes are usually picked green. The skin turns yellow as the fruit ripens, so colour alone can fool a juice buyer. Persian limes have very few seeds.'],
  orange:['Sweet orange','Citrus × sinensis',
    'Compare the round oranges with the pointed lemons by the tasting bench. Tiny glands in the coloured rind hold fragrant oil. A juice press that squeezes the peel hard can carry that oil into the glass.'],
  date:['Date palm','Phoenix dactylifera',
    'Look up the single trunk to the featherlike fronds. A female date palm bears fruit in heavy bunches below this crown after pollination. Date syrup brings both sweetness and body to a drink.'],
  tea:['Tea bush','Camellia sinensis',
    'The low, even canopy puts fresh shoots within reach of a tea picker. A fine pluck often takes the bud and two young leaves. Green and black tea can come from the same bush, depending on how the leaves are processed.'],
  lavender:['English lavender','Lavandula angustifolia',
    'Follow a slender stalk to its purple spike. Each spike carries many small flowers with fragrant oil glands. A little culinary lavender gives syrup a floral note, while a heavy dose can taste soapy.'],
  lily:['Fragrant water lily','Nymphaea odorata',
    'Find the notch that cuts into a floating pad. Its stalk leads down to a rhizome rooted in the pond floor. The leaf takes in air through pores on its upper surface and casts shade where koi can shelter.'],
  primrose:['Garden primrose','Primula vulgaris',
    'Count the five lobes around each yellow eye and trace the flower stalk down to its rosette. These early blooms feed visiting insects before many other flowers open. The same visitors can carry pollen between citrus blossoms.'],
  cardamom:['Green cardamom','Elettaria cardamomum',
    'Look beneath the leafy shoots for the base of the clump. Cardamom sends separate flowering stems out near the ground. The aromatic seeds inside its green pods give spiced tea a warm, citrusy lift.'],
  ginger:['Ginger','Zingiber officinale',
    'The green blades above the soil mark the position of a branching stem below. That underground stem is a rhizome, the part that gives ginger beer its heat. Cutting across the fibres releases more aroma into a syrup.'],
  grass:['Lemongrass','Cymbopogon citratus',
    'The long blades form a fan. Overlapping leaf bases make the pale stalk used in infusions. Bruising it releases citral, a source of lemon scent without the sharp acidity of lemon juice.'],
  verbena:['Lemon verbena','Aloysia citrodora',
    'Look for narrow leaves arranged in groups of three around a stem. Their fragrant oils give an infusion a bright citrus aroma. Compare that scent with the lemongrass across the aisle.'],
  mint:['Spearmint','Mentha spicata',
    'Find two leaves opposite each other, then look for the next pair turned across them. Spearmint owes much of its sweet mint aroma to carvone. A gentle press releases the scent for a cold drink.'],
  basil:['Sweet basil','Ocimum basilicum',
    'Follow the pairs of soft leaves to the growing tip. Pinching just above a pair encourages two side shoots. Fresh leaves can lend lemonade a sweet, clove-like aroma.'],
  seedling:['Basil seedlings','Ocimum basilicum',
    'Look at the tiny plants in the narrow strip of soil. A basil seedling opens two seed leaves before its first pair of true leaves. Compare their size with the basil farther along the bed.'],
  jasmine:['Arabian jasmine','Jasminum sambac',
    'Look for white flowers among the trailing leaves. Their fragrance intensifies as they open in the evening. Tea makers layer fresh blossoms with tea leaves so the leaves take up the scent.'],
  petunia:['Trailing petunia','Petunia × atkinsiana',
    'The flowering stems spill over the basket rim toward the light. Each flower opens into five broad lobes around a tube. The hanging display lets you see how insects approach flowers high above the beds.'],
  jasmineVine:['Brazilian jasmine','Mandevilla sanderi',
    'The pink flowers on the gallery rail open into five flared lobes. Despite its common name, this ornamental vine belongs to the dogbane family. The white Arabian jasmine by the doors is the tea-scenting plant.'],
  juniper:['Juniper berries','Juniperus communis',
    'These blue-black beads are fleshy cones. Their scales fuse around the seeds as the cones ripen. The resinous, pine-like scent is the defining botanical note in gin.'],
  coriander:['Coriander seeds','Coriandrum sativum',
    'The round tan spice sold as a seed is actually a dry fruit containing two seeds. Crushing the fruit releases a citrusy aroma rich in linalool. Compare it with the pine scent of juniper.'],
  angelica:['Angelica root','Angelica archangelica',
    'The pale branching pieces are dried root. Angelica gives botanical blends a dry, earthy aroma that can balance the brighter citrus notes of coriander. The samples on this bench are for study only.'],
  blossom:['Lemon blossom','Citrus × limon',
    'Look for pale petals around the centre of the flower. The ovary at the base can develop into a lemon. The floral scent here differs from the oil in the ripe rind beside it.'],
  zest:['Lemon peel','Citrus × limon',
    'The dimples on the yellow rind mark oil glands. A thin curl of zest adds a strong citrus aroma to a spritz. Taking a thick strip includes more of the bitter white pith.'],
  juice:['Lemon juice','Citrus × limon',
    'The pale lines on the cut lemon divide its segments. Each segment holds tiny juice sacs. Citric acid in the juice gives the spritz a sour taste that peel alone cannot provide.'],
};
const collection={
  ...plants,
  bed:['Raised planting bed','Root zone',
    'The terracotta rim holds the soil above the tiled path. A raised bed lets gardeners adjust the soil and drainage for a group of plants. Water draining out can carry fine particles with it.'],
  pond:['Lily pond','Aquatic habitat',
    'Watch the orange and white koi pass beneath the floating leaves. Lily pads shade the water, while open patches let sunlight reach submerged life. The arched bridge gives you a view of both sides of the pond.'],
  bridge:['Pond bridge','Observation point',
    'Follow the curve of the timber deck over the pond. From the high point, compare the way a lily pad floats with the way its flower rises above the water. Look between the pads for koi.'],
  compass:['Wind rose','Garden orientation',
    'The eight points mark the four main directions and the four between them. With the library to the north, the pond lies east and the river lies west. The southern path leads toward the restaurant.'],
  gallery:['The Upper Walk','Canopy observation',
    'The stairs lift you from the beds to the height of the hanging plants. Compare the palm fronds at this level with the low tea bushes below. Each canopy intercepts a different share of the sunlight.'],
  dome:['Glass lantern','Conservatory roof',
    'Trace the curved ribs up to the small lantern at the crown. The frame supports many small panes over a broad open floor. Sunlight passes through the glass, and the enclosure slows the escape of warm air.'],
  lamp:['Hanging lantern','Evening light',
    'Look for the pool of warm light beneath the brass shade at dusk. These lanterns mark the walking paths. A grow light would need to deliver enough light of the right wavelengths to support photosynthesis.'],
  monarch:['Monarch butterfly','Danaus plexippus',
    'Look for dark veins across the orange wings and white dots along the edges. Adults drink nectar from many kinds of flower. Their caterpillars depend on milkweeds and close relatives.'],
  swallowtail:['Swallowtail butterfly','Papilio machaon',
    'Find the small tails and blue spots on the yellow hindwings. The adult uncoils a long mouthpart to sip nectar. Its caterpillars feed on plants in the carrot family, which includes angelica.'],
  bee:['Honey bee','Apis mellifera',
    'Watch the striped visitor move from flower to flower. Grains of pollen catch on its body hairs and can rub off on the next flower. Bees carry nectar back to the colony to make honey.']
};

// Read only each new patch of foliage as it is built. This keeps the
// original merged leaf mesh and avoids per-leaf objects or raycasts.
export function gardenGuide(k,positions){
  function mark(id,x,y,z,w,h,d){
    if(!k.discover)return;
    const [name,kind,detail]=collection[id];
    const entry={name,kind,detail,x,y,z,w,h,d,plant:Object.hasOwn(plants,id)};
    k.discover(entry);
    return entry;
  }
  function patch(id,start){
    if(!k.discover)return;
    let left=Infinity,low=Infinity,near=Infinity,right=-Infinity,high=-Infinity,far=-Infinity;
    for(let i=start;i<positions.length;i+=3){
      const x=positions[i],y=positions[i+1],z=positions[i+2];
      left=Math.min(left,x);right=Math.max(right,x);
      low=Math.min(low,y);high=Math.max(high,y);
      near=Math.min(near,z);far=Math.max(far,z);
    }
    mark(id,(left+right)/2,(low+high)/2,(near+far)/2,right-left,high-low,far-near);
  }
  return {mark,patch};
}

// Different growth stages or cuttings of a species share one journal entry.
export const herbarium=new Map();
for(const entry of [...Object.values(plants),...crops]){
  if(!herbarium.has(entry[1]))herbarium.set(entry[1],entry);
}
