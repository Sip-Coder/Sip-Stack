// Keys identify an academy exhibit, not just the shared machine factory.
// Numeric references select that exhibit’s bibliography. Named references
// supply a more specific source for the feature in the cutaway.
const juiceWater = {label:'Tetra Pak Orange Book · Processing at the juice packer',url:'https://orangebook.tetrapak.com/chapter/processing-juice-packer'}
const tanks = {label:'Tetra Pak · Process tanks',url:'https://dairyprocessinghandbook.tetrapak.com/chapter/tanks'}
const carbonation = {label:'Krones · Blending and carbonation modules',url:'https://www.krones.com/en/products/machines/blending-and-carbonating.php'}
const fruit = {label:'FAO · Juice extraction and clarification',url:'https://www.fao.org/4/y2515e/y2515e07.htm'}
const separation = {label:'Tetra Pak · Centrifugal separation and fat standardization',url:'https://dairyprocessinghandbook.tetrapak.com/chapter/centrifugal-separators-and-milk-standardization'}
const farm = {label:'Tetra Pak · Milk collection and reception',url:'https://dairyprocessinghandbook.tetrapak.com/chapter/collection-and-reception-milk'}
const refrigeration = {label:'Tetra Pak · Refrigeration and utilities',url:'https://dairyprocessinghandbook.tetrapak.com/chapter/service-systems'}
const heating = {label:'Tetra Pak · Heat exchangers and holding tubes',url:'https://dairyprocessinghandbook.tetrapak.com/chapter/heat-exchangers'}
const malt = {label:'Bühler · Malting systems',url:'https://dam.buhlergroup.com/asset/a500a039bfbd4204bb7ccc9190f6d838'}
const coffee = {label:'Codex · Preventing ochratoxin contamination in coffee',url:'https://www.fao.org/input/download/standards/11250/CXP_069e.pdf'}
const parchment = {label:'FAO · Postharvest coffee in Kenya',url:'https://www.fao.org/4/x6939e/X6939e11.htm'}
const destoning = {label:'Bühler · Destoning by density',url:'https://www.buhlergroup.com/global/en/products/destoner.html'}
const sieving = {label:'Retsch · Analysis with test sieves',url:'https://www.retsch.com/products/sieving/sieve-shakers/'}
const sencha = {label:'World Green Tea Association · Sencha processing',url:'https://www.o-cha.net/english/teacha/cultivation/crudetea.html'}
const hojicha = {label:'Ippodo · Hojicha and stem hojicha',url:'https://ippodotea.com/collections/hojicha'}
const tea = {label:'World Green Tea Association · Japanese green-tea processing',url:'https://www.o-cha.net/english/cup/pdf/24.pdf'}
const adsorption = {label:'US EPA · Drinking-water treatment technologies',url:'https://www.epa.gov/sdwa/overview-drinking-water-treatment-technologies'}
const teaVessels = {label:'Tiantai · Kombucha process equipment',url:'https://kombuchaequipments.com/'}
const kombucha = {label:'Kombucha Brewers International · Code of practice',url:'https://kombuchabrewers.org/kombucha-code-of-practice/'}
const extraction = {label:'GEA · Continuous botanical extraction',url:'https://www.gea.com/assets/167371/'}
const beverages = {label:'GEA · Non-alcoholic and specialty beverage applications',url:'https://www.gea.com/assets/306253/'}
const membranes = {label:'Tetra Pak · Membrane technology',url:'https://dairyprocessinghandbook.tetrapak.com/chapter/membrane-technology'}
const chufa = {label:'D.O. Chufa de Valencia · Cultivation and drying',url:'https://chufadevalencia.org/la-chufa/'}
const horchata = {label:'BOE · Horchata product categories and preservation',url:'https://www.boe.es/buscar/act.php?id=BOE-A-1988-25809'}

const observations = {
  'water/intake-strainer':[juiceWater,'The basket presents more screen area than a flat disc across the pipe. Larger debris stays inside it while raw water crosses the perforations on its way to treatment.'],
  'water/raw-buffer':[tanks,'When the well delivers faster than the treatment line draws, the level rises. The air space above the water needs a breathing path, visible here under the vent hood.'],
  'water/ion-exchange':[0,'Each bead carries sites that exchange one kind of ion for another. The bottom collector retains the beads while water and dissolved ions pass through its slots.'],
  'water/ultrafiltration':[0,'Each fine tube in the bundle has a porous wall. Water can cross that wall along the length of the fibre, so a small housing can hold a large filtering area.'],
  'water/cartridge-guard':[juiceWater,'The folds put extra filter area around a single hollow core. Water crossing the pleats from the outer chamber collects in that central passage.'],
  'water/water-flavour-blend':[1,'The small flavour line determines how much concentrate enters the batch. The larger shaft beneath the motor distributes that dose through the water.'],
  'water/water-sparkling-contact':[carbonation,'Bubbles trace the point where gas enters the water. The pressure inside the contact vessel helps keep carbon dioxide in solution on its way to the filler.'],
  'juice/pulper-finisher':[0,'The paddles sweep pulp across the holes in a fixed cylinder. Small pieces and juice fall into the pan along the drum, while larger skins and seeds travel to its end.'],
  'juice/enzyme-doser':[0,'Trace the narrow line from the ingredient tank to the juice pipe. The pump meters an enzyme preparation that helps break down pectin, a contributor to juice viscosity.'],
  'juice/depectinization-tank':[fruit,'This tank gives pectinase time to act throughout a batch. The change in pectin can make the juice easier to clarify even before any solids leave the vessel.'],
  'juice/juice-centrifuge':[separation,'The cutaway shows thin sloping gaps between discs. Suspended pulp denser than the juice travels outwards into the bowl’s wide rim, leaving a clearer liquid closer to the axis.'],
  'juice/ultrafiltration':[1,'The open bores let juice circulate along the tubes. Liquid crossing the tube walls takes a separate path, leaving the recirculating juice richer in retained pulp and large molecules.'],
  'juice/deaeration':[0,'The distributor spreads juice over a large surface under vacuum. Entrained bubbles expand and escape more readily than oxygen already dissolved in the juice.'],
  'juice/aseptic-filling':[juiceWater,'Trace the protected product pipe all the way to the nozzle. An aseptic line has to protect the treated juice through filling and sealing, including its contact with the package.'],
  'milk/farm-pre-cooler':[farm,'A thin plate divides each milk channel from the next water channel. Removing heat here reduces the load on the bulk tank when fresh milk joins the chilled milk already inside.'],
  'milk/farm-bulk-tank':[0,'The cooling surface acts on milk near the tank wall. A slow agitator circulates milk past that surface and helps keep cream from collecting at the top.'],
  'milk/heat-recovery':[refrigeration,'The refrigeration circuit carries heat away from the milk. The exchanger diverts some of that heat to the water tank, so the farm gets warmer service water without mixing it with milk.'],
  'milk/milk-microfilter':[0,'The channels share a ceramic body with porous walls. The membrane grade determines which milk components cross, so the channel diameter alone tells you little about the separation.'],
  'milk/milk-deaerator':[0,'Air and water vapour rise together from milk entering the vacuum vessel. The overhead condenser returns condensed water to the milk while gases leave by a different connection.'],
  'milk/aseptic-milk-buffer':[0,'The level indicator shows how much of a pause at the filler the tank can absorb. Its closed connections preserve the aseptic path from the UHT unit to the package.'],
  'wine/optical-sorting':[0,'The belt spreads the grapes out for inspection. Optical sorting ties each decision to the position of a berry, so the reject mechanism can divert it as it reaches the end.'],
  'wine/crossflow-filter':[0,'Follow the return line back to the pump. Wine sweeps along the membrane during repeated passes while clarified filtrate crosses the wall and leaves on a separate line.'],
  'wine/cold-stability':[0,'The crystals at the bottom represent potassium hydrogen tartrate. Cooling encourages it to come out of solution in the tank, where wine can be drawn off above the deposit.'],
  'beer/barley-grader':[0,'A kernel that passes the upper slots but stays on the finer deck belongs to a middle size grade. Grading helps maltsters group barley that takes up water at a similar rate.'],
  'beer/specialty-roaster':[0,'The turning drum repeatedly lifts and drops the malt through the hot air. This extra roasting stage develops the deeper colour and flavour of selected specialty malts.'],
  'beer/malt-deculmer':[0,'Look along the screw from the dry malt inlet. Movement through the screened housing loosens brittle rootlets and lets them fall away from the much larger kernels.'],
  'beer/yeast-propagator':[0,'The vessel has a dedicated transfer connection for a yeast suspension. In a brewery, the propagator and the tank that holds yeast recovered from beer serve different purposes.'],
  'beer/yeast-storage':[0,'The jacket wraps around a vessel for yeast collected from a previous fermentation. Coolant stays outside the inner wall, separate from the crop visible in the transfer line.'],
  'beer/brewing-water-deaerator':[0,'The packing exposes a thin film of descending water to a rising gas stream. Oxygen moves out of the water into that stream and leaves above the packing.'],
  'beer/beer-centrifuge':[1,'The cone-shaped discs divide the beer into thin layers, shortening the path a yeast cell travels to a disc surface. The denser material then moves towards the bowl wall.'],
  'beer/beer-pasteurizer':[heating,'The plate pack transfers heat, while the loop above it gives the moving beer time at temperature. At a given flow, the volume of that loop determines the average holding time.'],
  'beer/draught-line':[0,'The coupler opens a route from keg to faucet. Cooling the line as well as the keg helps keep carbon dioxide dissolved until the pressure drops at the tap.'],
  'beer/line-cleaning':[0,'The changeover fitting turns a one-way dispense line into part of a return circuit. The pump drives circulation and the sight glass shows the returning stream.'],
  'spirits/distilling-grain-cleaner':[0,'The drive shakes a shallow layer of grain across the decks. Small debris can fall through a fine opening while a larger piece of straw travels over the screen.'],
  'spirits/grain-cooker':[0,'Look at how far the paddles reach from the shaft. They move thick grain slurry past the heated wall and carry heat back towards the centre of the cooker.'],
  'spirits/raw-grain-silo':[malt,'The high receiving spout and low grain gate make gravity part of the transfer system. The contents indicator tracks inventory between a delivery and the next milling run.'],
  'spirits/botanical-macerator':[1,'The botanicals here sit in liquid during maceration. Compare the suspended baskets used at Bombay Sapphire, where rising vapour passes through the botanicals.'],
  'spirits/spirit-receiver':[0,'A receiver collects a selected stream of condensed spirit. The dial gives its level and the plate identifies the batch, two separate pieces of information about the contents.'],
  'coffee/flotation-tank':[coffee,'A cherry less dense than the water floats into the skim channel. The lower takeoff collects sinking fruit, so this first split reflects buoyancy even when cherries look alike.'],
  'coffee/mucilage-tank':[parchment,'Beneath the sticky layer lies the parchment around each coffee seed. As the mucilage loosens, it becomes easier to wash away while the parchment stays on.'],
  'coffee/parchment-washer':[0,'Follow the path of the whole seeds along the channel. The rinse carries loosened mucilage away through a separate drain while parchment still encloses each seed.'],
  'coffee/effluent-screen':[coffee,'The wedge-shaped bars leave narrow slots at the upper face that widen underneath. The screen catches coarse coffee residue, but dissolved material continues with the wastewater.'],
  'coffee/solar-dryer':[0,'Raised trays expose the underside of the coffee to air. The ridge opening gives warm, moisture-laden air a way out of the covered drying space.'],
  'coffee/destoner':[destoning,'Upward air loosens the bed of beans. Dense stones keep closer contact with the vibrating surface, which carries them uphill towards the high discharge.'],
  'coffee/sample-roaster':[0,'A small drum lets a buyer roast a sample from a much larger lot. Comparing samples under a consistent roast makes differences in the green coffee easier to judge.'],
  'coffee/grind-sieve':[sieving,'Each sieve retains grounds that passed the coarser screen above. The mass on each layer and in the bottom pan describes the spread of grind sizes.'],
  'tea/leaf-cooler':[sencha,'Air reaches the leaves through openings in the moving belt. This rapidly cools freshly steamed leaf before the rolling and drying stages of sencha production.'],
  'tea/tencha-dryer':[0,'The broad nets carry steamed leaves through the heated chamber without pressing them into needles. This unrolled tea is tencha, the material later milled into matcha.'],
  'tea/hojicha-roaster':[hojicha,'This drum can roast green tea leaves or stems. A stem hojicha and a leaf hojicha can share the same roasting principle while starting with different fractions of the plant.'],
  'tea/stem-separator':[tea,'The fan here separates pieces by how they travel in moving air. An optical stalk sorter makes a different comparison, using the colour difference between leaf and stem.'],
  'kombucha/water-polisher':[adsorption,'A carbon grain contains many pores whose inner walls can hold certain taste and odour compounds. That internal surface is why the bed can remove some dissolved substances.'],
  'kombucha/hot-water-tank':[0,'A separate hot-water vessel lets the tea kettle draw from a reserve. Follow the heating circuit to see how heat reaches the water across the tank wall.'],
  'kombucha/tea-screen':[teaVessels,'Tea liquor drains through the sides and bottom of the basket. Dissolved tea compounds travel with it while leaf pieces wider than the openings stay behind.'],
  'kombucha/sugar-dissolver':[0,'At the hopper, sugar enters as individual crystals. Circulation renews the water at each crystal surface until dissolved sugar travels with the liquid.'],
  'kombucha/starter-reserve':[kombucha,'The reserve holds a separately identified portion of starter liquid. Its outlet belongs to the production line, apart from the route carrying finished kombucha to packaging.'],
  'kombucha/breathable-lid':[0,'The woven top spans the entire opening and the band holds its edge against the rim. The weave allows air through while keeping larger debris out.'],
  'kombucha/jacket-loop':[0,'A coolant passage hugs the outside of the vessel. The sensor indicates the temperature at its own location, while the return line carries heat away from the jacket.'],
  'kombucha/pellicle-handling':[0,'The sheet on the tray represents a cellulose pellicle that formed at the liquid surface. Its broad footprint follows the surface of the vessel that held it.'],
  'kombucha/flavour-washer':[fruit,'The spray bar spans the feed so water can reach fruit across the full width. Openings below let wash water and loosened dirt fall away from the outgoing fruit.'],
  'kombucha/flavour-mill':[fruit,'The rotor reduces prepared fruit to pulp. Notice the broad discharge that lets pulp and juice leave together for blending.'],
  'kombucha/flavour-blender':[0,'The inlet adds flavour to an already prepared base. The circulation drive spreads the addition through the batch, and the small valve gives access to a sample of the blend.'],
  'kombucha/centrifugal-clarifier':[separation,'The outside of the spinning bowl is where denser particles collect. The separate receiver shows why clarification removes suspended material while dissolved sugars stay in the beverage.'],
  'kombucha/thermal-finishing':[0,'The vertical returns fit a long holding path onto a short frame. Heat treatment at this stage changes whether the packaged kombucha can still be described as containing live cultures.'],
  'health/herb-wash':[0,'Several jets span the width of the bed to rinse soil from plant surfaces. The open tray below allows the rinse water to drain as the herbs advance.'],
  'health/root-wet-mill':[2,'The rotor cuts the root into smaller pieces, exposing more surface to the extraction liquid. The receiver still contains both the plant solids and the liquid.'],
  'health/botanical-dryer':[0,'The plenum spreads air beneath a wide, shallow layer of herbs. Air passing through that layer carries moisture away from the cut surfaces.'],
  'health/herb-grading':[sieving,'Stacked openings divide dried leaves and root pieces by size. The labels on the outlets refer to different fractions of the same feed, each retained at a different level.'],
  'health/pilot-infusion':[extraction,'The hoist lifts one basket of spent plant material out of a batch. A continuous extractor instead carries solids along a trough while liquid travels the other way.'],
  'health/extract-centrifuge':[separation,'The narrow gaps between discs shorten the distance a fine plant particle travels before reaching a surface. Heavier particles move towards the rim as clearer extract flows inwards.'],
  'health/extract-deaerator':[beverages,'The upper connection provides a path for gas released from the extract under reduced pressure. A separate bottom outlet draws liquid from below the gas space.'],
  'protein/pulse-bin':[0,'The fan feeds an air space beneath the pulses. Distributing air across the floor helps remove stored heat and limit moisture accumulation within the pile.'],
  'protein/pulse-cleaner':[0,'The feed channels present individual seeds to the optics. A discoloured pea can match sound peas in size and still take the reject path.'],
  'protein/pulse-huller':[0,'The rough roller rubs the outer coat off each pulse. A surrounding screen gives broken hull material a path away from the larger kernels.'],
  'protein/pulse-fine-mill':[0,'The teeth here form interleaving circles of pins. Kernels enter near the centre and encounter repeated impacts as they travel towards the outside of the rotor.'],
  'protein/pulse-screen':[sieving,'The wire cylinder stays still while the rotor sweeps flour past it. Fine particles pass through the wall and larger clumps continue along the axis to the end chute.'],
  'protein/protein-extraction-tank':[1,'The two impellers circulate flour at different depths. The bottom outlet carries a suspension of insoluble fibre as well as liquid containing extracted protein.'],
  'protein/protein-ultrafilter':[1,'Each plate adds membrane area in a compact stack. Water and smaller dissolved compounds can leave as permeate, raising the protein concentration in the retained stream.'],
  'energy/energy-carbon':[0,'The layer of black granules provides both a route for water and a large surface for adsorption. The bed has finite capacity even while water continues to flow through it.'],
  'energy/energy-ro':[membranes,'A rolled membrane sheet fits inside each pressure tube. Permeate spirals towards the central collector while the stream carrying the rejected salts continues along the element.'],
  'energy/energy-softener':[0,'In a sodium-cycle softener, calcium and magnesium bind to the resin as sodium enters the water. The collector keeps the much larger beads in the vessel.'],
  'energy/energy-uv':[0,'The sleeve separates the lamp from the water but transmits ultraviolet light. Water clarity matters because the light must reach across the gap between sleeve and reactor wall.'],
  'energy/energy-deaerator':[0,'The distributor exposes the blend to a low-pressure gas space before carbonation. The separate outlet carries the deaerated liquid onwards without dropping it through open air.'],
  'energy/energy-carbonation':[0,'The gas line feeds a distributor that spreads carbon dioxide through the moving blend. Pressure helps the dissolved gas stay in the drink during transfer to the filler.'],
  'energy/energy-cooling':[heating,'The product and coolant pass on opposite sides of thin plates. Narrow channels expose a large area of the moving blend to the cooling surface before carbonation.'],
  'carbonated/sugar-bin':[0,'Beneath the hopper a rotating screw moves dry sugar towards the dissolver. Its flights meter a volume of crystals, so the mass delivered also depends on how densely they pack.'],
  'carbonated/sugar-dissolver':[0,'The pitched blades drive circulation up and down the vessel. That movement carries incoming crystals away from the feed point and exposes them to fresh liquid.'],
  'carbonated/syrup-carbon':[0,'The syrup passes through a bed of porous carbon during this optional refining step. Some dissolved colour compounds can attach to the grain surfaces while sugar remains in solution.'],
  'carbonated/syrup-polisher':[0,'Folding the filter around a central tube increases the surface available to catch fine suspended particles. Dissolved sugar passes through with the syrup.'],
  'carbonated/liquid-metering':[1,'Individual metering heads share a common outlet pipe. Measuring each stream before the junction lets the blender track ingredients that would be hard to distinguish once combined.'],
  'carbonated/softdrink-carbon':[0,'The header divides incoming water between parallel beds. Splitting the flow gives each bed a longer contact time than sending the entire stream through one vessel of the same size.'],
  'carbonated/softdrink-softener':[0,'Hardness ions exchange places with ions held on the resin. A water stream can therefore become softer while still carrying dissolved minerals into the beverage plant.'],
  'carbonated/co2-storage':[0,'Liquid carbon dioxide occupies much less space than the same mass of gas. The two gauges distinguish the liquid level from the pressure inside the insulated vessel.'],
  'carbonated/returnable-washer':[0,'The pockets carry each bottle through successive wash and rinse zones. They keep the bottle aligned with the jets so water can reach inside through the neck.'],
  'fermented/grain-strainer':[0,'The clumps caught in the basket are kefir grains. The liquid passes through the openings to a separate tray, leaving the grains visible as a distinct fraction.'],
  'fermented/mother-culture':[1,'This vessel represents the liquid mother culture in a grain-based kefir process. The grains retained by the separation basket and the liquid in this tank play different roles.'],
  'fermented/kefir-standardizer':[0,'In the rotating bowl, lighter fat globules move towards the axis as the denser skim milk moves outwards. Separate exits allow measured portions to be blended back to a target fat content.'],
  'fermented/kefir-membrane':[0,'The wound leaf provides a long filtration surface inside a short cylinder. Removing a portion of water and small solutes as permeate raises the concentration of retained milk proteins.'],
  'fermented/kefir-deaeration':[0,'The top of the vessel leaves room for air released from the milk base to escape. Removing tiny bubbles helps prevent errors in later measurements based on liquid volume.'],
  'fermented/fruit-preparation':[0,'The broad anchor reaches close to the vessel wall to move thick fruit preparation. A separate tank allows the fruit stream to be prepared before it meets the cultured base.'],
  'fermented/fruit-screen':[0,'The guard screen limits the size of fruit pieces entering the next line. The opening has to accommodate the pieces intended to remain in the finished drink.'],
  'regional/soil-screen':[chufa,'The rotating drum lifts the harvested mixture and exposes new surfaces to the openings. Loose soil falls through while chufa tubers and similarly sized stones can travel to the end together.'],
  'regional/postharvest-washer':[0,'The wet drum turns the tubers over so water reaches soil caught in the creases. The openings let dirty water drain away before the chufa goes to drying.'],
  'regional/grading-table':[0,'The illuminated table gives a second check after size grading. A damaged tuber can be the correct size and still be picked out under the inspection light.'],
  'regional/density-selector':[0,'A flotation bath separates tubers according to their density relative to the liquid. The surface skimmer and the submerged conveyor pick up different fractions.'],
  'regional/sanitation-bath':[0,'The agitator moves tubers through the bath while a screened wall holds them back as liquid drains. This stage handles whole chufa before the mill opens the tubers.'],
  'regional/maceration-tank':[0,'The paddles keep milled chufa in contact with water. Both liquid and fibrous fragments leave through the low outlet for separation in the next machine.'],
  'regional/continuous-extractor':[0,'The sweeping paddles bring fresh slurry against the perforated cylinder. Liquid extract crosses the wall along its length while fibrous residue travels towards the end.'],
  'regional/inline-screen':[0,'Follow the pipe through the screen housing. A second screen can catch stray coarse fibres after pressing while the fine suspension that gives horchata its body continues downstream.'],
  'regional/plate-cooler':[heating,'Thin metal plates conduct heat from the fresh horchata to the cooling liquid. The corner passages route those two streams through alternating channels.'],
  'regional/pasteurization':[horchata,'The heating plates and holding tube perform different jobs. The first transfers heat to the horchata, while the length and bore of the second give the flowing product time at temperature.'],
  'regional/uht-route':[horchata,'The holding tube is only one part of the UHT route. Spanish rules for UHT horchata also address the starch in the chufa and require aseptic packaging.'],
  'regional/aseptic-packer':[1,'The enclosure protects the space where the nozzle meets the package. Aseptic packaging depends on the condition of the packaging material as well as the treated horchata.'],
}

export function study({key,station,sources}) {
  const [ref,note] = observations[key]
  // Narrate the places marked by the pins, including when the animation is paused.
  if (key==='beer/yeast-propagator') {
    station.demoSteps = [
      'The upper connection belongs to the brewery’s yeast circuit.',
      'The cutaway shows the liquid inside the vessel.',
      'The lower line carries a yeast suspension.'
    ]
    station.demoIntro = station.demoSteps[0]
  } else if (key==='fermented/mother-culture') {
    station.demoSteps = [
      'The inlet belongs to the dairy’s culture line.',
      'The highlighted tank holds a liquid intermediate.',
      'The outlet leads to another process vessel.'
    ]
    station.demoIntro = station.demoSteps[0]
  }
  return {note,source:typeof ref==='number' ? sources[ref] : ref}
}

// Some of the generic factories use a different exhibit in each academy.
// Locate additions in that exhibit's section plane, clear of moving parts.
export function detail(d,{model,item,station,academy}) {
  const {box,disc,rod,tube,ring,lathe,pipe,metal,glass} = d
  const silver = metal(0xd6dfdc), steel = metal(0x97aeb6), grey = metal(0x53666d)
  const bronze = metal(0xb48643), black = 0x202d33, gasket = 0x172126
  const id = station.id
  const [feed,body,outlet] = station.parts.map(p=>p.position)
  const sides = [-1,1]
  const {PI,cos,sin} = Math
  function radial(n,fn,phase=0) {
    for(let i=0;i<n;i++){
      const a = 2*PI*i/n+phase
      fn(cos(a),sin(a),a)
    }
  }
  // Curled lip of the bezel, crystal in front of the moving pointer and
  // a domed centre nut. Leave readings and process settings unnumbered.
  function bezel(x,y,z,r) {
    lathe(x,y,z,[[.93*r,-.31*r],[1.04*r,-.238*r],[1.04*r,-.024*r],[.986*r,.006*r]],steel,32,0,PI/2)
    ring(x,y,z,r,.055*r,silver,'z',36)
    ring(x,y,z+.023*r,r*.924,r*.029,gasket,'z')
    disc(x,y,z+.044*r,.92*r,r*.032,glass(0xc2e8e8))
    disc(x,y,z-.052*r,.086*r,.117*r,bronze,8)
  }
  function clamp(x,y,z,r) {
    // Split clamp with a cross-pin at the back and a threaded latch at the front.
    lathe(x,y,z,[[.647*r,-.21*r],[.896*r,-.195*r],[.959*r,0],[.896*r,.195*r],[.647*r,.21*r]],grey,24,0,0,PI/2)
    ring(x,y,z,r,.133*r,steel,'x')
    for (const s of sides) {
      ring(x+s*.158*r,y,z,r*.92,.065*r,silver,'x')
      box(x,y+s*.18*r,z+r*1.09,.35*r,.19*r,.44*r,steel)
      rod([x-.2*r,y+.12*s*r,z-.995*r],[x+.2*r,y+.12*s*r,z-.995*r],.138*r,grey)
    }
    tube(x,y,z+1.224*r,.067*r,.9*r,silver,10)
    tube(x,y+.305*r,z+1.224*r,.143*r,.152*r,bronze,6)
    tube(x,y-.318*r,z+1.224*r,.107*r,.1*r,grey,6)
  }
  // Stay rods outside a sight glass. The two collars engage the end seals.
  function cage(a,b,y,z,r) {
    for(const u of [a,b]) {
      ring(u,y,z,r*1.14,r*.22,steel,'x',24)
      ring(u,y,z,r*1.344,r*.043,gasket,'x',24)
    }
    for(const s of sides) {
      const h=y+s*r, v=z+.576*r
      rod([a,h,v],[b,h,v],.093*r,silver,8)
      for(const u of [a,b]) rod([u-.255*r,h,v],[u+.255*r,h,v],.154*r,grey,6)
    }
  }
  function bearing(x,y,z,r) {
    disc(x,y,z-r*.19,r,.46*r,grey)
    ring(x,y,z+.054*r,r*.802,.07*r,silver,'z',24)
    disc(x,y,z+.09*r,.575*r,.15*r,gasket)
    disc(x,y,z+.154*r,.424*r,.23*r,steel)
    disc(x,y,z+.28*r,.238*r,.09*r,silver,6)
    radial(4,(u,v)=>disc(x+.816*r*u,y+.816*r*v,z+.093*r,.107*r,.146*r,silver,6),PI/4)
  }
  function grille(x,y,z,r) {
    // Curved wire fan screen with crossed radial braces on the outer bezel.
    for(let j=1;j<=5;j++)ring(x,y,z,r*j/5,r*.022,j===5?steel:grey,'z')
    for(const s of sides) {
      const h=r*.71
      rod([x-h,y-s*h,z-.033*r],[x+h,y+s*h,z-.033*r],r*.055,steel)
      for(const i of sides)disc(x+i*h,y+s*i*h,z-.16*r,.063*r,.42*r,silver,6)
    }
    disc(x,y,z,r*.13,r*.155,steel)
  }
  function pull(x,y,z,w,vertical=false,finish=silver) {
    const p=(u,v)=>[x+(vertical?0:u)*w,y+(vertical?u:0)*w,z+v*w]
    for(const s of sides)disc(...p(.5*s,0),w*.106,w*.127,grey)
    pipe([p(-.5,0),p(-.5,.18),p(-.434,.237),p(.434,.237),p(.5,.18),p(.5,0)],.052*w,finish)
  }
  function hoop(x,y,z,r) {
    // Rolled edge, seam and split-band over-centre catch.
    ring(x,y,z,r,r*.025,silver,'y',40)
    box(x,y,z+r,.231*r,.109*r,.086*r,steel)
    for(const s of sides)tube(x+s*.092*r,y,z+r*1.051,.016*r,.129*r,bronze,8)
    box(x+.036*r,y,z+1.064*r,.255*r,.053*r,.026*r,grey)
  }

  switch(item.exhibitFamily) {
    case 'spring-intake':
      if(id==='intake-strainer'){
        // Screen reinforcement rings and the wheel spindle packing nut.
        for(const y of [.711,.983])ring(0,y,0,.276,.007,silver)
        tube(0,1.717,0,.078,.061,grey,6)
        ring(0,1.744,0,.05,.011,silver)
        clamp(-.782,1.303,0,.094)
        clamp(.782,1.077,0,.094)
      }else{
        bezel(0,1.925,.048,.119)
        for(const y of [.739,1.245])ring(0,y,0,.214,.006,steel)
        clamp(-.692,1.451,0,.064)
        clamp(.693,.416,0,.064)
      }
      return
    case 'bulk-storage':
      // Receiving spout sizes and cutaway positions differ for solids and liquid.
      clamp(-.819,feed[1],0,feed[2]*1.37)
      if(id==='sugar-bin') {
        for(const x of [-.484,1.214])clamp(x,.478,0,.19)
      }else{
        if(id==='spirit-receiver') {
          // This receiver ends in a blind cap. The front plate carries its lot code.
          ring(0,.314,0,.094,.009,silver)
          for(const s of sides)for(const j of sides)disc(.766+.245*s,.755+.181*j,.878,.009,.018,bronze,6)
        } else clamp(1.218,.351,.77,.127)
        if(id==='pulse-bin') grille(-1.042,.699,.74,.227)
        else if(id!=='farm-bulk-tank') bezel(.629,1.671,.805,.153)
      }
      return
    case 'resin':
      for(const s of sides){
        const y=s>0?.2:2.23
        bezel(.488*s,y,.119,.069)
        clamp(.748*s,y,0,.068)
      }
      // Annular distributor brace on the open side of the cutaway.
      ring(0,1.751,0,.16,.009,silver)
      hoop(0,1.9,0,.386)
      return
    case 'filter-skid':
      for(const y of [.654,1.181]) {
        cage(.944,1.192,y,.387,.062)
        // Outlet ferrule. Preserve the open bore and inspection windows.
        ring(1.414,y,.387,.082,.009,silver,'x')
      }
      if(academy==='wine'||academy==='water')bezel(-1.014,1.383,.281,.119)
      else {
        const bankY={juice:1.733,milk:1.504,energy:1.763,protein:1.482,fermented:1.466}[academy]
        bezel(-1.012,bankY+.267,.122,.119)
      }
      return
    case 'tank-blend': {
      // Pin 1 follows each tank's true height. The sample cup is the one
      // configuration with a side draw above the lower dished head.
      const r = {
        'water-flavour-blend':.558,'depectinization-tank':.635,'grain-cooker':.74,
        'botanical-macerator':.613,'hot-water-tank':.584,'flavour-blender':.651,
        'maceration-tank':.72,'fruit-preparation':.68,'protein-extraction-tank':.671,
        'sugar-dissolver':academy==='kombucha'?.59:.692
      }[id]
      const top=feed[1]+.103
      hoop(0,top+.043,0,r)
      // Lifting eyes on the cover, clear of the drive and ingredient hopper.
      for(const s of sides){
        const x=r*s*.713,z=r*.473
        box(x,top+.126,z,.092,.074,.043,steel)
        ring(x,top+.182,z,.052,.014,silver,'z',18)
      }
      clamp(.821,outlet[1],0,.071)
      if(id==='flavour-blender'){
        for(let i=1;i<=5;i++)box(1.088,.46+i*.047,.104+i*.002,.028+.022*(i%2),.005,.009,black)
      }else clamp(1.208,.252,0,.076)
      return
    }
    case 'separator':
      cage(-.702,-.357,2.326,0,.054)
      cage(.577,.949,2.028,0,.054)
      ring(0,.777,0,.62,.013,silver,'y',48)
      // Feed and product line couplings remain fixed as the bowl opens.
      clamp(-.864,2.326,0,.069)
      clamp(1.127,2.028,0,.069)
      return
    case 'air-removal':
      cage(.239,.739,body[1],0,.058)
      cage(.584,1.101,.371,.465,.058)
      bezel(1.027,id==='brewing-water-deaerator'?1.236:1.453,.225,.137)
      clamp(-.801,feed[1],0,.095)
      return
    case 'carbon-treatment':
      bezel(-1.17,1.357,.242,.139)
      ring(1.17,.78,.103,.121,.006,silver,'z')
      ring(1.17,.78,.105,.145,.005,grey,'z')
      clamp(-.648,feed[1],0,.093)
      return
    case 'chill-works':
      if(id==='energy-cooling'){
        for(const [x,y] of [[-1.284,2.284],[1.284,1.032]])bezel(x,y,.542,.117)
      }else{
        const x={wine:-1.061,beer:-1.029,kombucha:-1.003}[academy]
        grille(x,.981,.352,.207)
        if(id!=='jacket-loop')clamp(-.759,feed[1],0,.087)
      }
      return
    case 'carbonation-cellar':
      if(model==='uv'){
        // End seals and cable glands at each of the three lamp sockets.
        for(const i of [-1,0,1]){
          const y=1.482+.205*i, z=i?-.04:.092
          for(const s of sides)ring(.942*s,y,z,.08,.009,grey,'x',20)
          ring(1.175,y,z,.076,.009,silver,'x',20)
          ring(1.204,y,z,.047,.007,grey,'x',18)
        }
        for(const s of sides)ring(1.064*s,1.482,0,.467,.007,gasket,'x',40)
      }else if(model==='doser'){
        for(const x of [-.983,-.226,.531]){
          ring(x,1.212,.482,.15,.007,grey,'z')
          radial(6,(u,v)=>disc(x+.162*u,1.212+.162*v,.478,.011,.025,silver,6))
          // Seal the joint between metering head and drive.
          ring(x,1.212,.379,.174,.005,gasket,'z')
        }
      }else{
        const [x,y,z]=body
        bezel(x,y,z-.012,.155)
        ring(x,y,z-.044,.179,.006,grey,'z')
        ring(x,y,z-.065,.172,.005,silver,'z')
      }
      return
    case 'co2-works':
      for(const x of [-.378,-.03])bezel(x,1.561,.705,.144)
      return
    case 'heat-exchange': {
      // The monitor location changes with each holding circuit.
      const [x,y,w,h] = {
        'beer-pasteurizer':[-.021,.937,.616,.62],
        'thermal-finishing':[.274,.528,.732,.438],
        'plate-cooler':[1.177,1.411,.432,.603],
        'pasteurization':[.507,.503,.664,.449],
        'uht-route':[.682,1.337,.341,.516]
      }[id]
      box(x,y+.067*h,.321,.761*w,h*.508,.014,glass(0x9bcbd0))
      for(const s of sides){
        box(x+s*(w*.5-.015),y,.176,.014,h*.91,.22,silver)
        for(let j=0;j<5;j++)box(x+s*w*.5,y+h*(j-2)*.106,.178,.006,.012,.118,black)
      }
      // Hinged coupling on the horizontal product outlet, behind the cut plane.
      if(id!=='plate-cooler')clamp(1.413,outlet[1],.57,.065)
      else clamp(-1.413,outlet[1],.57,.065)
      return
    }
    case 'dairy-harvest':
      if(id==='farm-pre-cooler'){
        // Straight tie rods compressed by nuts and washers on the followers.
        for(const s of sides)for(const y of [.516,.941,1.352,1.777]){
          for(let i=0;i<4;i++)ring(s*(.575+i*.01),y,.335,.023,.003,silver,'x',12,4)
          ring(s*.523,y,.335,.042,.004,grey,'x',16)
        }
      }else{
        ring(-.806,1.153,0,.236,.008,silver)
        ring(-.806,.395,0,.225,.008,grey)
        for(const s of sides) {
          box(-.806+s*.072,.998,.256,.049,.037,.012,gasket)
          disc(-.806+s*.072,.998,.267,.013,.014,s===1?0xeaa949:0x81cdb2)
        }
      }
      return
    case 'wine-hall':
      for(const x of [-.996,.469])bearing(x,.919,.572,.102)
      return
    case 'grain-house':
      // Latches and folded pull on the transparent inspection panel.
      for(const x of [-1.032,.765]) {
        box(x,1.097,.462,.106,.156,.045,steel)
        box(x,1.13,.493,.071,.135,.032,grey)
        disc(x,1.114,.512,.021,.021,bronze,6)
      }
      pull(-.11,.837,.448,.29)
      return
    case 'roast-room': {
      const r=feed[0]/.94,y=feed[1]
      const lip=academy==='coffee'?silver:academy==='beer'?metal(0xbf7b4e):bronze
      ring(0,y,r*.108,r*.889,r*.016,lip,'z',48)
      ring(0,y,r*.108,r*.995,r*.013,grey,'z',48)
      bezel(-1.33*r,y-.018*r,.248*r,.156*r)
      return
    }
    case 'draught-system':
      // Retaining strips on the louvred cooler and knurling on the tap union.
      for(const s of sides){
        box(.48+s*.216,.465,.317,.013,.486,.055,steel)
        for(const j of sides)disc(.48+s*.216,.465+.225*j,.346,.009,.01,bronze,6)
      }
      radial(16,(u,v)=>rod([.51+.021*u,1.313+.021*v,.097],[.51+.021*u,1.313+.021*v,.111],.0015,silver,5))
      return
    case 'sorting-house':
      if(model==='soak'){
        bearing(-.767,1.214,.475,.086)
      }else if(id==='soil-screen'){
        // Secondary collars at the ends of the trunnion rollers.
        for(const s of sides)for(const e of sides){
          const x=s*.626-.029+e*.086
          ring(x,1.177-.066*x-.448,.348,.043,.008,silver,'x',16)
        }
      }else if(id==='grading-table'){
        bearing(-1.083,.728,.653,.097)
      }else if(id==='pulse-cleaner'){
        box(-.621,1.044,.48,.346,.18,.008,glass(0xa1c2d3))
        pull(-.295,.674,.417,.205,true)
      }else{
        const y=id==='barley-grader'?.724:.812
        // A transparent cover over the eccentric allows the offset drive to show.
        ring(-.554,y,.62,.163,.01,steel,'z')
        disc(-.554,y,.619,.161,.008,glass(0xb0d3dc))
        for(const s of sides)disc(-.554+s*.154,y,.569,.014,.117,grey,6)
      }
      return
    case 'wash':
      if(id==='line-cleaning'){
        bezel(.353,1.132,-.061,.145)
        for(const y of [1.385,1.575])ring(-.67,y,.08,.06,.009,silver)
      }else if(id==='sanitation-bath'){
        for(const y of [.552,1.154])hoop(0,y,0,.441)
      }else if(id==='postharvest-washer'){
        for(const x of [-.971,-.149,.149,.971])ring(x,1.04,0,.428,.009,steel,'x',36)
      }else{
        for(const s of sides){
          pull(s*.38,.577,.506,.18)
          pull(s*.643,1.195,.481,.207,true)
        }
      }
      return
    case 'screen-separation':
      if(id==='syrup-polisher'){
        cage(-1.148,-.532,1.647,0,.087)
        cage(.51,1.143,.749,0,.073)
      }else if(id==='inline-screen'){
        cage(.915,1.36,1.108,0,.086)
        bezel(1.149,1.156,.086,.099)
      }else if(id==='fruit-screen'){
        cage(.119,1.095,.657,0,.072)
        clamp(1.133,.657,0,.089)
      }else{
        bearing(.326,1.265,.591,.072)
      }
      return
    case 'finisher':
      if(academy==='juice'){
        for(const s of sides){
          ring(.87*s,1.38,0,.412,.009,silver,'x',40)
          ring(.906*s,1.38,0,.409,.006,gasket,'x',40)
        }
        pull(0,.949,.412,.293)
      }else{
        for(const y of [.849,1.577]) hoop(-.16,y,0,.497)
        for(const s of sides)ring(-.16+s*.51,1.272,0,.112,.009,silver,'x')
      }
      return
    case 'wet-screen': {
      const [x,y,z,r]={
        'flotation-tank':[.65,.924,.831,.158],
        'effluent-screen':[.63,.464,.763,.105],
        'tea-screen':[.488,.369,.702,.074]
      }[id]
      // The liquid is animated through the centre, behind the rolled outlet lip.
      ring(x,y,z,.944*r,r*.054,silver,'z')
      ring(x,y,z-.048,r*1.38,.033*r,gasket,'z')
      ring(x,y,z-.083,r,.089*r,grey,'z')
      ring(x,y,z-.1,r,.067*r,silver,'z')
      return
    }
    case 'coffee-mill':
      for(const x of [-.534,-.176,.182]){
        tube(x,1.459,0,.057,.034,silver,6)
        ring(x,1.397,0,.074,.008,grey)
      }
      hoop(.187,.467,0,.096)
      return
    case 'dryer':
      if(academy==='coffee'){
        // Roller journals and winding handle on the retractable front.
        for(const s of sides)clamp(s*1.62,1.411,.772,.054)
        rod([1.65,1.411,.772],[1.716,1.411,.772],.022,silver)
        rod([1.716,1.411,.772],[1.716,1.267,.83],.019,grey)
        rod([1.704,1.267,.83],[1.839,1.267,.83],.028,d.wood(0x915235))
      }else{
        for(const s of sides)grille(s*.462,.563,.629,.225)
        pull(1.874,.697,.519,.235)
      }
      return
    case 'tea-harvest':
      for(const x of [-.67,.484])grille(x,.499,.507,.195)
      return
    case 'tea-leaf':
      pull(1.606,.991,.462,.181)
      for(const s of sides) {
        const x=1.606+s*.137
        box(x,.968,.462,.018,.037,.009,silver)
        disc(x,.968,.465,.006,.01,grey,6)
      }
      return
    case 'herb-garden':
      if(model==='washer'){
        pull(1.517,.605,.403,.237)
        for(const x of [-1.412,1.068])ring(x,.899,.452,.071,.007,grey,'z')
      }else if(model==='wet-mill'){
        hoop(.594,.351,.122,.229)
        hoop(.594,.616,.122,.229)
      }else{
        hoop(0,.409,0,.442)
        ring(0,1.201,0,.451,.006,silver)
        ring(0,.449,.58,.049,.005,grey,'z',18)
      }
      return
    case 'pulse-mill':
      if(id==='pulse-huller'){
        for(const x of [-.964,1.094]){
          for(const s of sides)ring(x+.037*s,1.54,0,.545,.008,steel,'x',40)
          ring(x,1.54,0,.546,.005,gasket,'x',40)
        }
      }else{
        ring(-.232,1.424,.34,.799,.011,grey,'z',56)
        ring(-.232,1.424,.339,.853,.008,silver,'z',56)
      }
      return
    case 'dry-screen':
      if(id==='destoner')grille(.126,.75,.707,.254)
      if(id==='stem-separator')grille(-1.149,1.588,.65,.239)
      if(id==='grind-sieve'){
        for(const x of [-.564,.564]){
          for(let j=0;j<7;j++)ring(x,1.884+.011*j,0,.041,.003,steel,'y',16,4)
          tube(x,1.951,0,.058,.03,grey,6)
        }
        box(0,.884,.609,.37,.103,.014,glass(0xc4dedf))
      }
      if(id==='herb-grading'){
        disc(.381,1.138,.692,.154,.008,glass(0x9fbbbf))
        ring(.381,1.138,.691,.149,.008,steel,'z')
        for(const s of sides)disc(.381+s*.126,1.138,.652,.019,.089,grey)
      }
      if(id==='pulse-screen')for(const x of [-.743,.885]){
        for(const s of sides)ring(x+s*.04,1.467,0,.469,.009,silver,'x',40)
      }
      return
  }

  // The unsectioned models predate the separate equipment families.
  switch(model) {
    case 'doser':
      // Seat the ingredient reservoir on a cradle over the metering pump.
      for(const s of sides)for(const e of sides){
        const x=-.6+s*.29,z=e*.254
        tube(x,.65,z,.033,.359,steel)
        tube(x,.503,z,.067,.039,grey)
      }
      hoop(-.6,2.58,0,.502)
      tube(-.6,2.68,0,.173,.087,steel)
      tube(-.6,2.721,0,.191,.047,grey)
      pull(-.6,2.7,.169,.114)
      ring(.05,.9,.596,.137,.016,steel,'z')
      radial(8,(u,v)=>disc(.05+.139*u,.9+.139*v,.609,.014,.024,silver,6))
      for(let i=0;i<6;i++)box(.058,.74+i*.055,-.15,.406,.021,.017,black)
      return
    case 'filler':
      // Framed aseptic isolator. Open the sides to view through the glass.
      for(const x of [.151,1.349]){
        for(const z of [-.35,.703])box(x,1.658,z,.058,2.294,.059,steel)
        for(const y of [.544,2.756])box(x,y,.175,.062,.062,1.072,silver)
        box(x,1.65,.179,.018,2.176,1.034,glass(0x9ccdd4))
      }
      for(const y of [.524,.775,2.781])box(.75,y,.703,1.234,.037,.06,grey)
      box(.75,.65,.702,1.17,.223,.025,steel)
      for(let j=0;j<16;j++)box(.75+(j-7.5)*.059,.642,.717,.032,.112,.009,black)
      pull(1.258,1.664,.728,.303,true)
      for(const y of [1.041,2.509]) {
        box(.16,y,.735,.14,.129,.038,grey)
        tube(.16,y,.753,.021,.147,silver)
      }
      // Reservoir support, neck ferrule and filling head carrier.
      lathe(-.8,0,0,[[.494,.514],[.49,.557],[.46,.593],[.46,.684],[.507,.706]],steel)
      hoop(-.8,2.357,0,.535)
      for(const y of [1.982,2.18,2.224])tube(.8,y,.4,.067,.024,silver)
      for(const x of [.733,.867])tube(x,2.352,.4,.011,.435,grey)
      tube(.8,2.396,.4,.09,.066,steel,6)
      return
    case 'separator':
      // The old nine shallow discs were almost flat in section. Retain the
      // original animated assembly, reshape the discs around the central riser.
      d.partRoot.traverse(o=>{
        const p=o.geometry?.parameters
        if(!o.isMesh||p?.height!==.06||Math.max(p.radiusTop,p.radiusBottom)!==.65)return
        const g=new d.T.LatheGeometry([[.652,-.074],[.652,-.059],[.202,.192],[.161,.192],[.161,.174],[.2,.174],[.652,-.074]].map(q=>new d.T.Vector2(...q)),48)
        o.geometry.dispose()
        o.geometry=g
      })
      tube(0,1.557,0,.159,1.664,steel)
      lathe(0,0,0,[[.832,.597],[.903,.656],[.895,.726],[.7,.811],[.48,.849],[.156,.88]],grey,48)
      lathe(0,0,0,[[.151,2.112],[.318,2.167],[.474,2.222],[.886,2.316],[.933,2.344],[.929,2.39],[.309,2.48],[.069,2.48]],steel,48)
      tube(0,2.545,0,.078,.211,silver)
      tube(0,2.56,0,.1,.054,steel)
      hoop(0,2.56,0,.101)
      clamp(1.203,2.15,.4,.082)
      clamp(1.203,1.35,.4,.085)
      for(const s of sides)for(const e of sides){
        tube(.52*s,.098,.52*e,.129,.119,grey)
        tube(.52*s,.026,.52*e,.139,.05,black)
      }
      ring(0,.183,0,.905,.019,steel)
      return
    case 'washer':
      for(const x of [-1.4,1.4])bearing(x,1.04,.588,.116)
      for(const x of [-.7,0,.7]){
        for(const s of sides){
          box(x,1.054,s*.56,.115,.151,.254,steel)
          tube(x,1.116,s*.618,.069,.08,grey,6)
        }
        for(const z of [-.3,0,.3]){
          tube(x,2.066,z,.06,.067,steel,6)
          ring(x,2.034,z,.055,.009,bronze)
        }
      }
      box(0,.8,.562,2.83,.117,.039,steel)
      for(let j=-12;j<=12;j++)box(j*.104,.8,.583,.052,.02,.008,black)
      return
    case 'wet-mill':
      // Bridge the gap between funnel and cutting chamber with a clamped throat.
      ring(0,2.765,0,.666,.026,silver)
      ring(0,2.751,0,.662,.017,grey)
      tube(0,1.827,0,.237,.162,steel)
      hoop(0,1.878,0,.25)
      lathe(0,0,0,[[.579,1.74],[.558,1.793],[.334,1.832],[.228,1.832]],steel)
      tube(0,1.158,0,.525,.112,grey)
      tube(0,1.333,0,.111,.342,silver)
      tube(0,1.526,0,.094,.055,grey,6)
      // Motor casing below the deck.
      tube(0,.616,0,.254,.691,grey)
      radial(18,(u,v,a)=>box(.25*u,.622,.25*v,.068,.541,.024,steel,-a))
      for(const y of [.327,.89])ring(0,y,0,.257,.023,silver)
      box(.95,.494,.5,.749,.019,.749,black)
      for(const s of sides){
        box(.95+s*.359,.53,.5,.027,.09,.75,silver)
        box(.95,.53,.5+s*.359,.713,.09,.027,silver)
      }
      pull(.95,.29,.88,.224)
      return
    case 'culture-vessel':
      if(id==='breathable-lid'){
        // Stitching along the finished hem of the woven cap.
        radial(84,(u,v,a)=>box(.863*u,1.053,.863*v,.011,.009,.033,0xe9dec4,-a))
        for(const x of [-.044,.044])disc(x,1.032,.949,.01,.021,silver,8)
      }else if(id==='pellicle-handling'){
        for(const x of [-.982,.199]) pull(x,1.144,.555,.202)
        for(const x of [-1.098,1.098])for(const z of [-.52,.52]){
          tube(x,.901,z,.073,.053,steel)
          tube(x,.11,z,.064,.029,grey,6)
        }
      }else{
        // Dished vessel head, paired lifting eyes and a continuous
        // transition from the previously unsupported inlet to the shell.
        lathe(0,0,0,[[.916,2.518],[.91,2.562],[.845,2.603],[.64,2.642],[.36,2.664],[0,2.669]],steel,48)
        pipe([[-.81,2.75,0],[-.663,2.75,0],[-.61,2.727,0],[-.6,2.617,0]],.052,silver)
        tube(-.602,2.653,0,.092,.049,grey,6)
        clamp(-1.141,2.75,0,.071)
        for(const s of sides){
          box(s*.6,2.62,.414,.137,.097,.052,steel)
          ring(s*.6,2.691,.414,.069,.017,silver,'z',20)
        }
        for(const s of sides)for(const e of sides){
          box(.7*s,.417,.7*e,.227,.083,.227,grey)
          box(.7*s,.224,.7*e,.132,.035,.132,silver)
        }
        if(academy==='coffee'){
          // Parchment seeds with an irregular translucent mucilage layer.
          for(let i=1;i<=41;i++){
            const u=i*2.39996,r=.11*Math.sqrt(i),x=r*cos(u),z=r*sin(u)
            d.ball(x,2.122,z,.046,.034,.069,0xd5b67c,9,u)
            d.ball(x,2.123,z,.054,.044,.075,glass(0xf7dbab),9,u)
          }
        }else{
          tube(.282,2.669,0,.209,.083,grey)
          tube(.282,2.723,0,.222,.03,silver)
          hoop(.282,2.719,0,.226)
          ring(.282,2.739,0,.166,.009,grey)
        }
      }
      return
  }
}
