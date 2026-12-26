import {orchardSkin,rindUV} from './orchard.js'

// The comparisons describe design principles. Field exhibits can combine several passes or show a component in section.
const ctc = {label:"UK Tea and Infusions Association · Tea processing", url:"https://www.tea.co.uk/tea-processing-and-blending"}
const spur = {label:"Penn State Extension · Dormant cane and spur pruning", url:"https://extension.psu.edu/dormant-cane-and-spur-pruning-in-bunch-grape-vineyards"}
const pellenc = {label:"Pellenc · Vine-growing equipment catalogue", url:"https://www.pellenc.com/docs/Pellenc-Catalogue-vine-growing-wine-producing-fruit-growing-olive-growing-2016-2017-ENG.pdf"}
const tying = {label:"Pellenc · Fixion F3X tying machine", url:"https://pellencus.com/products/hand-tools/fixion-f3x-tying-machine/"}
const pruning = {label:"Pellenc · Disco pre-pruner", url:"https://pellencus.com/products/vineyard/disco-pre-pruner/"}
const hopping = {label:"Kirkpatrick and Shellhammer · Enzymes in Cascade hops (abstract)", url:"https://openalex.org/works/W2885644910"}
const maff = {label:"MAFF · Japanese tea cultivation and processing", url:"https://www.maff.go.jp/e/data/publish/attach/pdf/index-151.pdf"}
const chufa = {label:"D.O. Chufa de Valencia · Cultivation and harvest", url:"https://chufadevalencia.org/la-chufa/"}
const valencia = {label:"Generalitat Valenciana · Chufa cultivation", url:"https://redivia.gva.es/bitstream/handle/20.500.11939/8525/1997_Pascual_El%20Cultivo.pdf?sequence=1"}
const sensor = {label:"Campbell Scientific · EasyAG capacitance water-content probe", url:"https://www.campbellsci.com/products/easyag"}
const drip = {label:"Penn State Extension · Drip irrigation", url:"https://extension.psu.edu/drip-irrigation-for-vegetable-production"}
const forage = {label:"KUHN · Swath formation", url:"https://www.kuhn.com/en/hay-forage/rakes-mergers"}
const receiving = {label:"Voran · Fruit handling equipment", url:"https://www.voran.at/en/areas/machinery"}
const coffee = {label:"CoffeeResearch.org · Coffee processing", url:"https://www.coffeeresearch.org/agriculture/processing.htm"}
const picking = {label:"CoffeeResearch.org · Selective harvest", url:"https://www.coffeeresearch.org/agriculture/harvesting.htm"}
const seam = {label:"FDA · Double seam formation", url:"https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/inspection-guides/guide-inspections-low-acid-canned-food-manufacturers-part-3"}
const pulper = {label:"Pinhalense · EcoPulp", url:"https://www.pinhalense.com.br/en/machines/coffee/coffee-pulpers/ecopulp"}
const nursery = {label:"World Coffee Research · Coffee nursery management", url:"https://worldcoffeeresearch.org/resources/good-practice-guide-coffee-nursery-management"}
const filler = {label:"Sidel · Matrix Filler SF300 FM", url:"https://www.sidel.com/en/machines-repository/sidel-matrix-filler-sf300-fm/"}
const press = {label:"Voran · Packing presses", url:"https://www.voran.at/en/areas/machinery/packing-presses"}
const destoner = {label:"Voran · De-stoning", url:"https://www.voran.at/en/areas/machinery/de-stoning"}
const oolong = {label:"World Green Tea Association · Chinese teas", url:"https://www.o-cha.net/english/encyclopedia/Chinesetea.html"}
const granita = {label:"Elmeco · First Class", url:"https://elmeco.com/attrezzature/first-class/"}
const shield = {label:"Campbell Scientific · Solar radiation shield", url:"https://www.campbellsci.com/products/41003-shield"}
const profile = {label:"Campbell Scientific · SoilVue 10 moisture profile", url:"https://www.campbellsci.com/products/soilvue10"}
const hops = {label:"Penn State Extension · Hop production", url:"https://extension.psu.edu/hop-production"}
const soil = {label:"Penn State Extension · Soil sampling", url:"https://extension.psu.edu/soil-sampling"}
const shears = {label:"Penn State Extension · Pruning trees", url:"https://extension.psu.edu/pruning-landscape-trees"}
const orchard = {label:"Penn State Extension · Apple production", url:"https://extension.psu.edu/apple-production"}
const herbs = {label:"Penn State Extension · Growing herbs", url:"https://extension.psu.edu/growing-herbs-in-the-garden"}
const drill = {label:"KUHN · Mechanical seed drill", url:"https://www.kuhn.com/en/crop/seed-drills/trailed-seed-drills/trailed-no-till-mechanical-seed-drills/sde"}
const combine = {label:"CLAAS · Straw-walker combines", url:"https://www.claas.com/en-gb/agricultural-machinery/combine-harvesters/lexion-6000"}
const infuser = {label:"Hario · Cold brew bottle and filter", url:"https://www.hario-usa.com/products/cold-brew-tea-wine-bottle-1"}

const sample = {label:"Keofitt · Sampling valves", url:"https://keofitt.dk/products/valves"}
const rotor = {label:"CLAAS · Rotary grain separation", url:"https://www.claas.com/en-gb/agricultural-machinery/combine-harvesters/trion-700"}
const header = {label:"CLAAS · Combine cutterbars", url:"https://www.claas.com/en-gb/agricultural-machinery/combine-harvesters/combine-harvester-cutterbars"}
const graft = {label:"Penn State Extension · Wine grape production", url:"https://extension.psu.edu/wine-grape-production"}
const scent = {label:"UK Tea and Infusions Association · Scented teas", url:"https://www.tea.co.uk/types-of-tea"}
const comparisons = {
  "water/water-blower": ["The carrier grips the preform beneath its finished neck. The stretch rod lengthens the body while air expands it against the mould, so the thread can already fit a cap before the bottle takes shape."],
  "water/water-fruit-diffuser": ["The basket keeps slices and stems clear of the tap while water passes through the openings. This is a dispenser for fresh infused water.", infuser],
  "water/water-still-bottle": ["The spindle downstream applies the cap. The water dose is a separate job, and a flowmeter can measure it even when the bottle wall hides the fill line.", filler],
  "water/water-sparkling-bottle": ["The bell seals around the bottle mouth so the filler can balance pressure before the drink enters. A sharp drop in pressure encourages dissolved carbon dioxide to form bubbles.", filler],
  "water/water-can-seamer": ["The two roll grooves have different profiles. The first forms interlocking hooks from the can flange and end curl, and the second compresses that overlap around the sealing compound.", seam],
  "juice/orchard-pruners": ["The narrow cutting edge sweeps past the curved counterblade. That hook steadies a round shoot as the jaws close.", shears],
  "juice/orchard-trellis": ["Each horizontal wire supports a tier of branches in this espalier. A tree trained to a central leader can have branches pointing in several directions instead."],
  "juice/orchard-irrigation": ["Follow the small tubing beyond the orchard manifold. The filter protects the narrow passages that meter water at each tree.", drip],
  "juice/harvest-platform": ["The raised work deck follows a narrow fruiting wall. A broad, deep tree crown would leave much of the crop beyond reach from the aisle.", orchard],
  "juice/picking-bag": ["Opening the bag at its base lets the picker shorten the fruit’s fall into the bin. A hard landing can bruise an apple without breaking the skin.", orchard],
  "juice/bin-tipper": ["Watch where the fruit crosses the lip of the bin. As the cradle rotates, gravity feeds the inspection belt and the drop changes with the angle.", receiving],
  "juice/citrus-reamer": ["The reamer works against the exposed flesh of a half fruit. A whole-fruit cup extractor has opposing cups that compress the orange around a separate juice outlet."],
  "juice/belt-press": ["Follow the belt around each turn. Tension in the curved belt presses the mash against a roller while juice drains through the weave."],
  "juice/rack-press": ["A rack separates each pair of cloth packs. Juice from the middle of the stack only has to cross a thin layer of mash to reach a drainage surface.", press],
  "juice/stone-remover": ["The paddles move soft flesh against a perforated screen. The openings set the size of material that can pass through, leaving the larger stones to travel to a separate outlet.", destoner],
  "juice/evaporator": ["Juice spreads down the tube walls as a thin film. Water leaves as vapour, so the liquid collected below has a higher concentration of soluble solids."],
  "milk/pasture-core": ["The foot bar drives the tube to a repeatable depth. Several cores from a uniform pasture area can contribute to one composite sample.", soil],
  "milk/pasture-weather": ["The white plates shade a thermometer while letting air move through the stack. Direct sunlight on an exposed sensor could make a warm pasture appear even hotter.", shield],
  "milk/forage-irrigation": ["Multiple laterals divide the supply across the forage plot. Their small outlets wet separate strips of soil, which can merge as water spreads sideways.", drip],
  "milk/pasture-seeder": ["Follow the seed tube behind the opener. Its narrow slot limits disturbance of the existing sward, then the trailing wheel presses soil around the seed.", drill],
  "milk/forage-harvest": ["The mower cuts standing forage and the auger gathers it into a swath. A pickup can then lift the cut crop into a wagon, sometimes on a later pass after wilting.", forage],
  "wine/graft-nursery": ["Look for the joint between two pieces of vine. The shoot above it carries the scion variety, while the roots come from the rootstock.", graft],
  "wine/trellis-structure": ["The permanent arm runs along the lower fruiting wire. Catch wires above it hold the new shoots upright and keep the canopy narrow."],
  "wine/cane-ties": ["The tool loops a short piece of tie wire around the cane and its support. The loop holds the cane in position while the long trellis wire carries the load.", tying],
  "wine/soil-auger": ["An auger disturbs the soil as it turns. The section shows where the sample comes from, but the recovered material may lose the layering visible in the soil face.", soil],
  "wine/moisture-probes": ["Two sensing depths distinguish a surface response from a change farther down the vine root zone. The delay between traces helps show how far a wetting front has travelled.", profile],
  "wine/drip-irrigation": ["A pressure gauge at the supply describes the start of the line. Friction along the tube and changes in vineyard elevation can alter the pressure at the last emitter.", drip],
  "wine/vineyard-weather": ["The slots between shield plates admit vineyard air to the sensor. The white outer faces reflect sunlight that would otherwise heat the instrument."],
  "wine/hand-pruners": ["The hooked jaw holds a cane against the moving edge. The number of buds left on the retained wood distinguishes a short spur from a longer fruiting cane.", spur],
  "wine/powered-pruners": ["A motor drives the moving blade past its counterblade. On powered secateurs the opening range can be adjustable, reducing unnecessary travel between small cuts.", pellenc],
  "wine/pre-pruner": ["The stacked discs cut long canes into shorter pieces above the cordon. The head must clear trellis posts as it travels along a row.", pruning],
  "wine/canopy-trimmer": ["The cutter bar defines the outside edge of the canopy. Shoots growing entirely inside that outline can remain crowded after a trimming pass.", pellenc],
  "wine/leaf-removal": ["Compare the working height with the hanging bunches. A leaf remover acts along the fruit zone to alter light and airflow around clusters."],
  "wine/vineyard-mower": ["The deck works across the alley between vine rows. A separate under-vine attachment would have to move around individual trunks.", pellenc],
  "wine/canopy-sprayer": ["Liquid reaches the nozzles through the delivery line. A separate air stream carries droplets toward and into the canopy.", pellenc],
  "wine/harvest-snips": ["The snips meet the bunch stalk above the berries. This lets a picker place a whole cluster in the shallow bin with little pressure on the fruit."],
  "wine/mechanical-harvest": ["The machine straddles a row so the shaking elements can work from both sides. Catching plates close around the trunks below the fruit to direct falling berries onto conveyors.", pellenc],
  "beer/hop-trellis": ["A hop bine climbs by winding its stem around a string. The overhead cable supports these vertical strings while side shoots bear the cones.", hops],
  "beer/hop-training": ["Several shoots can emerge from one hop crown. Training selects which bines will climb the strings while pruning removes unwanted growth.", hops],
  "beer/hop-irrigation": ["The lateral follows the hop crowns along the row. Water released there must spread into the root zone, so a wet patch on the surface reveals only part of the picture.", hops],
  "beer/hop-sampling": ["Papery bracts overlap around a central stalk. Weighing a representative sample before and after drying lets a grower estimate what fraction of the fresh cone mass was water.", hops],
  "beer/barley-combine": ["The drum and concave release grain from the heads. Stepped walkers carry straw rearward while loose kernels fall through to the cleaning system.", combine],
  "beer/field-moisture": ["Two depths show how water moves through a hop row. A tensiometer reports how tightly soil holds water, while a water-content probe estimates how much is present.", hops],
  "beer/dry-hop-doser": ["The upper chamber separates the hop addition from the main vessel until transfer. Hops can introduce enzymes that make more sugars available to yeast, a phenomenon called hop creep.", hopping],
  "spirits/distilling-barley-harvest": ["The rotating separator works on cut barley behind the threshing drum. It separates remaining kernels from the straw before the elevator carries clean grain to the tank.", rotor],
  "spirits/ingredient-soil": ["Compare both traces after a shower. A rapid increase near the surface can coincide with little change around the deeper barley roots.", profile],
  "spirits/botanical-picking": ["The basket holds individual sprigs alongside the collection tag. Keeping each species identifiable matters when a spirit draws its aroma from many separately gathered botanicals."],
  "spirits/botanical-nursery": ["Each pot keeps one specimen and its roots together. The watering rose divides the stream into small droplets that disturb the surface less than a single jet.", herbs],
  "spirits/hybrid-still-routing": ["Trace the common header to the selector. A hybrid installation can offer different paths through the equipment, and the sight glass only shows what reaches that particular branch."],
  "coffee/seedling-bench": ["The nursery separates a shared germination bed from individual pots. Moving seedlings into separate containers gives each one room to develop its own root ball under shade.", nursery],
  "coffee/pruning-shears": ["Short handles and a narrow bypass head fit between adjacent coffee shoots. The counterblade cradles a stem as the other blade passes it.", shears],
  "coffee/pruning-saw": ["The row of teeth removes material along a narrow cut through woody growth. A pruning saw can work across a stem too thick to fit between the jaws of secateurs.", shears],
  "coffee/drip-irrigation": ["The line follows the coffee shrubs rather than spraying the whole aisle. The wetted area below each outlet depends on how readily water spreads through the soil.", drip],
  "coffee/soil-sampling": ["The tube collects soil from a defined depth. Leaf analysis answers a different question by measuring nutrients already present in the coffee plant.", soil],
  "coffee/selective-picking": ["Notice the different colours on one branch. Selective picking leaves less mature cherries attached, so the same tree may be visited several times.", picking],
  "coffee/cherry-pulper": ["A cherry passes through the gap between the rotating surface and the opposing plate. The skin and much of the pulp separate while the parchment still surrounds the seed.", pulper],
  "coffee/demucilager": ["After pulping, sticky mucilage can remain on the parchment. The rotor rubs the wet material and the drain carries away loosened mucilage while the larger seeds continue to discharge.", coffee],
  "coffee/raised-beds": ["An open bed admits air underneath as well as above the coffee. Turning the thin layer changes which surfaces are exposed to that airflow."],
  "coffee/immersion-dripper": ["The switch controls a valve below the paper cone. Closing it lets water and grounds steep together, and opening it allows gravity to draw the brew through the filter."],
  "tea/cutting-nursery": ["A cutting carries a piece of the parent bush into each cell. Rooted cuttings preserve that parent’s variety, while plants grown from seed can differ from one another."],
  "tea/pruning-knife": ["The blade works on the woody framework beneath the flush. A pruning cut changes where the bush will form its next plucking surface."],
  "tea/selective-shear": ["The long edges sweep across the top of the bush. Shear height influences which shoots enter the harvest, while a hand picker can choose individual tips."],
  "tea/tea-harvester": ["The cutter follows the top of the hedge. The air duct has a separate task, carrying the detached shoots away from the cutting edge and into the bag."],
  "tea/shade-canopy": ["The roller spreads cloth over growing shoots before picking. Shading changes the composition of the leaf used for teas such as gyokuro and tencha.", maff],
  "tea/leaf-basket": ["Freshly picked leaves still respire and release heat. The open weave gives warm air a way out during the short trip to processing."],
  "tea/steam-fixation": ["The mesh supports the leaf while allowing steam to pass through it. This heat treatment limits enzymatic browning before the leaves are rolled."],
  "tea/pan-fixation": ["The pan transfers heat through contact with its hot surface. Turning the leaves repeatedly changes which surfaces touch the metal."],
  "tea/primary-kneader": ["Pressing arms work the steamed leaf while a moving stream of warm air removes moisture. The leaf is still pliable enough for further shaping."],
  "tea/needle-press": ["Pressure against the trough gives partly dried leaves their long, narrow sencha shape. The earlier rolling stage removes much of the moisture before this finer shaping begins."],
  "tea/oolong-tumbler": ["Turning the drum brings leaves into repeated contact and bruises their edges. Oxidation develops in the worked tissue during the rests between turns.", oolong],
  "tea/ctc-machine": ["The paired rollers draw leaf through a narrow gap. Their teeth and different surface speeds tear the leaf into small particles that curl into granules.", ctc],
  "tea/matcha-mill": ["Refined tencha enters the upper stone through the feed eye. The facing stone surfaces grind it as the turning runner carries powder toward the outer rim.", maff],
  "tea/scenting-trays": ["Fresh jasmine blossoms release volatile compounds that dry tea can absorb. The flowers can be separated again after scenting while the aroma remains in the leaf.", scent],
  "tea/blend-drum": ["As the double cone rotates, the changing cross-section splits and recombines the moving tea. The separate feed cups represent lots weighed before blending."],
  "kombucha/sampling-valve": ["The small branch draws a sample from the larger process line. An identification tag links the collected portion to its batch and sampling time.", sample],
  "health/herb-nursery": ["Each cell keeps a cutting and its rooting medium together during transfer. The label preserves the variety name even before the young plants develop distinctive leaves."],
  "health/herb-soil": ["The probe responds to soil close to its sensing surface. An air gap next to that surface can distort the reading even when the surrounding herb bed is damp.", profile],
  "health/herb-weather": ["Leaves and bare soil heat differently in sunlight. The slotted white housing lets the station measure shaded air while limiting direct heating of the sensor.", shield],
  "health/herb-drip": ["The filter intercepts particles upstream of the herb bed. An obstructed outlet can leave one plant dry while the neighbouring emitters continue to drip.", drip],
  "health/herb-shears": ["The hinge lets the blades nip a shoot without pulling up its roots. The basket marker keeps similar-looking herbs identifiable after cutting."],
  "protein/pulse-soil": ["The guide fixes the sampling depth. Combining cores from within one management area reduces the influence of an unusually rich or poor spot in the pulse field.", soil],
  "protein/pulse-drill": ["The metering mechanism governs how much seed reaches the opener. A gauge wheel controls placement depth, and the wheels behind the tube close the slot.", drill],
  "protein/pulse-weather": ["The stack of white plates lets air reach the temperature probe in the pulse field. A different instrument on the crossarm uses rotating cups to sense wind speed.", shield],
  "protein/pulse-combine": ["The low cutter bar reaches pods carried close to the ground. The reel gathers the vines before the threshing cylinder separates the peas from their pods.", header],
  "carbonated/csd-blower": ["The split dies shape the sidewall around a preformed neck. A carbonated drink puts the bottle wall under internal pressure, so the distribution of PET matters as much as the outside silhouette."],
  "regional/tuber-planter": ["The pockets on this wheel carry individual tubers toward the planting shoe. Valencian chufa growers also use precision planters with metering plates.", valencia],
  "regional/ridge-former": ["Angled shares draw soil into a raised row and leave a furrow alongside it. A planter can also form the ridge and deposit the tubers in one pass.", valencia],
  "regional/furrow-gate": ["Raising the gate admits water into the furrows. Water then infiltrates sideways toward the roots beneath the ridges as well as downward.", valencia],
  "regional/soil-moisture": ["The bands sense capacitance in the soil around the probe at different depths. Each reading depends on the local water content, so distance from the irrigated furrow matters.", sensor],
  "regional/drip-bed": ["The outlet sits within a thin strip of drip tape along the raised bed. The soil carries water outward from each release point toward the tubers.", drip],
  "regional/tuber-harvester": ["A lifting share brings up tubers mixed with earth. The rotating screen lets loose soil fall between the bars while chufas and larger debris travel toward the hopper.", chufa],
  "regional/cambra-rake": ["A cambra is the ventilated room where chufas dry. Raking redistributes the tubers so the same layer does not stay buried beneath the surface."],
  "regional/granita-freezer": ["The spiral keeps the partly frozen drink moving past the cold surface. As the proportion of ice increases, the mixture resists movement and becomes harder to dispense.", granita],
}

export function study({key,sources}) {
  const [note,source = sources[0]] = comparisons[key]
  return {note,source}
}

// Fit details in model space. Animated tools need their own local frame,
// while a few vineyard models use synthetic frames solely for the pins.
const ink=0x202f33, rubber=0x16242a, cream=0xece6cd
const sides=[-1,1]

// The pruning demo batches all eight oranges into one mesh. Keep its
// existing pivots and remap each sphere's UVs to the orchard rind tile.
function orangeTree({T,root}){
  const batch=root.getObjectsByProperty('isMesh',true).find(o=>o.material.color?.getHex()===0xdc9237)
  if(!batch?.geometry.attributes.uv)return
  const skin=orchardSkin(T)
  rindUV(batch.geometry)
  batch.material.dispose()
  skin.vertexColors=false
  skin.color.setHex(0xff8011)
  batch.material=skin
}

function tools(d,id) {
  const {T,root,mount,mesh,metal,box,disc,ring,wood}=d
  const tool=root.getObjectByName('Equipment details · vine-pruner')?.parent ||
    root.children.find(o=>o.isGroup && Math.abs(o.position.x-.45)<.01)
  if(!tool)return
  const bright=metal(0xd6deda), steel=metal(0x86999f)
  function profile(pts,z,depth,c,r=.004) {
    const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
    mesh(new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSegments:2,bevelThickness:r,bevelSize:r}),
      0,0,z-depth/2,c)
  }
  mount(tool)
  const saw=id==='pruning-saw'
  if(saw || id==='pruning-knife') {
    for(const m of tool.children)if(m.geometry?.type==='BoxGeometry')m.visible=false
    profile([[-.045,.045],[.045,.045],[.043,-.105],[.033,-.176],[.045,-.317],[.056,-.346],[.033,-.368],[-.054,-.358],[-.039,-.166]],0,.071,wood(0x974f2d),.009)
    for(const y of [-.32,-.064])disc(0,y,0,.013,.095,bright,12)
    const path=[[-.03,.035],[-.041,.14],[.004,.211],[.092,.246],[.224,.249],[.33,.226],[.405,.19]]
    if(saw) {
      for(let i=18;i>=0;i--){
        const x=.045+i*.019, y=.13+.044*Math.sin(i*.136)
        path.push([x+.012,y+.014],[x+.001,y-.01],[x-.004,y+.012])
      }
    } else path.push([.388,.107],[.355,.079],[.353,.131],[.253,.159],[.145,.16],[.086,.133],[.045,.04])
    profile(path,0,.016,bright,.001)
    box(0,.032,0,.1,.05,.092,steel)
    return
  }

  // Rebuild the paired blades on the original pivots. The moving edge
  // passes alongside the hook, with a separate depth for each cheek.
  const jaw=tool.children.find(o=>o.isGroup)
  if(!jaw)return
  const long=id==='selective-shear'
  // The jaw opens clockwise, so its grip must sit to the left
  // of the pivot and its cutting edge to the right.
  const oldGrip=root.getObjectByName('Equipment details · vine-pruner')
  if(oldGrip)oldGrip.visible=false
  for(const [frame,side] of [[tool,1],[jaw,-1]]){
    mount(frame)
    for(const m of frame.children)if(m.geometry?.type==='BoxGeometry')m.visible=false
    const handle=[[-.022,.01],[.04,-.004],[.072,-.093],[.096,-.229],[.105,-.366],[.098,-.416],[.048,-.418],[.041,-.311],[.031,-.219],[.019,-.115]]
    profile(handle.map(([x,y])=>[side*x,y]),0,.078,side>0?0xb33c21:0x12655d,.009)
    for(let i=0;i<9;i++){
      const y=-.194-i*.022
      box((.06+.002*i)*side,y,0,.081,.008,.104,rubber,0,0,.12*side)
    }
    const hook=[[-.037,-.037],[-.059,.042],[-.095,.17],[-.09,.248],[-.053,.31],[.014,.332],[-.034,.264],[-.042,.216],[-.026,.147],[.04,.032],[.03,-.026]]
    const edge=[[-.04,.01],[-.052,.129],[-.047,.238],[-.034,.294],[-.006,.335],[.021,.246],[.037,.153],[.041,.031],[.026,-.038]]
    const shear=[[-.031,-.025],[.04,-.013],[.048,.184],[.034,.345],[.006,.412],[-.011,.19]]
    const pts=long?shear.map(([x,y])=>[-side*x,y]):side>0?hook:edge
    profile(pts,side*.014,.023,side>0?steel:bright,.002)
    disc(0,0,side*.034,.059,.021,steel)
  }
  mount(tool)
  ring(0,0,.077,.047,.005,bright,'z')
  disc(0,0,.082,.036,.021,steel,6)
  box(0,0,.093,.044,.008,.003,rubber,0,0,.45)
  disc(0,0,-.056,.034,.021,bright,6)
  // Dressed timbers replace a solid collection block in the old display.
  for(const m of root.children)if(m.geometry?.type==='BoxGeometry' && Math.abs(m.position.x+.7)<.001)m.visible=false
  mount(root)
  box(-.7,.035,.8,.8,.05,.55,wood(0x79452a))
  for(const s of sides){
    for(const t of sides)box(-.7+s*.35,.202,.8+t*.222,.055,.34,.05,wood(0x925433))
    for(let i=0;i<3;i++){
      const y=.097+i*.105
      box(-.7,y,.8+s*.26,.8,.084,.03,wood(i===1?0xa46636:0xb77944))
      box(-.7+s*.386,y,.8,.028,.084,.489,wood(0xa46134))
      for(const t of sides)disc(-.7+t*.349,y,.8+s*.276,.008,.007,steel,8)
    }
  }
}

function instruments(d,family) {
  const {box,disc,tube,metal,ring,rod,glass}=d
  const steel=metal(0xa8babc)
  if(family==='soil-survey'){
    // A datum at grade makes it possible to compare sensor placement
    // or the sampled horizon to the exposed soil face.
    const x=-.84
    box(x,.507,.497,.055,.804,.016,cream)
    for(let i=0;i<39;i++)
      box(x+(i%5?.01:0),.9-.02*i,.506,i%5?.024:.047,i%5?.003:.006,.003,ink)
    for(const y of [.13,.887])disc(x-.016,y,.51,.008,.007,steel,8)
    if(d.root.getObjectByName('Logger response')){
      for(const s of sides){
        box(.619+s*.201,1.461,.451,.014,.154,.058,steel)
        box(.619+s*.193,1.538,.457,.027,.017,.067,ink)
      }
      box(.619,1.538,.459,.398,.014,.069,steel)
    } else {
      for(const x of [-.656,.78]) {
        box(x,2.16,.218,.063,.072,.012,steel)
        disc(x,2.16,.232,.022,.021,ink,8)
        disc(x,2.16,.245,.014,.009,steel,6)
      }
    }
  } else if(family==='weather-field') {
    // Mesh at the inlet of the rain collector keeps debris out of the funnel.

    for(let i=-5;i<=5;i++){
      const t=i*.02,r=Math.sqrt(.124**2-t*t)
      rod([-.604-r,1.224,.244+t],[-.604+r,1.224,.244+t],.0027,steel,6)
      rod([-.604+t,1.229,.244-r],[-.604+t,1.229,.244+r],.0027,steel,6)
    }
    ring(-.604,1.23,.244,.122,.006,steel)
    for(const x of [-.36,-.18,.18,.36]){
      disc(x,2.362,-.078,.009,.013,steel,6)
      box(x,2.34,-.109,.022,.069,.06,ink)
    }
  } else {
    const x=-1.226,z=.515
    // Glazed dial, bezel knurl and hex union below the gauge.
    disc(x,1.587,.595,.123,.006,glass(0xb4dcdb),36)
    ring(x,1.587,.598,.127,.005,steel,'z')
    tube(x,1.361,z,.052,.038,metal(0xbd8b4f),6)
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16
      box(x+.147*Math.sin(a),1.587+.147*Math.cos(a),.562,.006,.008,.025,steel,0,0,-a)
    }
    for(let i=0;i<3;i++)ring(x,1.423+i*.009,z,.035,.002,steel)
  }
}

function vehicle(d,x,y,z,w){
  const {box,rod,tube,metal,glass}=d
  const steel=metal(0x82969a)
  // Upper lamps, rear-facing mirror glass, door releases and roof beacon.
  for(const s of sides){
    const a=x+w/2, u=z+.481*s
    box(a+.042,y+.54,u,.009,.131,.063,steel)
    box(a-.02,y+.698,z+s*.263,.076,.052,.122,ink)
    box(a+.021,y+.698,z+s*.263,.01,.042,.099,cream)
    for(let i=-2;i<=2;i++)box(a+.027,y+.698,z+s*.263+i*.017,.005,.04,.005,steel)
    const b=x-w/2+.073, v=z+s*.343
    for(const h of [.24,.33])rod([b,y+h,v],[b,y+h,v+s*.04],.009,steel)
    rod([b,y+.24,v+s*.04],[b,y+.33,v+s*.04],.012,rubber)
    box(x,y+.37,z+s*.351,w-.067,.502,.006,glass(0x447285))
  }
  tube(x-w/2+.057,y+.756,z-.161,.057,.025,rubber)
  for(let i=0;i<4;i++)tube(x-w/2+.057,y+.776+i*.014,z-.161,.052-i*.002,.005,0xf4ac40)
}

function cabDetails(d,family,id) {
  const {box,rod,tube,metal,disc,ring}=d
  const steel=metal(0xa9babd)
  if(family==='field-machines'){
    if(id==='pulse-combine')vehicle(d,.567,1.406,-.013,.736)
    else if(id==='forage-harvest')vehicle(d,.184,.971,0,.645)
    else if(id==='tuber-harvester')vehicle(d,.488,1.676,-.546,.61)
    else {
      // Mortise straps securing the traditional wooden cambras.
      for(const s of sides)for(const t of sides){
        const x=s*1.467,z=t*.718
        box(x,1.054,z,.063,.157,.012,steel)
        for(const y of [1,1.101])disc(x,y,z+.011*t,.016,.017,ink,6)
      }
    }
  } else if(family==='field-implements' && id!=='pasture-seeder'){
    // The trailed implements share a drawbar and independently adjustable
    // depth wheels. Pin ends and a steel bushing line the hitch eye.
    const y=id==='pulse-drill'?.842:id==='tuber-planter'?.951:1.016
    for(const s of sides){
      ring(1.163,y-.06+s*.019,0,.043,.005,steel,'y',18)
      ring(.38,y,s*.59,.045,.006,steel,'z',16)
      const z=s*.4256
      rod([.374,y+.072,z],[.374,y+.072,z+.041*s],.037,steel,6)
      rod([.374,y+.072,z+.041*s],[.374,y+.072,z+.053*s],.023,rubber)
      rod([.74,.542,.493*s],[.74,.542,.594*s],.044,steel,12)
    }
  } else if(family==='field-implements'){
    for(const s of sides){
      // Extend existing cast steps with open heel stops and serrated treads.
      const z=.342*s
      for(let i=-3;i<=3;i++)box(1.159+i*.021,.623,z,.011,.012,.118,steel)
      box(1.089,.641,z,.022,.059,.116,ink)
      for(let i=-2;i<=2;i++)box(1.716,1.004,s*.188+i*.015,.006,.042,.005,steel)
    }
    // Perforated guard on the tractor exhaust.
    tube(1.289,1.18,-.127,.041,.191,steel)
    for(let j=0;j<7;j++)ring(1.289,1.103+j*.024,-.127,.04,.003,ink,'y',14)
  } else {
    // Working lamps under the combine visor, weather seals and rubber whip.
    for(const s of sides)for(let j=0;j<2;j++){
      const z=s*(.235+j*.093)
      box(.842,1.456,z,.029,.049,.085,ink)
      box(.859,1.456,z,.009,.034,.064,cream)
      for(let i=-2;i<=2;i++)box(.865,1.456,z+i*.012,.004,.033,.002,steel)
    }
    tube(.281,1.499,-.244,.03,.021,rubber)
    rod([.281,1.499,-.244],[.241,1.689,-.244],.004,rubber)
  }
}

function vineyard(d,id){
  const {box,ring,rod,pipe,metal,root,mount}=d
  const steel=metal(0xb9c6cd), brass=metal(0xbe8846)
  if(id==='cane-ties' || id==='trellis-structure'){
    mount(root)
    // A wire strain adjuster and the threaded take-up on the guy.
    for(const s of sides){
      const x=s*1.43
      for(let i=0;i<5;i++)ring(s*(1.22+i*.025),1.12,-.14,.017,.006,steel,'x',10)
      rod([x,.48,-.312],[x,.59,-.253],.024,steel,8)
      for(const y of [1.12,2.07])ring(x,y,-.075,.03,.005,steel,'z',12)
    }
  } else if(id==='canopy-trimmer' || id==='leaf-removal'){
    mount(root.getObjectByName('Row carriage'))
    // Slide scale with datum pointer on the lift column.
    box(-.512,1.08,.786,.056,.843,.011,cream)
    for(let i=0;i<41;i++)
      box(-.512+(i%5?.011:0),.68+i*.02,.793,i%5?.024:.05,.004,.004,ink)
    box(-.512,1.54,.796,.073,.017,.027,brass)
    for(const s of sides){
      pipe([[-.45,1.646,.701+s*.025],[-.324,1.548,.701+s*.025],
        [-.317,.912,.701+s*.025],[-.42,.51,.701+s*.025]],.011,rubber)
    }
  } else if(id==='vineyard-mower'){
    // Folded tread and foothold at the tractor platform.
    for(const s of sides){
      for(const x of [.521,.7])rod([x,.74,.186*s],[x,.448,.366*s],.015,steel)
      box(.61,.443,.366*s,.219,.029,.132,ink)
      for(let i=0;i<8;i++)box(.528+i*.023,.46,.366*s,.011,.009,.118,steel)
    }
  } else if(id==='canopy-sprayer'){
    // Inlet guard fixed to the housing, clear of the rotating impeller.
    for(const r of [.109,.203,.3,.396,.497])ring(.824,1.155,0,r,.008,steel,'x',32)
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      rod([.824,1.155,0],[.824,1.155+.56*Math.sin(a),.56*Math.cos(a)],.009,steel)
    }
  } else {
    mount(root.getObjectByName('Over-row chassis'))
    for(const s of sides){
      for(const t of sides){
        const z=.87*s
        box(1.274*t,2.645,z,.057,.109,.123,ink)
        box(1.305*t,2.645,z,.013,.082,.091,t>0?cream:0xb84328)
        for(let i=-2;i<=2;i++)box(1.312*t,2.645+i*.015,z,.007,.005,.089,steel)
      }
    }
  }
}

function fastener(d,x,y,z,rad){
  const {disc,box,metal}=d
  disc(x,y,z,rad,.34*rad,metal(0xcdd3cd),16)
  disc(x,y,z+.23*rad,.71*rad,.37*rad,metal(0x9c7952),6)
  box(x,y,z+.42*rad,rad,.14*rad,.035*rad,ink,0,0,.58)
}

function farm(d,family,id) {
  const {mount,root,metal,box,ring,tube,disc,pipe}=d
  const steel=metal(0xa5b5b8), brass=metal(0xb38244)
  if(family==='farm-support'){
    for(const s of sides)for(const y of id==='hop-trellis'?[2.61]:[.82,1.52]){
      // Coiled wire tails on the swaged terminals.
      for(let i=0;i<7;i++)ring((.92-i*.012)*s,y,0,.016,.005,steel,'x',12)
      for(const x of [-.037,.037])fastener(d,s*1.17+x,y,.076,.016)
    }
  } else if(family==='propagation'){
    mount(root)
    // Inlaid bench rule for comparing positions or cutting lengths.
    box(0,.836,.54,1.778,.046,.009,metal(0xdbb875))
    for(let i=-44;i<=44;i++){
      const h=i%10===0?.042:i%5===0?.033:.015
      box(i*.02,.856-h/2,.546,.003,h,.003,ink)
    }
    for(const s of sides){
      box(s*.947,.838,.539,.087,.065,.015,steel)
      fastener(d,s*.947,.838,.552,.02)
    }
  } else if(family==='vine-care'){
    if(id==='pre-pruner'){
      for(const side of ['Front','Rear']){
        mount(root.getObjectByName(side+' motor'))
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3
          tube(.084*Math.cos(a),1.851,.084*Math.sin(a),.011,.029,brass,6)
        }
        ring(0,1.809,0,.097,.005,steel)
      }
    } else {
      // Seal and lock ring around the pivot on its fixed half.
      mount(root.getObjectByName('Counterblade and grip'))
      ring(0,0,.039,.031,.005,steel,'z')
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6
        disc(.032*Math.cos(a),.032*Math.sin(a),.044,.002,.005,ink,6)
      }
    }
  } else if(family==='harvest-transfer'){
    if(id==='picking-bag'||id==='harvest-snips'){
      const [x,z,w,h]=id==='picking-bag'?[.454,.551,.876,.435]:[.635,.544,.7,.398]
      for(const s of sides){
        const u=x+s*(w/2-.041)
        box(u,(h+.173)/2,z+.004,.039,h-.17,.011,steel)
        for(let i=0;i<3;i++)fastener(d,u,.19+(h-.19)*(i+.5)/3,z+.012,.009)
      }
      pipe([[x-.086,h-.048,z],[x-.074,h-.046,z+.046],[x+.074,h-.046,z+.046],[x+.086,h-.048,z]],.009,steel)
    } else {
      const tall=id==='botanical-picking'
      mount(root.getObjectByName(tall?'Tagged basket':'Hop sample basket'))
      // Bound willow rim with a spiral wrapping following the moving load.
      for(let i=0;i<42;i++){
        const a=i*Math.PI/21
        const x=.206*Math.cos(a),z=.206*Math.sin(a)
        const g=new d.T.TorusGeometry(.012,.003,4,9)
        d.mesh(g,x,tall?.245:.178,z,i%3?0xdba456:0x8b572d,-a,.13)
      }
    }
  } else if(family==='orchard-harvest') {
    if(id==='harvest-platform'){
      // Raised anti-slip chevrons on the lifting deck.
      for(let i=-5;i<=5;i++)for(let j=0;j<7;j++){
        box(i*.158,.002,.022+j*.146,.079,.006,.017,steel,((i+j)%2?.8:-.8))
      }
    } else if(id==='bin-tipper'){
      mount(root.getObjectByName('Inspection drive drum'))
      for(const s of sides) {
        disc(0,0,s*.434,.048,.037,steel)
        disc(0,0,s*.456,.028,.019,brass,6)
      }
    } else {
      ring(-.16,.424,.438,.169,.008,steel)
      for(let i=0;i<13;i++)
        box(-.16,.103+i*.024,.611,i%3?.038:.084,.004,.006,ink)
    }
  } else if(family==='herb-garden'){
    for(const y of [.464,.496])ring(-.427,y,-.102,.317,.005,0xe99a60,'y',32)
    for(let i=0;i<34;i++){
      const a=i*Math.PI/17
      box(-.427+.317*Math.sin(a),.48,-.102+.317*Math.cos(a),.019,.019,.007,0xca7241,a,0,.785)
    }
  } else if(family==='water-field'){
    for(const s of sides){
      box(.61*s,2.129,-.524,.157,.086,.014,steel)
      for(const x of [-.047,.047])fastener(d,.61*s+x,2.129,-.513,.018)
      pipe([[.61*s-.051,2.22,-.638],[.61*s-.038,2.289,-.638],
        [.61*s+.038,2.289,-.638],[.61*s+.051,2.22,-.638]],.016,steel)
    }
  } else {
    // Fabric roller bearings for the tea shade.
    for(const s of sides){
      disc(-1.18,1.84,s*.61,.093,.03,steel)
      ring(-1.18,1.84,s*.626,.053,.011,brass,'z')
      disc(-1.18,1.84,s*.637,.034,.023,ink,6)
    }
  }
}

function teaDetails(d,id) {
  const {mount,root,box,ring,rod,pipe,metal,disc,tube}=d
  const steel=metal(0xbec9cd), brass=metal(0xc89147)
  switch(id){
    case 'tea-harvester':
      // Cooling fins sit on the plucking machine's motor housing.
      for(let i=0;i<8;i++)box(.132,1.019+i*.03,-.621,.259,.011,.027,steel)
      for(const s of sides)fastener(d,.146+s*.035,.965,.605,.014)
      break
    case 'leaf-basket':
      for(let i=0;i<42;i++){
        const a=i*Math.PI/21
        d.mesh(new d.T.TorusGeometry(.018,.004,4,10),.37*Math.cos(a),.725,.37*Math.sin(a),
          i%2?0xdc9f52:0xc2904b,-a,.23)
      }
      break
    case 'steam-fixation':
      // Two insulated handles on the removable steam hood.
      for(const s of sides){
        const x=s*.417
        pipe([[x-.095,1.565,.399],[x-.089,1.57,.481],[x+.089,1.57,.481],[x+.095,1.565,.399]],.012,steel)
        rod([x-.053,1.57,.488],[x+.053,1.57,.488],.019,rubber)
        for(const t of sides)disc(x+.095*t,1.565,.409,.025,.013,steel)
      }
      break
    case 'pan-fixation':
    case 'needle-press': {
      // Annular bearing seals on both trunnions of each pivoting assembly.
      mount(root)
      const pan=id==='pan-fixation'
      const r=pan?.091:.08, y=pan?1.154:1.556
      for(const s of sides){
        const x=(pan?.767:.913)*s
        ring(x,y,0,r,.009,rubber,'x')
        ring(x+.004*s,y,0,r+.016,.006,steel,'x')
        tube((pan?.686:.844)*s,y+.122,0,.016,.041,brass,6)
        tube((pan?.686:.844)*s,y+.143,0,.011,.014,steel)
      }
      break
    }
    case 'primary-kneader':
      // Intake grille on the blower in the air chest.
      for(const r of [.074,.126,.177,.226])ring(-1.05,1.323,.386,r,.006,steel,'z',28)
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4
        rod([-1.05,1.323,.385],[-1.05+.243*Math.sin(a),1.323+.243*Math.cos(a),.385],.006,steel)
      }
      disc(-1.05,1.323,.392,.033,.015,ink)
      break
    case 'oolong-tumbler':
      mount(root.getObjectByName('Tumbler frame'))
      for(const s of sides){
        const x=.638*s
        box(x,.667,.084,.022,.575,.016,brass)
        for(const y of [.405,.915])fastener(d,x,y,.095,.018)
        ring(.709*s,1.279,0,.093,.007,steel,'x')
      }
      break
    case 'ctc-machine':
      // Tie-rod nuts and exposed threads at both ends of the roll stand.
      for(const s of sides)for(const t of sides){
        const x=.498*s,z=.327*t
        tube(x,1.399,z,.029,.055,steel)
        for(let i=0;i<4;i++)ring(x,1.403+i*.006,z,.029,.002,ink,'y',12)
      }
      break
    case 'matcha-mill':
      // Mineral inclusions on the stones follow the rotating runner.
      for(const moving of [false,true]){
        if(moving)mount(root.getObjectByName('Turning runner'))
        for(let i=0;i<100;i++){
          const a=i*2.39996,y=(moving?.821:.718)+.075*(.5+.5*Math.sin(i*6.0034))
          const r=moving?.165:.166
          if(moving && y>.855 && y<.886)continue
          box(Math.sin(a)*r,y,Math.cos(a)*r,.002+i%5*.001,.003,.002,
            i%3?0x636564:0xc5c5b9,a,0,i*.86)
        }
      }
      break
    case 'scenting-trays':
      // Mortise braces secured at both ends under the slatted trays.
      for(const s of sides)for(const t of sides){
        rod([s*.775,.382,t*.518],[s*.489,.667,t*.518],.031,d.wood(0x934921),4)
        if(t>0){
          fastener(d,s*.775,.382,.56,.017)
          fastener(d,s*.489,.667,.546,.017)
        }
      }
      break
    case 'blend-drum':
      for(const s of sides){
        const x=.252*s
        ring(x,2.266,0,.207,.006,steel)
        ring(x,2.147,0,.068,.008,steel)
        for(let i=0;i<6;i++)
          box(x,2.28+i*.02,.208,i%2?.043:.071,.005,.006,ink)
      }
  }
}

function coffeeDetails(d,id){
  const {mount,root,metal,box,ring,rod}=d
  const steel=metal(0xb2c1c6)
  if(id==='selective-picking'){
    mount(root.getObjectByName('Woven basket'))
    for(let i=0;i<56;i++){
      const a=i*Math.PI/28
      d.mesh(new d.T.TorusGeometry(.026,.006,5,10),.437*Math.cos(a),.762,.437*Math.sin(a),
        i%3?0xd09d57:0x996231,-a,.24)
    }
  } else if(id==='raised-beds'){
    for(const s of sides){
      box(s*.946,.928,.581,.082,.15,.012,steel)
      for(const y of [.877,.982])fastener(d,s*.946,y,.589,.012)
      for(let i=0;i<4;i++){
        const x=s*(.186+i*.204)
        d.pipe([[x-.026,.945,.576],[x-.019,.953,.602],[x+.019,.953,.602],[x+.026,.945,.576]],.005,steel)
      }
    }
  } else if(id==='immersion-dripper'){
    ring(.2,1.29,.06,.38,.006,metal(0xc38246))
    for(let i=0;i<7;i++){
      const a=i*Math.PI*2/7
      ring(.2+.099*Math.sin(a),1.45,.06+.099*Math.cos(a),.015,.003,steel,'y',12)
    }
  } else if(id==='cherry-pulper'){
    for(const y of [1.156,1.352]){
      // The long adjustment rods for the pulping gap have visible threads.
      for(let j=0;j<18;j++)ring(.321+j*.019,y,0,.037,.003,steel,'x',12)
      rod([.655,y,0],[.691,y,0],.062,steel,6)
      for(const s of sides)fastener(d,s*.656,y,.377,.025)
    }
  } else {
    for(const y of [.623,1.978]){
      ring(.051,y,0,.492,.007,steel)
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6
        d.tube(.051+.467*Math.cos(a),y+.047,.467*Math.sin(a),.014,.018,steel,6)
      }
    }
  }
}

function machinery(d,family,id){
  const {box,disc,ring,pipe,tube,metal,rod}=d
  const steel=metal(0xb9c5c6)
  switch(family){
    case 'bottle-finishing': {
      // Hinged control enclosure and three cable glands. The trays stay
      // below the belt so the moving bottle and cap have full clearance.
      for(const x of [-.896,.571])for(const y of [.462,.648]){
        tube(x,y,.328,.018,.111,steel,14)
        for(const t of [-.03,0,.03])ring(x,y+t,.328,.018,.002,rubber,'y',12)
      }
      for(let i=0;i<3;i++){
        const x=.586+i*.109,z=-.103+i*.047
        pipe([[x,.793,z],[x,.676,z],[x-.038,.569,z],[.599,.554,z]],.018,rubber)
        tube(x,.761,z,.035,.054,steel,6)
        tube(x,.729,z,.025,.024,ink)
      }
      for(let i=0;i<5;i++)box(-.04+i*.048,.523,.356,.026,.004,.009,steel)
      break
    }
    case 'juice-press': {
      // Formed handle, rolled lip and a sanitary ferrule at each outlet.
      const [x,z,y]={'citrus-reamer':[0,.136,.613],'belt-press':[.064,.146,.461],
        'rack-press':[.132,.569,.408],evaporator:[.288,0,.414]}[id]
      ring(x,.317,z,.191,.007,steel)
      ring(x,y+.017,z,.069,.007,steel)
      ring(x,y+.032,z,.055,.004,ink)
      for(const h of [.071,.243])rod([x+.179,h,z],[x+.212,h,z],.015,steel)
      pipe([[x+.204,.071,z],[x+.268,.083,z],[x+.271,.218,z],[x+.204,.244,z]],.016,steel)
      for(let i=0;i<9;i++)box(x+.043,.083+.021*i,z+.185+i*.0007,i%2?.023:.041,.003,.006,ink,-.23)
      break
    }
    case 'carbonation-cellar':
      ring(-.408,2.201,-.035,.572,.009,steel)
      for(let i=0;i<14;i++)
        box(-.463,1.094+i*.068,.514,i%2?.053:.1,.009,.009,0x245452,-.1)
      break
    case 'grain-house':
      for(const y of [1.44,1.66]){
        ring(.16,y,.016,.175,.005,ink)
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4
          tube(.16+.154*Math.cos(a),y+.005,.016+.154*Math.sin(a),.012,.061,steel,6)
        }
      }
      break
    case 'spirit-skid':
      for(const x of [-.66,0,.66]){
        for(const y of [1.121,1.415]){
          ring(x,y,-.09,.132,.004,steel)
          ring(x,y+(y<1.2?.011:-.011),-.09,.093,.004,rubber)
        }
        for(const s of sides)tube(x+s*.106,.894,-.09,.012,.029,steel,6)
        // Tie each clamp to the existing support band.
        for(const s of sides)rod([x+s*.07,.894,-.09],[x+s*.106,.894,-.09],.009,steel)
      }
      break
    case 'granita-bar':
      // A narrow condenser screen, behind the cabinet's horizontal louvers.
      for(let j=0;j<22;j++)box(-.555+.0135*j,1.008,.283,.004,.203,.005,steel)
      ring(.455,1.253,.076,.04,.004,rubber)
      ring(.455,1.213,.076,.034,.003,steel)
      break
    default:
      // Sampling-valve assembly with a continuous base and a retained
      // sample vessel, replacing the unsupported legs of the original.
      box(0,.054,.121,2.46,.067,1.572,steel)
      box(0,.071,.7,.354,.032,.361,ink)
      ring(0,.097,.7,.149,.011,rubber)
      ring(0,.422,.7,.14,.006,steel)
      for(let i=0;i<11;i++)box(0,.157+.021*i,.842,i%5?.034:.078,.005,.007,ink)
      for(const s of sides){
        box(s*1.05,.443,0,.116,.082,1.12,steel)
        rod([s*1.05,.432,.477],[s,.972,-.48],.021,steel)
        for(const x of [.812,.944]){
          rod([s*(x-.035),1.5,0],[s*(x+.035),1.5,0],.114,steel,24)
          ring(s*x,1.5,0,.113,.007,ink,'x')
        }
      }
      disc(0,1.25,.229,.051,.034,steel,6)
      for(const s of sides)disc(0,1.25+s*.025,.246,.008,.005,ink)
  }
}

export function detail(d,{item,station,model}) {
  const family=item.exhibitFamily,id=station.id
  if(id==='orchard-pruners')orangeTree(d)
  switch(family){
    case 'weather-field': case 'soil-survey': case 'orchard-drip':
      return instruments(d,family)
    case 'field-implements': case 'field-machines': case 'grain-combine':
      return cabDetails(d,family,id)
    case 'vineyard-care':
      return vineyard(d,id)
    case 'farm-support': case 'propagation': case 'vine-care': case 'harvest-transfer':
    case 'orchard-harvest': case 'herb-garden': case 'water-field':
      return farm(d,family,id)
    case 'tea-harvest': case 'tea-leaf': case 'tea-craft':
      return teaDetails(d,id)
    case 'coffee-mill':
      return coffeeDetails(d,id)
    default:
      if(model==='vine-pruner')return tools(d,id)
      if(id==='shade-canopy')return farm(d,family,id)
      return machinery(d,family,id)
  }
}
