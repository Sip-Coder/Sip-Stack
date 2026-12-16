// Technical comparisons refer to a principle or a published example.
// Use named references for additions and share the existing reading list otherwise.
const references = {
  waterSampling: {label:'US EPA · Groundwater sampling',
    url:'https://www.epa.gov/sites/default/files/2017-07/documents/groundwater_sampling301_af.r4.pdf'},
  turbidity: {label:'EPA · Turbidity',
    url:'https://www.epa.gov/sites/default/files/2015-08/documents/method_180-1_1993.pdf'},
  conductivity: {label:'US EPA · Conductivity',
    url:'https://archive.epa.gov/water/archive/web/html/vms59.html'},
  alkalinity: {label:'Hach · Alkalinity',
    url:'https://www.hach.com/parameters/alkalinity'},
  juice: {label:'Tetra Pak Orange Book · Processing at the juice packer',
    url:'https://orangebook.tetrapak.com/chapter/processing-juice-packer'},
  density: {label:'Anton Paar — Density and alcohol measurement',
    url:'https://wiki.anton-paar.com/en/density-and-density-measurement/'},
  objective: {label:'Nikon MicroscopyU · Microscope objectives',
    url:'https://www.microscopyu.com/microscopy-basics/microscope-objective-specifications'},
  grainMeter: {label:'Sinar · Grain and coffee moisture meters',
    url:'https://www.sinar.co.uk/'},
  kiln: {label:'Bühler — RimoMalt kilning process',
    url:'https://www.buhlergroup.com/content/dam/Canto/GQ/MB/GQ_MB_RimoMalt_EN_TS_03B.pdf'},
  malting: {label:'Canada Malting — Process',
    url:'https://canadamalting.com/process/'},
  greenCoffee: {label:'Codex · Preventing ochratoxin contamination in coffee',
    url:'https://www.fao.org/input/download/standards/11250/CXP_069e.pdf'},
  roast: {label:'Agtron · Coffee analysis',
    url:'https://agtroninc.com/'},
  moisture: {label:'CEM · Moisture analysis',
    url:'https://cem.com/en/smart-6'},
  balance: {label:'Sartorius · Laboratory balances',
    url:'https://www.sartorius.com/en/products/weighing/laboratory-balances'},
  pump: {label:'Tetra Pak · Pump types and flow paths',
    url:'https://dairyprocessinghandbook.tetrapak.com/chapter/pumps'},
  packInspection: {label:'Krones · Bottle and container inspection',
    url:'https://www.krones.com/en/products/filling-and-packing-technology/single-machines/inspection-technology/'},
  aperture: {label:'Nikon MicroscopyU · Numerical aperture',
    url:'https://www.microscopyu.com/microscopy-basics/numerical-aperture'},
  herb: {label:'WHO · Quality control methods for herbal materials',
    url:'https://www.who.int/publications/i/item/9789241500739'},
  scan: {label:'Microtrac · Turbiscan Tower',
    url:'https://www.microtrac.com/products/static-multiple-light-scattering/turbiscan-tower/'},
  seam: {label:'Canadian Food Inspection Agency · Metal can defects and double seams',
    url:'https://inspection.canada.ca/en/preventive-controls/controls-food/metal-can-defects'},
  reception: {label:'Tetra Pak · Milk collection and reception',
    url:'https://dairyprocessinghandbook.tetrapak.com/chapter/collection-and-reception-milk'},
  rheology: {label:'Anton Paar · Rheology through the food-product life cycle',
    url:'https://www.anton-paar.com/?L=1&document=68717&eID=documentsDownload'},
}

const comparisons = {
  'water/production-well': [0,
    'Slots low on the casing admit water while screening out coarse sediment. The solid casing and cap above protect a different boundary, the one between the bore and the surface.'],
  'water/observation-well': [references.waterSampling,
    'Follow the tape back to the casing rim. A depth reading only describes a change in water level if successive readings share a fixed reference point.'],
  'water/sampling-pump': [references.waterSampling,
    'The sample bottle and the flow cell have different jobs. The cell carries water past the probes while the bottle preserves the identity of a single collection.'],
  'water/field-monitor': [references.waterSampling,
    'The paired probes describe different properties of the same water. pH tracks hydrogen ion activity and specific conductance responds to the dissolved ions that carry current.'],
  'water/packed-aerator': [0,
    'Water spreads over the packing as a thin film while air travels through the gaps. A large wetted area helps volatile compounds pass from water into air.'],
  'water/ozone-contact': [0,
    'The submerged outlets distribute gas below the water surface. The upper gas line carries what leaves the contact space, separate from the liquid outlet.'],
  'water/water-cip': [0,
    'Follow the return line back to the supply vessels. A conductivity change can distinguish the returning wash solution from the water that follows it.'],
  'water/turbidimeter': [references.turbidity,
    'A nephelometer looks across the beam at roughly a right angle. Particles scatter light toward this detector even when most of the beam travels straight ahead.'],
  'water/conductivity': [references.conductivity,
    'The sensing cell responds to mobile ions in the water. Two waters with similar conductivity can contain quite different salts.'],
  'water/alkalinity-bench': [references.alkalinity,
    'The probe follows pH as the burette delivers acid. The amount needed to reach the endpoint measures the water’s acid-neutralising capacity.'],
  'water/bottle-vision': [0,
    'A backlight outlines the container body. A separate view of the mouth can reveal a damaged sealing rim that blends into the neck in a side view.'],

  'juice/maturity-kit': [0,
    'The penetrometer records resistance in the flesh while the refractometer examines expressed juice. Fruit can soften without a matching rise in soluble solids.'],
  'juice/brix-bench': [0,
    'The prism responds to all the dissolved material in the juice. A value in degrees Brix represents an equivalent sucrose solution and can include a contribution from fruit acids.'],
  'juice/acid-bench': [references.juice,
    'The curve follows a change in pH as the burette delivers a measured volume. Juice acidity can be expressed as an equivalent mass of a reference acid such as citric acid.'],
  'juice/oxygen-bench': [0,
    'Free bubbles can disappear while oxygen remains dissolved in juice. The enclosed cell allows a comparison on either side of a deaerator with less exposure to the room.'],
  'juice/hpp-vessel': [0,
    'The basket keeps packages together during loading. Water around each package transmits pressure in every direction, including into recesses in the pack.'],

  'milk/forage-lab': [0,
    'A small test portion can only describe the forage represented in the mix. A change in crop or harvest lot can change the feed value behind the same-looking sample.'],
  'milk/milking-cluster': [0,
    'The rigid cup surrounds a flexible liner. Pressure changes in the space between them flex the liner while milk travels inside it toward the claw.'],
  'milk/vacuum-service': [0,
    'The pump draws air from the vacuum line. The pulsator uses that pressure difference to move the liners, while the milk travels along its own circuit.'],
  'milk/milk-flow-meter': [0,
    'Flow describes the rate of delivery at a given instant. The area under a flow-versus-time curve gives the total yield for that animal and milking.'],
  'milk/milk-cleaning': [0,
    'Recovery depends on knowing what is coming back. A return sensor can distinguish a concentrated wash solution from the dilute boundary between two liquids.'],
  'milk/milk-quality': [0,
    'Composition and acceptance are separate questions. A milk sample can have the expected fat content and still fail a check for inhibitory substances.'],

  'wine/pressure-chamber': [0,
    'Notice how the leaf stalk projects through the seal. The instrument balances the tension in the xylem with pressure surrounding the enclosed leaf.'],
  'wine/grape-sampling': [2,
    'A refractometer translates the bending of light at the prism into a soluble-solids reading. The result belongs to the sampled juice, so berry selection affects its meaning for the vineyard.'],
  'wine/stave-moisture': [1,
    'The pins make electrical contact with the wood. Species and temperature both affect the relationship between resistance and moisture content.'],
  'wine/membrane-press': [0,
    'The flexible membrane occupies one side of the drum. Opposite it, perforated channels give the expressed juice a path through the compressed fruit to the collection tray.'],
  'wine/juice-flotation': [0,
    'Bubbles attach to suspended particles and lift them into a floating layer. This leaves a clearer region below the solids, reversing the usual arrangement in a settling tank.'],
  'wine/cap-punchdown': [0,
    'Skins collect above the fermenting liquid in a floating cap. The broad foot pushes a patch of skins back below the surface and renews contact with the must.'],
  'wine/oxygen-meter': [0,
    'Wine can pick up oxygen during transfer. A closed connection helps distinguish that pickup from oxygen introduced while moving a sample into an open cup.'],

  'beer/steep-vessel': [0,
    'The water line and air path serve different phases of steeping. Immersion hydrates barley while a drained interval allows gas exchange between the grains.'],
  'beer/germination-bed': [0,
    'Fresh humidified air reaches the grain through the floor. The travelling turner loosens the bed so growing rootlets do not knit it into a solid mat.'],
  'beer/malt-kiln': [0,
    'The space beneath the drying floor is a plenum. It distributes air across the width of the bed before that air rises through the malt and carries moisture away.'],
  'beer/beer-tpo': [0,
    'There are two oxygen reservoirs in a capped beer. Total package oxygen accounts for oxygen dissolved in the beer and oxygen in the space under the closure.'],
  'beer/beer-carbonation': [0,
    'An enclosed transfer path keeps beer connected to the measuring chamber. Carbon dioxide escaping as bubbles during an open pour would change the sample being measured.'],
  'beer/beer-density': [references.density,
    'The filled tube oscillates at a frequency that depends on its mass. Alcohol and dissolved extract both change beer density, so a single density reading cannot separate their contributions.'],
  'beer/yeast-microscope': [references.objective,
    'The short barrels on the nosepiece are separate objectives. Their markings describe properties including magnification and numerical aperture, which affect how much detail reaches the eyepieces.'],

  'spirits/grain-moisture': [references.grainMeter,
    'A grain meter uses a calibration tied to the crop. Whole barley kernels fill the test cell differently from a fine flour, even at the same water content.'],
  'spirits/botanical-selection': [0,
    'A lens brings small surface features of each botanical into view. Keeping the lots separate lets a buyer trace differences in colour, shape or damage back to a particular batch.'],
  'spirits/distilling-steep': [0,
    'During an air rest the grain remains wet even after water drains away. The gaps between kernels become paths for air and carbon dioxide.'],
  'spirits/distilling-germination': [references.kiln,
    'The turning assembly moves across the grain while air passes through it from below. The two motions help keep a deep germinating bed loose and evenly ventilated.'],
  'spirits/distilling-kiln': [references.malting,
    'The kiln arrests germination by drying green malt. Its exhaust carries water removed from the grain while the heat exposure also influences the malt’s flavour.'],
  'spirits/rectifying-column': [0,
    'The repeated levels represent contact trays. Rising vapour meets descending liquid at successive stages, and the condenser above can return some liquid as reflux.'],
  'spirits/botanical-vapour-basket': [0,
    'Perforations support the botanicals above the liquid and allow vapour through the bed. Volatile aromas travel onward with the vapour to the condenser.'],
  'spirits/spirit-sampling-safe': [0,
    'The glazed enclosure allows a view of spirit flowing between receivers. Historically a customs lock restricted direct access while the operator could still observe and direct the stream.'],
  'spirits/spirit-density': [0,
    'Temperature and composition both affect density. A water–ethanol conversion alone can give a misleading strength for a sweetened spirit because dissolved sugar also changes density.'],

  'coffee/parchment-huller': [references.greenCoffee,
    'Parchment is the dry endocarp surrounding the seed. The hulling chamber frees that layer, and an air stream can carry the light husk away from the denser green beans.'],
  'coffee/moisture-meter': [references.greenCoffee,
    'A meter describes the beans in its cup. Different parts of a drying lot can retain different amounts of water even when their surfaces feel equally dry.'],
  'coffee/liner-packer': [0,
    'The liner surrounds the beans inside the transport sack. It can limit exchange with humid surroundings, but moisture already in the beans remains inside the barrier.'],
  'coffee/roast-colour': [references.roast,
    'The reference disc shows a visible colour comparison. Some commercial roast analysers also measure near-infrared reflectance, so their readings depend on the instrument’s optical scale.'],
  'coffee/cupping-table': [0,
    'The spoon breaks the crust of floating grounds, releasing aroma from the cup. Repeated cups under one sample code let a taster detect a difference within the lot.'],
  'coffee/brew-refractometer': [0,
    'The refractometer estimates dissolved solids in the brew. Multiplying that fraction by beverage mass estimates the mass of solids recovered in the cup.'],

  'tea/moisture-check': [references.moisture,
    'A heated pan sits on a balance. Its falling mass gives a loss-on-drying result that can include volatile aroma compounds escaping with the water.'],
  'tea/tea-bagger': [0,
    'The doser meters leaf while the web forms the bag. The seals must contain loose fragments while the surrounding porous material lets water reach the leaves.'],
  'tea/barrier-packer': [0,
    'The jaws close the mouth of the outer pouch. Once that seam is opened, the barrier can no longer keep fresh air away from the tea between servings.'],
  'tea/tasting-set': [0,
    'The serrated rim holds back infused leaves as liquor pours into the tasting bowl. The pale bowl makes it easier to compare liquor colour separately from the wet leaves.'],

  'kombucha/ingredient-balance': [references.balance,
    'Taring the vessel removes its mass from the displayed portion. Weighing tea and sugar separately keeps their ratio independent of how tightly the loose leaf packs.'],
  'kombucha/transfer-pump': [references.pump,
    'Liquid enters near the centre of the rotating impeller. The vanes carry it outward into a surrounding collector that feeds the discharge pipe.'],
  'kombucha/air-sparger': [0,
    'The lower element divides incoming gas into bubbles. The upper vent serves a different purpose by giving gas above the liquid a separate exit.'],
  'kombucha/pack-inspection': [references.packInspection,
    'A side view can compare a label with its intended position. A view of the closure can reveal a tilted cap even when the label is correctly aligned.'],
  'kombucha/ph-meter': [0,
    'The probe reports pH on a logarithmic scale. A one-unit shift represents a tenfold change in hydrogen ion activity.'],
  'kombucha/ta-titrator': [0,
    'The electrode marks the endpoint while the delivery column tracks the volume needed to reach it. Two samples with the same starting pH can require different amounts of titrant.'],
  'kombucha/ethanol-analyser': [0,
    'A sample position identifies the packaged lot. Fermented tea contains residual sugars and acids, which complicate any estimate of ethanol based on density alone.'],
  'kombucha/culture-microscopy': [references.aperture,
    'The objective gathers a cone of light from the slide. Its numerical aperture limits how closely spaced two features can be and still appear distinct.'],
  'kombucha/cip-cart': [0,
    'The mobile frame carries both the liquid supply and the circulation pump. The return connection completes a loop through equipment that stays in place.'],

  'health/botanical-sample': [references.herb,
    'The mount keeps the leaf margin and vein pattern visible together. These features can support a comparison with reference material even when two leaves share the same colour.'],
  'health/botanical-moisture': [references.moisture,
    'The drying hood supplies heat while the pan tracks mass. Aromatic plant material may lose volatile oils as well as water, so the mass change depends on the method.'],
  'health/extract-ph': [0,
    'The first probe describes the extract’s current pH. The second cell shows how strongly the extract resists a change in pH when titrated.'],
  'health/extract-sensory': [0,
    'A common light source gives both samples the same illumination. Suspended material can scatter that light and make equally coloured extracts look different in clarity.'],
  'health/botanical-cip': [0,
    'Tanks and narrow product lines present different surfaces to the cleaning liquid. The return display describes conditions after the liquid has passed through the selected circuit.'],

  'protein/pulse-sample': [0,
    'A split seed and a whole seed can have the same colour. A size comparison alongside visual grading helps distinguish physical damage from variation in seed colour.'],
  'protein/protein-air-classifier': [0,
    'Fine milling frees smaller protein-rich particles from larger starch granules. The air classifier separates fractions by their aerodynamic behaviour, leaving some protein and starch in each stream.'],
  'protein/protein-decanter': [1,
    'The bowl and internal scroll turn at slightly different speeds. The bowl separates material by density while the scroll carries deposited solids toward the discharge.'],
  'protein/protein-spray-dryer': [0,
    'Atomisation gives a liquid feed a large surface area for evaporation. The cyclone downstream recovers fine powder that would otherwise leave with the drying air.'],
  'protein/protein-rheology': [0,
    'The sample fills the narrow gap between two cylinders. Resistance to rotation at different speeds reveals whether the drink’s apparent viscosity changes with shear rate.'],
  'protein/protein-stability': [references.scan,
    'A vertical scan retains the height of each reading. A change near the base can reveal sediment that a single measurement at mid-height would miss.'],

  'energy/ingredient-balance': [references.balance,
    'The pan carries the container and ingredient together. The tare removes the empty vessel’s contribution so changing containers doesn’t change the reported mass of an identical portion.'],
  'energy/beverage-density': [0,
    'The two cells respond to density and refractive index. Both can report equivalent Brix, yet dissolved ingredients other than sucrose can shift the two results by different amounts.'],
  'energy/beverage-acidity': [0,
    'The pH probe describes the starting blend. Titration tracks how much base it takes to reach an endpoint, which also reflects the blend’s buffering capacity.'],
  'energy/ingredient-chromatography': [0,
    'The column separates components in time. A detector peak’s position can be compared with a reference, while its area can be related to amount through calibration.'],
  'energy/energy-oxygen': [0,
    'Oxygen near an optical sensor changes the luminescence of a sensitive layer. The enclosed sample path helps prevent the surrounding air from changing the result.'],
  'energy/energy-rheology': [0,
    'The drive measures the resistance felt by a turning disc. For a shear-dependent premix, a viscosity reading only makes sense alongside the speed and measuring geometry.'],
  'energy/energy-transfer': [references.pump,
    'Liquid enters the eye of the impeller and gains speed toward its rim. The collector around the rim redirects that stream toward the receiving vessel.'],
  'energy/energy-cleaning': [0,
    'Follow the two return branches. Separating a recoverable solution from a dilute rinse keeps rinse water from progressively diluting the supply tank.'],
  'energy/energy-seamer': [references.seam,
    'The first roll curls the end around the body flange to form interlocking hooks. The second roll compresses the folded metal against the chuck.'],
  'energy/energy-seam-check': [0,
    'A cut cross-section exposes overlap between the body hook and the end hook. The seam’s outside width alone cannot show how far those hooks interlock.'],

  'carbonated/syrup-refractometer': [0,
    'The prism reads refractive index. A syrup containing acids as well as sugar can give a different apparent Brix from a pure sucrose solution with the same sugar content.'],
  'carbonated/co2-scrubber': [0,
    'The distributor spreads liquid through the rising gas. The wash medium depends on the system, and some recovery plants use liquid carbon dioxide itself to capture impurities.'],
  'carbonated/co2-quality': [0,
    'A high overall percentage of carbon dioxide leaves room for trace impurities. A beverage specification can set individual limits for those impurities as well as a minimum purity.'],
  'carbonated/softdrink-cip': [0,
    'Dissolved syrup can leave with the first rinse. The return branch keeps this product-rich liquid separate from cleaning solution intended for reuse.'],
  'carbonated/csd-seamer': [references.seam,
    'The chuck supports the inside of the can end while the rolls shape its edge. The second roll tightens the hooks created during the first pass.'],
  'carbonated/csd-labeller': [0,
    'The guide spaces bottles to meet the rotating transfer drum. The bottle turns against the label so the trailing edge can overlap the leading edge.'],
  'carbonated/package-gases': [0,
    'A sealed transfer supplies separate gas measurements from one package. Oxygen and carbonation describe different properties even though both gases can be dissolved in the drink.'],
  'carbonated/csd-casepacker': [0,
    'The lanes establish the pack pattern before the carriage moves the group. A change in the number of rows changes the footprint the case has to enclose.'],

  'fermented/kefir-microscope': [references.objective,
    'Each objective on the nosepiece offers a different view of the specimen. The higher-power view usually covers a smaller area, so the same slide can look quite different.'],
  'fermented/grain-balance': [1,
    'A wet grain portion includes liquid held around the grains. Its measured mass can change with the amount of retained liquid even when the solid material is unchanged.'],
  'fermented/starter-activity': [0,
    'Time runs along the response trace. Two samples can share a final pH yet have quite different curves leading to that point.'],
  'fermented/kefir-milk-check': [references.reception,
    'Inhibitory residues matter to a cultured product because they can interfere with acid development. That acceptance check answers a different question from a fat measurement.'],
  'fermented/kefir-lobe-pump': [references.pump,
    'Timing gears keep the two rotors in step. Product travels in pockets around the outside of the lobes as they separate at the inlet and come together near the outlet.'],
  'fermented/kefir-cip': [0,
    'The paired tanks keep different cleaning liquids apart. Return-line conductivity helps identify when one liquid gives way to the next as the circuit empties.'],
  'fermented/kefir-rheometer': [references.rheology,
    'A vane moving back and forth probes both storage and dissipation of energy. The delay between motion and response helps distinguish elastic behaviour from viscous flow.'],
  'fermented/kefir-gas-check': [0,
    'A closed kefir package contains gas in the headspace and dissolved in the liquid. A headspace pressure reading depends on temperature as well as the amount of gas.'],
  'fermented/kefir-retain': [0,
    'A retained pack preserves the link between appearance and storage history. A layer of separated whey can be recorded independently of changes in package shape.'],

  'regional/moisture-lab': [0,
    'A single dish describes only one part of a chufa lot. Comparing positions across the drying floor can reveal differences hidden by the lot average.'],
  'regional/extract-pump': [references.pump,
    'The curved vanes accelerate the extract toward the outer casing. The discharge riser carries flow away from the rim while fresh liquid enters near the shaft axis.'],
}

// Reset generic marker defaults where the source assigned the same three
// positions to unrelated machines. The coordinates are local to the build.
const pins = {
  'cip-skid': [[-.9,1.64,.39],[1,.65,.63],[.85,1.88,.22]],
  'transfer-pump': [[.2,.9,.59],[.48,1.07,.33],[.8,1.51,.16]],
  'air-sparger': [[-1.25,1.46,0],[.32,.6,.35],[.56,2.61,0]],
  'lab-bench': [[-.85,1.24,.55],[-.1,1.63,.05],[1.06,1.22,.6]],
  'starter-activity': [[-.85,1.24,.55],[-.1,1.78,.04],[.34,1.39,.38]],
  'kefir-gas-check': [[-.1,1.68,.12],[-.1,2.05,.05],[1.06,1.22,.6]],
  'kefir-retain': [[-.81,1.51,-.22],[-.12,1.7,.12],[1.06,1.22,.6]]
}

export function study({key,station,sources,model,item}) {
  const [ref,note]=comparisons[key]
  if(!item.exhibitFamily && !station.id.includes('microscop') && station.id!=='cip-cart'){
    const points=pins[station.id]||pins[model]
    station.parts.forEach((p,i)=>{p.position=[...points[i]]})
    if(station.id==='air-sparger')
      station.parts[2].note='The bend above the lid gives gas a way out of the headspace.'
  }
  return {note,source:typeof ref==='number'?sources[ref]:ref}
}

// A datum at the seating face keeps bezels and fittings on their parent
// even where the exhibits are individually scaled by the turntable.
export function detail(d,{model,item,station}) {
  const {T,metal,glass,box,tube,disc,rod,ball,ring,pipe,lathe,partRoot}=d
  const id=station.id, exhibit=item.exhibitFamily
  const steel=metal(0xc8d1d4), satin=metal(0x899fa7), nickel=metal(0xe3e8e4)
  const brass=metal(0xd5a65d), copper=metal(0xbf6743), ink=0x192930
  const ivory=0xeee9db, enamel=0x186369, clear=glass(0xbee5ef)
  const sides=[-1,1], {sin,cos,PI}=Math
  function circle(n,visit) {
    for(let i=0;i<n;i++){
      const a=i*PI*2/n
      visit(sin(a),cos(a),a,i)
    }
  }
  // Knurled encoder, datum and marked skirt. No invented measurement values.
  function encoder(x,y,z,r) {
    disc(x,y,z,r*1.21,.24*r,ink)
    disc(x,y,z+.35*r,r,.55*r,satin)
    circle(16,(s,c,a)=>box(x+s*r,y+c*r,z+.36*r,.095*r,.085*r,.46*r,steel,0,0,-a))
    disc(x,y,z+.66*r,.93*r,.11*r,ink)
    box(x+.18*r,y+.56*r,z+.72*r,.12*r,.54*r,.034*r,ivory,0,0,-.32)
  }
  function sight(x,y,z,r,finish=steel) {
    disc(x,y,z,r,r*.45,finish,36)
    ring(x,y,z+.234*r,r*.68,r*.056,ink,'z')
    disc(x,y,z+.24*r,.64*r,.041*r,0x245056)
    disc(x,y,z+.277*r,.65*r,.046*r,clear)
    circle(6,(s,c)=>disc(x+.84*r*s,y+.84*r*c,z+.254*r,.073*r,.084*r,nickel,6))
  }
  function union(x,y,z,r) {
    tube(x,y,z,r*1.32,r*.83,steel)
    ring(x,y,z,r*1.31,r*.085,ink)
    rod([x+r*1.28,y,z-r*.49],[x+r*1.28,y,z+r*.49],r*.175,nickel,6)
  }
  function stem(x,y,z,r,h) {
    tube(x,y+h*.5,z,r,h,satin)
    union(x,y+h*.23,z,r)
    union(x,y+h*.77,z,r)
  }
  function bezel(x,y,z,w,h,c=steel) {
    for(const s of sides){
      box(x,y+h*s/2,z,w+.016,.016,.018,c)
      box(x+w*s/2,y,z,.016,h,.018,c)
    }
  }
  function gauge(x,y,z,r) {
    disc(x,y,z,r,.49*r,satin)
    disc(x,y,z+r*.253,.94*r,.035*r,ivory)
    ring(x,y,z+r*.285,.94*r,r*.049,nickel,'z')
    for(let i=-12;i<=12;i++) {
      const a=i*.198
      box(x+.744*r*sin(a),y+.744*r*cos(a),z+r*.282,.024*r,(i%3 ? .077:.186)*r,.029*r,ink,0,0,-a)
    }
    rod([x-.1*r,y-.12*r,z+.312*r],[x+.45*r,y+.54*r,z+.312*r],.031*r,0xad382b)
    disc(x,y,z+.32*r,.084*r,.067*r,ink)
  }
  function louvres(x,y,z,w,n,step) {
    for(let i=0;i<n;i++) {
      const cy=y+(i-(n-1)/2)*step
      box(x,cy,z,w,.49*step,.006,ink)
      box(x,cy+.25*step,z+.004,w,.14*step,.36*step,satin,0,-.17)
    }
  }
  // Cable glands against the back of a display, with a strain relief
  // and a loop down to a grommet in the worktop.
  function lead(x,y,z,top,end=x+.2) {
    disc(x,y,z-.014,.054,.048,satin,6)
    disc(x,y,z-.05,.036,.044,ink)
    for(let i=0;i<5;i++) disc(x,y,z-.075-.012*i,.027-i*.002,.013,satin)
    pipe([[x,y,z-.074],[x,y,z-.16],[x+.03,y-.073,z-.193],[end,top+.15,z-.124],[end,top,z-.072]],.014,ink)
    tube(end,top,z-.072,.046,.028,ink)
    ring(end,top+.013,z-.072,.033,.005,satin)
  }
  function bottle(x,y,z,r,h,colour,milk=ivory) {
    const neck=y+h*.79
    lathe(x,y,z,[[0,0],[r*.89,0],[r,.024],[r,h*.62],[r*.91,h*.69],[.52*r,h*.76],[.52*r,h*.84],[.38*r,h*.84],[.38*r,h*.76]],clear)
    tube(x,y+.32*h,z,.92*r,.58*h,milk)
    tube(x,neck+.065*h,z,.62*r,.132*h,colour)
    circle(14,(s,c)=>tube(x+.61*r*s,neck+.066*h,z+.61*r*c,.035*r,.11*h,colour,5))
    // Coded sleeve on the rear of the vial, leaving a window on the front.
    box(x,y+h*.38,z-r,.94*r,.27*h,.018,ivory)
    for(let i=0;i<6;i++) box(x+(.14*i-.35)*r,y+.38*h,z-r-.01,(i%3 ? .061:.031)*r,.185*h,.004,ink)
  }
  function lab() {
    const activity=id==='starter-activity', retain=id==='kefir-retain', gas=id==='kefir-gas-check'
    const tint=id==='milk-quality'?0x237683:0x70559b
    // Give the generic travelling sample the colour of milk.
    for(const o of partRoot.children)if(o.isGroup && o.children.length===2)
      for(const m of o.children)if(m.isMesh && m.position.y<0)m.material.color.setHex(0xfff3d8)
    // Tray and retained vials sit beyond the travel of the original sample.
    box(-.935,1.046,-.32,1.01,.052,.554,steel)
    for(const s of sides)box(-.935,1.09,-.32+s*.266,1.01,.085,.018,satin)
    for(let j=0;j<3;j++) {
      const x=-1.24+j*.305
      ring(x,1.088,-.302,.136,.017,satin)
      bottle(x,1.073,-.302,.125,retain ? .61:.458,j===1?tint:enamel)
      if(retain)tube(x,1.45,-.302,.114,.047,j===2?0xead88a:0xecdfac)
    }
    // Flush display and relative response graphic, with no instrument settings.
    bezel(.33,1.4,.374,.504,.201,satin)
    for(let i=0;i<6;i++)box(.33,1.329+i*.029,.375,.424,.002,.002,0x416168)
    const points=Array.from({length:12},(_,i)=>[.124+.037*i,1.456-.11/(1+Math.exp(1.1*(5-i))),.38])
    if(activity)pipe(points,.005,0x81dec3)
    else for(let i=0;i<8;i++){
      const h=.052+.064*(.5+.5*sin(i*1.73))
      box(.154+.05*i,1.333+h*.5,.379,.029,h,.005,i%2?0x84c5ba:0xb4a579)
    }
    box(1.05,1.03,.55,.457,.02,.22,steel)
    bezel(1.05,1.18,.593,.406,.287,steel)
    lead(.46,1.31,-.35,1.02,.82)
    if(activity || gas) {
      // Support arm reaches over the translating sample seat.
      tube(.18,1.855,-.19,.029,.7,steel)
      box(.04,2.152,-.19,.344,.073,.079,satin)
      box(-.1,2.152,-.087,.082,.073,.25,satin)
      tube(-.1,2.123,0,.068,.135,ink)
      if(gas) {
        bottle(-.1,1.53,0,.119,.47,enamel)
        stem(-.1,1.94,0,.041,.148)
        gauge(-.1,2.081,.105,.122)
        disc(-.1,2.081,.062,.038,.14,steel)
      } else {
        tube(-.1,1.9,0,.036,.375,ivory)
        tube(-.1,1.705,0,.022,.142,clear)
        tube(-.1,1.793,0,.121,.257,clear)
        tube(-.1,1.752,0,.104,.174,ivory)
        ring(-.1,1.917,0,.119,.009,clear)
        pipe([[-.1,2.17,0],[-.105,2.27,-.046],[.246,2.227,-.176],[.476,1.516,-.203]],.013,ink)
      }
    } else if(retain) {
      bottle(-.1,1.53,0,.13,.563,tint)
      tube(-.1,1.889,0,.114,.045,0xded098)
      box(-.1,1.835,-.217,.432,.675,.048,ivory)
      for(let i=0;i<13;i++)box(.078,1.589+i*.039,-.191,i%3 ? .04:.069,.006,.006,ink)
    } else {
      box(.336,1.55,0,.412,.062,.554,satin)
      for(let i=0;i<2;i++)for(let j=0;j<3;j++){
        const x=.242+i*.184,z=(j-1)*.171
        ring(x,1.587,z,.068,.011,ink)
        bottle(x,1.575,z,.061,.233,j===0?enamel:tint)
      }
      // Glass sample collar under the moving test position.
      tube(-.1,1.576,0,.093,.112,clear)
      ring(-.1,1.625,0,.093,.01,satin)
    }
  }
  function microscope() {
    // Iris selector, mechanical stage vernier and concentric X/Y feed knobs.
    ring(0,.681,.3,.182,.014,satin)
    rod([.111,.68,.413],[.289,.68,.524],.015,steel)
    ball(.29,.68,.525,.035,.02,.024,ink)
    box(-.081,.995,.601,.934,.029,.081,steel)
    for(let i=0;i<37;i++)box(-.5+i*.023,1.011,.608,.003,.004,i%5 ? .021:.045,ink)
    box(.587,.818,.4,.215,.144,.149,ink)
    tube(.612,.666,.4,.049,.32,steel)
    for(const [y,r] of [[.61,.102],[.48,.078]]){
      tube(.612,y,.4,r,.121,ink)
      ring(.612,y+.051,.4,r,.006,steel)
      circle(20,(s,c)=>tube(.612+r*s,y,.4+r*c,.005,.09,0x344249,5))
    }
    for(const s of sides)for(let i=-6;i<7;i++){
      const a=i*.19
      box(s*.564,.575+.17*cos(a),-.53+.17*sin(a),.007,i%3 ? .015:.035,.005,ink,0,a)
    }
  }
  function dairySkid() {
    for(const x of [-.9,.05]){
      tube(x,.369,0,.388,.032,satin)
      lathe(x,1.92,0,[[.4,0],[.4,.024],[.34,.073],[.2,.104],[0,.119]],steel,40)
      const u=x-.085
      tube(u,2.031,.132,.144,.057,steel)
      ring(u,2.05,.132,.148,.008,ink)
      tube(u,2.068,.132,.153,.026,nickel)
      pipe([[u-.072,2.08,.132],[u-.057,2.133,.132],[u+.057,2.133,.132],[u+.072,2.08,.132]],.011,satin)
      stem(x+.214,1.976,-.125,.035,.182)
      tube(x+.214,2.156,-.125,.061,.049,satin)
      sight(x,1.247,.39,.141)
      for(const y of [.635,1.813])ring(x,y,0,.399,.006,nickel)
    }
    box(1,.41,.385,.316,.105,.353,satin)
    disc(1,.65,.63,.182,.037,steel)
    disc(1,.65,.659,.124,.041,nickel)
    circle(6,(s,c)=>disc(1+.156*s,.65+.156*c,.659,.013,.024,satin,6))
    pipe([[1,.65,.659],[1,.65,.736],[.894,.65,.761],[.05,.65,.761],[.05,.65,.406]],.047,steel)
    stem(1,.804,.484,.036,.445)
    ring(1,1.4,.544,.155,.009,nickel,'z')
    tube(1,1.203,.49,.059,.055,satin,6)
  }
  function sparger() {
    // Lid with a returned lip and a separate gooseneck vent. Keep the
    // original sectioned wall and animated bubble plume unobstructed.
    lathe(0,2.303,0,[[.953,0],[.953,.033],[.87,.109],[.56,.194],[.32,.232],[0,.242]],steel,48)
    tube(0,2.55,0,.263,.082,satin)
    ring(0,2.586,0,.263,.018,nickel)
    tube(0,2.595,0,.255,.022,steel)
    circle(8,(s,c)=>tube(.21*s,2.614,.21*c,.019,.024,brass,6))
    pipe([[.56,2.472,0],[.56,2.689,0],[.685,2.762,0],[.795,2.694,0],[.795,2.57,0]],.05,steel)
    union(.56,2.552,0,.054)
    union(.795,2.59,0,.053)
    tube(-1.25,1.1,0,.052,1.057,steel)
    tube(-1.25,1.324,0,.138,.402,satin)
    for(const y of [1.123,1.525])union(-1.25,y,0,.113)
    for(const y of [.754,1.043,1.608])union(-1.25,y,0,.055)
    ring(0,.607,0,.539,.014,steel)
    for(const r of [.145,.274,.408])circle(Math.round(66*r),(s,c)=>tube(s*r,.612,c*r,.01,.008,ink,8))
  }
  function centrifugal() {
    // Align the drive with the impeller's Z axis. Keep the source rotor
    // and its phase animation, replacing the two crossing schematic lines.
    const nodes=partRoot.children, drops=[]
    for(const node of nodes) {
      const g=node.geometry
      if(g?.type==='SphereGeometry')drops.push(node)
      if(g?.type==='TubeGeometry' || (g?.type==='CylinderGeometry' && node.position.x<-.6 && node.position.y>.5) ||
         node.name.startsWith('Equipment details')) node.visible=false
    }
    disc(.2,.9,-.392,.291,.638,enamel,36)
    disc(.2,.9,-.717,.307,.081,satin)
    ring(.2,.9,-.669,.29,.015,ink,'z')
    box(.2,.54,-.23,.457,.167,.708,steel)
    circle(20,(s,c,a)=>box(.2+.301*s,.9+.301*c,-.4,.026,.041,.498,enamel,0,0,-a))
    for(let i=-4;i<=4;i++)box(.2,.9+.045*i,-.759,.389-.009*i*i,.019,.008,ink)
    box(-.134,.96,-.35,.159,.232,.241,ink)
    disc(.2,.9,-.075,.41,.084,steel,44)
    for(const z of [-.028,.303])ring(.2,.9,z,.394,.025,steel,'z',44)
    circle(10,(s,c)=>disc(.2+.4*s,.9+.4*c,.139,.015,.385,steel,8))
    // The shaded shroud behind the impeller separates the moving vanes
    // from the casing and the clear inspection face.
    disc(.2,.9,.24,.361,.036,0x193f48,40)
    disc(.2,.9,.39,.377,.025,clear)
    ring(.2,.9,.39,.375,.019,satin,'z',40)
    for(const z of [.422,.597])ring(.2,.9,z,.11,.011,ink,'z')
    disc(.2,.9,.522,.108,.245,clear)
    for(const z of [.405,.622])ring(.2,.9,z,.122,.018,nickel,'z')
    // Tangential outlet and axial suction stay visible through the cutaway.
    const path=[[.2,.9,.63],[.2,.9,.345],[.075,1.022,.31],[.137,1.176,.21],[.465,1.219,.159],[.72,1.219,.159],[.8,1.304,.159],[.8,1.65,.159]]
    pipe(path.slice(4),.078,clear)
    union(.8,1.443,.159,.084)
    union(.8,1.619,.159,.084)
    const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
    const update=d.model.update
    d.model.update=(t,...rest)=>{
      update(t,...rest)
      drops.forEach((drop,i)=>curve.getPointAt((Math.max(0,t)*3+i/drops.length)%1,drop.position))
    }
  }
  function fanGuard(x,y,z,r) {
    for(const f of [.32,.56,.79,1])ring(x,y,z,r*f,.0048,satin,'z',32,5)
    circle(6,(s,c)=>rod([x+s*r*.18,y+c*r*.18,z],[x+s*r,y+c*r,z-Math.sign(z)*.015],.005,steel,6))
  }
  function bearing(x,y,z,r) {
    disc(x,y,z,r,.27*r,satin)
    disc(x,y,z+.17*r,.75*r,.11*r,ink)
    disc(x,y,z+.26*r,.55*r,.31*r,nickel)
    ring(x,y,z+.287*r,.57*r,.043*r,satin,'z')
    disc(x,y,z+.437*r,.31*r,.114*r,steel,6)
  }
  function handle(x,y,z,w) {
    for(const s of sides){
      const X=x+s*w*.5
      disc(X,y,z+.01,.032,.027,satin)
      disc(X,y,z+.043,.018,.07,steel)
    }
    rod([x-w*.5-.022,y,z+.078],[x+w*.5+.022,y,z+.078],.023,steel)
    rod([x-w*.4,y,z+.078],[x+w*.4,y,z+.078],.026,ink)
  }
  // Continuous support rings behind the viewing aperture of a cutaway.
  function ribs(x,y,z,r,gap,axis='y') {
    const geometry=new T.TorusGeometry(r,.009,6,40,2*(PI-gap))
    if(axis==='y')geometry.rotateZ(PI*.5+gap).rotateX(PI*.5)
    else geometry.rotateZ(PI*.5+gap).rotateX(PI*.5).rotateZ(PI*.5)
    d.mesh(geometry,x,y,z,nickel)
  }
  function labs() {
    switch(exhibit) {
      case 'water-lab':
        // Gasket surrounding the active scale, protective window and probe socket.
        bezel(.92,1.549,.448,.578,.616,satin)
        lead(1.116,1.653,-.421,.919,.825)
        louvres(.828,1.655,-.425,.221,6,.036)
        break
      case 'juice-lab': {
        const wine=id==='oxygen-meter'
        lead(wine ? .95:1.1,1.717,wine?-.152:-.39,.945,.82)
        louvres(wine ? .95:.892,1.351,wine?-.154:-.392,.308,5,.039)
        for(const x of [.64,1.206])box(x,1.55,.433,.009,.535,.02,wine?brass:steel)
        break
      }
      case 'density-lab':
        // Radiator slots on the temperature-controlled block and rear panel.
        for(const x of [.021,1.102])louvres(x,1.38,-.426,x>.5 ? .216:.428,7,.047)
        lead(1.113,1.772,-.424,.916,1.309)
        break
      case 'flow-analysis':
        bezel(.765,1.651,.083,1.085,.733,satin)
        lead(1.068,1.513,-.048,1.02,1.193)
        louvres(.433,1.541,-.051,.257,6,.042)
        break
      case 'moisture':
        bezel(.822,1.789,.113,1.097,.664,satin)
        lead(.675,1.522,-.114,1.02,.526)
        louvres(1.161,1.746,-.117,.272,8,.038)
        break
      case 'bench-instruments':
        if(id==='milk-flow-meter') {
          // The milk recorder is mounted on a stanchion, unlike the lab units.
          bezel(.701,1.522,.169,1.144,.714,satin)
          for(const x of [-1.114,1.114])union(x,.259,-.244,.057)
        } else {
          bezel(.827,1.623,.151,1.082,.665,satin)
          lead(.521,1.529,-.021,1.02,.467)
          louvres(1.136,1.788,-.022,.319,5,.038)
        }
        break
      case 'precision-balances':
        bezel(.948,1.453,.12,.629,.381,satin)
        lead(1.146,1.42,.001,.92,1.211)
        // A circular level on the bench, outside the pan's motion.
        tube(-1.214,.933,.658,.09,.029,satin)
        tube(-1.214,.95,.658,.073,.01,0x9cc758)
        ring(-1.214,.956,.658,.036,.003,ink)
        ball(-1.212,.956,.661,.025,.009,.025,clear)
        break
      case 'optics-bench': {
        const small=id==='brew-refractometer'
        const x=small ? .824:.959, y=small ? .555:1.506, z=small ? .134:.312
        bezel(x,y,z+.036,small ? .652:.762,.534,satin)
        lead(x+.211,y,z-.236,small ? .044:.94,x+.247)
        louvres(x-.204,y-.033,z-.239,.173,5,.038)
        break
      }
      case 'harvest-lab': {
        const apple=id==='maturity-kit', x=apple ? .873:.809, y=apple?1.361:1.555
        bezel(x,y,-.166,.551,.434,apple?nickel:brass)
        lead(x+.159,y+.022,-.293,.924,x+.112)
        break
      }
      case 'package-gas':
        // The closed sample path terminates in the measuring head. Add
        // a vented service bay and latch to the base beneath it.
        louvres(.65,.677,.486,.263,4,.031)
        for(const [x,z] of [[-1.344,.496],[1.344,.496],[-1.344,-.496],[1.344,-.496]]){
          tube(x,.239,z,.069,.079,satin,8)
          ring(x,.229,z,.068,.006,ink)
        }
        break
      case 'vineyard-care':
        ring(.628,1.95,.074,.289,.018,steel,'z',44)
        disc(.628,1.95,.138,.28,.007,clear,40)
        ring(.628,1.95,.12,.289,.018,steel,'z',44)
        ring(.628,1.95,.099,.297,.017,satin,'z',44)
        for(let i=-10;i<=10;i++){
          const a=i*.224
          box(.628+.117*sin(a),1.404+.117*cos(a),.151,.005,.014,.006,nickel,0,0,-a)
        }
        break
      case 'oak-yard':
        // Colour-coded comparison stock at the front edge of the inspection bench.
        for(let i=0;i<3;i++){
          const x=.683+i*.104
          box(x,.909,.187,.098,.023,.063,d.wood([0xba905c,0x966837,0x794727][i]))
        }
        break
      case 'herb-garden':
        for(const s of sides){
          bearing(s*.756,1.729,.123,.023)
          box(s*.772,1.758,.021,.043,.017,.203,nickel)
        }
        break
      case 'grain-house':
        for(const s of sides) {
          box(.518*s,.743,.573,.178,.024,.017,brass)
          disc(.518*s,.743,.589,.035,.035,brass)
          disc(.518*s,.743,.608,.024,.008,ink)
        }
        break
      case 'sensory-service':
        if(id==='extract-sensory') {
          // An engraved frame for each independent colour comparison slip.
          for(const x of [-.638,0,.638])bezel(x,.868,.703,.46,.121,brass)
        } else if(id==='cupping-table') {
          for(const x of [-1.05,-.525,0,.525,1.05]){
            const z=.065-.024*(x/.525)**2
            ring(x,1.035,z,.203,.009,brass)
            ring(x,1.022,z,.215,.003,satin)
          }
        } else {
          // Glazed spoon rest with a metal tasting spoon.
          lathe(.03,1.021,.553,[[0,0],[.112,0],[.151,.032],[.166,.043],[.162,.052],[.147,.052],[.105,.017],[0,.017]],ivory)
          ball(.033,1.049,.552,.081,.014,.059,steel,18)
          rod([-.018,1.057,.552],[-.256,1.109,.552],.009,steel)
          ball(-.255,1.108,.552,.055,.012,.025,steel)
        }
        break
    }
  }
  if(!exhibit){
    if(id.includes('microscop'))return microscope()
    if(id==='cip-cart'){
      ring(.65,1.53,.634,.145,.011,nickel,'z')
      disc(.65,1.53,.647,.144,.007,clear)
      union(.923,1.19,.493,.043)
      tube(.923,1.265,.493,.057,.019,steel)
      tube(.923,1.275,.493,.035,.004,ink)
      for(const x of [-.521,.521]){
        for(let i=0;i<2;i++)ring(x,1.086+.21*i,-.154,.436,.006,nickel)
        disc(x,.66,.47,.055,.015,ink)
        ring(x,.66,.473,.059,.006,nickel,'z')
      }
      return
    }
    if(model==='lab-bench')return lab()
    if(model==='pump')return centrifugal()
    if(model==='air-sparger')return sparger()
    if(model==='cip-skid')return dairySkid()
  }
  switch(exhibit) {
    case 'spring-intake':
      if(id==='production-well') {
        ring(.337,2.066,.383,.097,.008,nickel,'z')
        disc(.337,2.066,.395,.095,.008,clear)
        bezel(.897,1.756,.549,.204,.079,steel)
      } else if(id==='sampling-pump') {
        louvres(-.356,.399,-.3,.284,7,.043)
        ring(-.356,.582,.228,.137,.009,satin,'z')
        disc(-.356,.582,.242,.135,.006,clear)
      } else {
        bezel(.395,.668,.221,.292,.166,satin)
        for(const y of [.161,.426])ring(-.282,y,.088,.15,.004,steel)
      }
      break
    case 'water-field':
      bezel(.63,2.04,.442,.74,.39,satin)
      disc(.63,1.77,.419,.029,.008,ink)
      encoder(.63,1.77,.426,.034)
      break
    case 'water-contact':
      if(id==='packed-aerator') {
        fanGuard(-.819,.498,.211,.157)
        ring(0,2.425,0,.474,.009,nickel)
      } else {
        disc(-.925,.85,.396,.123,.006,clear)
        ring(-.925,.85,.384,.129,.007,nickel,'z')
      }
      break
    case 'bottling-utilities':
      ring(.572,1.238,.669,.145,.006,nickel,'z')
      for(const y of [.934,1.39])union(1.214,y,.515,.045)
      for(const x of [-1.068,-.204]){
        const r=(x<-.8 || id==='water-cip') ? .359:.329
        ring(x,.779,-.127,r,.006,nickel)
        sight(x-.08,1.118,r-.151,.088)
      }
      break
    case 'dairy-harvest':
      for(const x of [-.44,.09])for(const [y,z] of [[1.076,.281],[1.242,-.129]]) {
        ring(x,y+.071,z,.086,.004,nickel)
        ring(x,y+.377,z,.086,.004,nickel)
        ring(x,y+.474,z,.098,.004,ink)
      }
      for(const y of [.501,.955])ring(.858,y,.103,.196,.005,nickel)
      break
    case 'malt-floor':
      if(model==='grain-steep') {
        fanGuard(.803,.737,.32,.193)
        for(const h of [1.196,1.983])ribs(0,h,0,.614,1.25)
      } else {
        fanGuard(-1.194,.604,.504,.18)
        if(model==='kiln')ring(-.748,1.399,.663,.098,.008,brass,'z')
      }
      break
    case 'copper-house':
      if(model==='still-column') {
        // Retaining ties on each side of the stack and nuts at each tray.
        for(const s of sides) {
          const x=-.074+s*.327
          tube(x,1.498,0,.011,1.837,copper)
          for(let i=0;i<6;i++){
            const y=.603+i*.306
            tube(x,y,0,.025,.047,brass,6)
            ring(x,y+.02,0,.024,.003,steel)
          }
        }
        ring(-.824,.786,.382,.126,.006,brass,'z')
      } else if(model==='gin-basket') {
        for(const y of [.911,1.667])ribs(0,y,0,.428,1.16)
        for(const y of [.762,1.308])ring(.742,y,0,.15,.006,copper)
      } else if(model==='spirit-safe') {
        // Pair of glazed access panels with a lock escutcheon.
        box(.568,1.388,.379,.066,.165,.029,brass)
        disc(.568,1.408,.399,.022,.012,ink)
        box(.568,1.373,.399,.016,.056,.012,ink)
        for(const y of [.941,1.89])box(0,y,.4,1.711,.012,.036,brass)
      } else {
        // Sleeve round the fixed botanical reference jar.
        for(const y of [1.12,1.263])ring(.635,y,0,.142,.006,brass)
        for(let i=0;i<5;i++)box(.635,1.146+.022*i,.142,i%2 ? .021:.037,.005,.004,ink)
      }
      break
    case 'coffee-mill':
      for(const x of [-.741,.609]){
        ring(x,1.306,0,.403,.009,steel,'x')
        for(const y of [1.306-.315,1.306+.315])
          ring(x,y,.263,.031,.005,nickel,'z')
      }
      // End bearing, lock collar and key on the exposed shaft.
      ring(.663,1.306,0,.091,.009,steel,'x')
      rod([.648,1.306,0],[.708,1.306,0],.047,nickel,18)
      box(.686,1.354,0,.038,.011,.017,ink)
      break
    case 'wine-hall':
      if(model==='pneumatic-press') {
        ring(-1.012,1.926,.072,.149,.011,nickel,'z')
        disc(-1.012,1.926,.093,.15,.008,clear)
        for(const x of [-.531,.531])handle(x,.36,.721,.274)
      } else {
        const r=model==='flotation' ? .546:.71
        for(const y of [.462,model==='flotation'?1.914:1.379])ribs(0,y,0,r+.002,1.028)
        for(const s of sides){
          const x=s*r*sin(1.028), z=r*cos(1.028)
          const top=model==='flotation'?2.037:1.455
          rod([x,.387,z],[x,top,z],.009,nickel)
        }
      }
      break
    case 'juice-press':
      // Longitudinal section through the thick vessel wall.
      for(let i=0;i<14;i++)ribs(-.889+i*.068,1.121,0,.468,1.086,'x')
      for(const s of sides)rod([-.931,1.121+s*.386,.204],[.045,1.121+s*.386,.204],.006,nickel)
      break
    case 'transfer-pumps': {
      const y=id==='vacuum-service'?1.031:id==='kefir-lobe-pump' ? .792:.835
      fanGuard(0,y,-.591,.153)
      for(const s of sides)for(const z of [-.473,-.105]) {
        tube(.121*s,.278,z,.029,.018,satin,6)
        tube(.121*s,.294,z,.014,.022,nickel)
      }
      break
    }
    case 'pulse-finishing':
      if(model==='decanter') {
        for(const s of sides) for(const h of [.114,.143])ring(s*.941,1.37,0,h,.007,steel,'x')
      } else {
        const h=model==='spray-dryer'?2.248:2.487
        union(.938,h+.153,0,.095)
        for(const s of sides) {
          const x=.938+s*.235
          rod([x,.372,-.32],[.938-s*.235,h-.232,-.32],.014,satin)
        }
        ribs(.938,h-.235,0,.308,1.32)
      }
      break
    case 'co2-works':
      if(id==='co2-quality') {
        bezel(0,1.377,.296,.551,.336,satin)
        louvres(0,1.404,-.323,.396,5,.042)
      } else {
        for(const y of [.819,1.936,2.283])union(.911,y,.269,.062)
      }
      break
    case 'pack-line':
      for(const s of sides) {
        bearing(1.61*s,.889,.397,.061)
        box(s*1.49,.875,.399,.102,.02,.024,steel)
      }
      break
    case 'dry-pack':
      for(const s of sides){
        bearing(1.467*s,.531,.55,.041)
        rod([s*1.279,.529,.526],[s*1.406,.529,.526],.012,steel)
        box(s*1.271,.529,.521,.023,.069,.049,satin)
      }
      break
    case 'bottle-finishing': {
      const z=id==='csd-labeller' ? .323:.349
      for(const s of sides){
        box(1.62*s,.936,z,.119,.113,.048,satin)
        bearing(1.626*s,.952,z+.025,.041)
      }
      break
    }
    default: labs()
  }
}
