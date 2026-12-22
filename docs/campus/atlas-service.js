import {orchard} from './orchard.js'

// References describe a particular design choice. The models are teaching
// cutaways and may use different controls, dimensions or arrangements.
const food = {label:'FDA · Food Code 2022',url:'https://www.fda.gov/media/164194/download'}
const beer = {label:'Brewers Association · Draught Beer Quality Manual',url:'https://cdn.brewersassociation.org/wp-content/uploads/2019/03/13094643/Draught-Beer-Quality-Manual-2019.pdf'}
const sources = {
  hand:food, wash:food, ice:food, draft:beer,
  cold:{label:'FDA · Refrigerated storage and air circulation',url:'https://www.fda.gov/consumers/consumer-updates/are-you-storing-food-safely'},
  prep:{label:'NIST · SI units of volume',url:'https://www.nist.gov/pml/owm/si-units-volume'},
  milk:{label:'Rhino Coffee Gear · Spinjet pitcher rinser',url:'https://www.rhinocoffeegear.com/rhino-pitcher-rinser-300mm-spinjet.html'},
  blend:{label:'Vitamix · Drink Machine Two-Speed',url:'https://www.vitamix.com/us/en_us/commercial/products/drink-machine-two-speed'},
  grind:{label:'Mahlkönig · E65S grinder',url:'https://www.mahlkoenig.com/products/e65s'},
  brew:{label:'Marco Beverage Systems · Ecoboiler countertop boilers',url:'https://marcobeveragesystems.com/us/product-category/hot-water-solutions/ecoboiler-countertop/'},
  espresso:{label:'La Marzocco · Linea Mini group and steam wand',url:'https://www.lamarzocco.com/uk/en/wp-content/uploads/2023/06/MAN.12.0.1_LINEAMINI.pdf'},
  infusion:{label:'Hario · Filter-in Bottle and removable strainer',url:'https://www.hario-usa.com/products/cold-brew-tea-wine-bottle-1'},
  cellar:{label:'EuroCave · Storage and sliding shelves',url:'https://www.eurocave.com/en/cabinets-and-wine/pure-wine-cabinet-collection'},
  wine:{label:'Wine Folly · Decanting and air contact',url:'https://winefolly.com/tips/decanting-wine/'},
  'hand-wax-dipping':{label:'Maker’s Mark · Hand-dipped wax',url:'https://www.makersmark.com/distillery/how-its-made'},
  'nitrogenated-stout-pour':beer
}

// Compare the actual stock and vessels of each academy, including the six
// different glass profiles carried by the same pass-through washer.
const bottle = {
  water:'ribbed water bottle', juice:'apple juice bottle', milk:'white dairy bottle', wine:'long-necked wine bottle',
  beer:'amber longneck', spirits:'broad-shouldered mixer bottle', coffee:'cold brew bottle', tea:'tea bottle',
  kombucha:'swing-top bottle', health:'green botanical bottle', protein:'wide-necked bottle', energy:'blue service bottle',
  carbonated:'fluted soda bottle', fermented:'cream-coloured bottle', regional:'horchata bottle'
}
const rail = {
  beer:'amber', energy:'citrus', spirits:'cocktail', protein:'flavour', fermented:'fruit', juice:'juice', wine:'mixer',
  carbonated:'soda', coffee:'syrup', kombucha:'tea', water:'water'
}
const portions = {
  juice:'mango pieces', beer:'citrus pearls', tea:'honey pearls', kombucha:'cranberries', health:'dark berries',
  protein:'cocoa pieces', spirits:'cocktail cherries', energy:'diced lime', carbonated:'cherries', fermented:'red berries', regional:'tiger nuts'
}
const infusions = {
  water:'lime wheels and berries', tea:'green citrus and red fruit', health:'pink citrus and berries',
  energy:'orange slices and red berries', regional:'orange and lime slices'
}
const notes = {
  hand:{
    water:'Trace the supply to the spout and the separate waste pipe below the bowl. The gap between the outlet and the basin helps protect the water supply from backflow.',
    juice:'The backsplash rises behind the bowl, just below the dispensers. Fruit preparation needs a separate sink so the hand basin stays free even during a busy pressing session.',
    milk:'Compare the sensor tap with the pitcher rinser. Both can deliver water without turning a handle, but only this basin is reserved for washing hands.',
    wine:'Notice the open space below the towel slot. A rack of stemware left in front of the bowl would block access, even with the tap and dispensers working.',
    beer:'The soap and towel dispensers sit within reach of the tap. Beer glasses have their own washer so a rack of returns never has to occupy this basin.',
    spirits:'The high side panels help confine splashes to the sink. At a cocktail station the garnish board and exposed ice also need protection from splash.',
    coffee:'Compare the tap sensor with the pressure plate on the pitcher rinser. A hand approaching the spout starts this flow without pressing a vessel against the fitting.',
    tea:'The separate towel dispenser presents a clean sheet. FDA Food Code §6-301.12 also recognises a continuous system that supplies a fresh towel to each user.',
    kombucha:'The tap faces the centre of a single open bowl. A second tap or a larger bowl would still leave this a dedicated hand sink, with bottles cleaned elsewhere.',
    health:'Look for the dispenser beside the tap. The FDA Food Code allows several forms of soap, and an automatic tap still needs a supply of hand cleanser.',
    protein:'The small basin is clear of measuring cups and shaker lids. A nearby warewashing station keeps those items out of the sink reserved for staff.',
    energy:'Watch the tap switch on as the sensor activates. The sensor controls flow, while a separate supply or mixing arrangement determines water temperature.',
    carbonated:'Follow the stream through the bowl and clear drain section. The tower’s drip tray has a similar drainage job but cannot replace a handwashing basin.',
    fermented:'The towel slot shows one way to dry hands at the sink. A heated-air or air-knife dryer is another option listed in FDA Food Code §6-301.12.',
    regional:'The high splashback carries soap and towels above the bowl. The location of the basin also matters, since staff need convenient access from the dispensing area.'
  },
  wash:{
    water:'Look down through the inverted glasses. The rack holds each rim over an opening so spray can enter and water can drain.',
    juice:'The tumblers taper towards their bases. Stacking one inside another would shield both surfaces from the spray, even if the pair fitted under the hood.',
    milk:'Each tall glass occupies its own bay. Look at the open space under the rim where wash water and loosened residue can escape.',
    wine:'Watch the tall stems clear the raised hood. The dividers keep the inverted bowls apart while the rack travels through the chamber.',
    beer:'The widest part of each inverted beer glass sits close to the rack floor. The spacing there determines how many glasses fit without blocking adjacent openings.',
    spirits:'Look for the short stems under the broad feet of the inverted glasses. A jet from below reaches the bowl through the open grid.',
    coffee:'The shallow cups rest mouth down in separate bays. A solid tray under the cups would interrupt the spray path and slow drainage.',
    tea:'Watch the rack leave the hood. The cups remain inverted on the clean side so water can drain as they air-dry.',
    kombucha:'The fluted drainboards sit on opposite sides of the hood. One receives the incoming rack while the other gives washed tumblers a separate landing.',
    health:'The rotating arm sweeps over several cups during a turn. Separating the cups exposes more surface to the jets than nesting them together.',
    protein:'Look between the tumblers and the wire grid. Spray needs an open path into each vessel, especially where a dense drink has left residue against the base.',
    energy:'Follow a glass from the loading side to the drainboard. The open rack supports its rim throughout the cycle without turning the glass upright.',
    carbonated:'The rack walls rise beside the narrow glasses. Their height helps steady the load as it moves, while the open floor lets the glasses drain.',
    fermented:'The shallow cups sit below the spray arm. Their open mouths face the rack floor so the bowl of each cup empties before unloading.',
    regional:'The broad mouths of the tumblers determine the spacing in the rack. The channels on the landing carry runoff towards the strainer.'
  },
  cold:a=>'Notice the gaps around the '+bottle[a]+'. Overpacking a shelf can restrict air circulation even when the display shows a cold cabinet.',
  ice:a=>'The '+rail[a]+' bottles sit in the rail outside the well. The FDA Food Code keeps ice used to chill bottle exteriors out of drinks.',
  prep:a=>'Look for spaces between the '+portions[a]+' in the scoop. A full scoop fixes the bulk volume, while the mass changes with how the pieces pack together.',
  infusion:a=>'The basket holds the '+infusions[a]+' away from the tap. Compare Hario’s bottle, where a removable strainer sits at the pouring end instead.',
  brew:{
    tea:'Water leaves the boiler before it meets the leaves in the celadon pot. The paddle controls flow, while the time in the pot determines how long the leaves steep.',
    coffee:'Trace the charcoal server back to the tap. This boiler dispenses hot water without the pressurised group and portafilter of the espresso station.',
    health:'The tall mauve server has to clear the underside of the tap. The gap between outlet and grate limits the height of vessel that fits.',
    milk:'The ivory server has its own spout. Moving it away from the boiler lets the same tap supply another pot while the first serves a cup.'
  },
  blend:{
    juice:'The mango drops toward the blades at the narrow end of the jug. The blades leave with the jug when it lifts, while the motor stays below.',
    milk:'Look for the drive connection below the ice cream pieces. It separates when the jug lifts, leaving the blade assembly inside the jug.',
    fermented:'Watch the berries move after the jug seats on the base. The coupling transfers the motor’s rotation through the sealed floor of the jug.',
    protein:'The marks beside the cocoa pieces show volume. Air drawn into a blend can raise its level without adding any protein.',
    regional:'The tiger nut pieces travel toward the blade assembly at the bottom. A blender reduces particle size while a separate strainer would remove solids.'
  },
  draft:{
    beer:'At the coupler the side branch carries gas and the upper fitting carries beer. The coloured loop makes the route visible here, while clear tubing lets staff inspect a real beer line.',
    water:'Trace the bright loop from the keg to the curved spout. The slotted tray underneath the tall glass carries spills to a separate drain.',
    carbonated:'The glass moves the paddle, but the keg already holds mixed soda. Only one product line climbs to the nozzle.',
    kombucha:'Trace the line past the two clips and into the tower. The paddle operates a valve at the end of that continuous drink line.',
    spirits:'The side lever releases the batch already in the keg. The small gauge below belongs to the gas branch and cannot measure a portion in the coupe.'
  },
  grind:'The fork supports the portafilter below the chute. On the Mahlkönig E65S the spout itself can be adjusted to direct grounds into different baskets.',
  espresso:'The two streams beneath the left group come from one portafilter. Compare the separate wand at the right, which delivers steam from a different circuit.',
  milk:{
    milk:'An inverted pitcher lets rinse water run out through the same opening the jets enter. Rhino’s Spinjet adds rotation to the spray and a grate below to drain the runoff.',
    coffee:'The rim of the milk pitcher rests on the actuator above the drip tray. Compare the rotating Spinjet with the fixed stream at the hand basin.'
  },
  wine:'Compare the width of the liquid surface in the bottle neck and the broad decanter. A shallow pool in the wide bowl exposes more wine to air.',
  cellar:'Here the bottle slides along fixed supports. EuroCave also offers sliding shelves that bring the bottles forward together for individual access.',
  'nitrogenated-stout-pour':'Inside a stout faucet, small holes in a restrictor plate help dissolved nitrogen break out as fine bubbles. Look for the pale head that develops during the pause between pours.',
  'hand-wax-dipping':'The closure is already in place when the neck enters the bath. Maker’s Mark hand-dips the closed bottles, giving each red wax edge its own pattern.'
}
const flights = {
  water:['The two still waters look alike. A turbidity reading describes cloudiness, while a dissolved solids result addresses material in solution.', 'Hach · Drinking water analysis','https://www.hach.com/industries/drinking-water'],
  juice:['Compare the citrus pour with the fruit behind it. Processors can separate coarse pulp and return some later, so visible pulp alone tells little about how the fruit was pressed.', 'Tetra Pak · Orange Book, fruit processing','https://orangebook.tetrapak.com/chapter/fruit-processing'],
  milk:['The pale dairy, oat and almond drinks can look similar in matching glasses. Compare protein and added sugar on the labels for equal serving volumes.', 'FDA · Milk and plant-based alternatives','https://www.fda.gov/consumers/consumer-updates/milk-and-plant-based-milk-alternatives-know-nutrient-difference'],
  wine:['The two reds illustrate different colour depths. Pigment concentration and pH both affect colour, so a darker pour alone cannot establish acidity.', 'Australian Wine Research Institute · Acidity and pH','https://www.awri.com.au/industry_support/winemaking_resources/frequently_asked_questions/acidity_and_ph/'],
  beer:['Look at the narrow colour gap between porter and stout. The BJCP ranges for American porter and American stout overlap near very dark brown, so colour alone can leave the style ambiguous.', 'BJCP · American porter and stout','https://www.bjcp.org/style/2021/20/'],
  spirits:['The jars separate juniper and citrus peel for comparison with the clear pour. The Botanist describes both juniper and sweet citrus in the nose of its gin.', 'The Botanist · Tasting notes','https://www.thebotanist.com/products/the-botanist-70cl'],
  coffee:['The matching bowls support two different questions. The SCA records which aromas and textures you perceive separately from how much you like them.', 'Specialty Coffee Association · Coffee Value Assessment','https://sca.coffee/value-assessment'],
  tea:['Match the cups to the dry leaves. The UK Tea & Infusions Association gives different brewing times for different teas, so a darker cup need not have steeped longer.', 'UK Tea & Infusions Association · Brewing times','https://www.tea.co.uk/make-a-perfect-brew'],
  kombucha:['The jars show colour and bubbles, but acidity needs a measurement. A pH reading and the amount of base needed to reach a titration endpoint describe different properties.', 'Hanna Instruments · pH and titratable acidity','https://blog.hannainst.com/kombucha-brewing'],
  health:['Compare the label sample with the leaves beside it. Under US rules a nutrient content claim describes how much of a nutrient is present, while a health claim links a substance to reduced disease risk.', 'FDA · Food label claims','https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/label-claims-conventional-foods-and-dietary-supplements'],
  protein:['Compare the mound of powder with the smooth pours. A mixer can break up clumps and disperse particles that remain suspended without dissolving.', 'Silverson · Plant beverage mixing','https://www.silverson.com/us/resource-library/application-reports/manufacture-of-plant-based-milk-alternatives'],
  energy:['The bright berry pour and the clear pour give no reliable clue to caffeine content. Compare the stated milligrams over the same volume and check how many servings the container holds.', 'FDA · Caffeine in beverages','https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much'],
  carbonated:['Bubbles help distinguish the sparkling samples in this flight. A beverage analyser measures carbon dioxide and soluble solids separately, even when two drinks look equally fizzy.', 'Anton Paar · Packaged soft drink measurement','https://www.anton-paar.com/us-en/products/details/packaged-soft-drink-measurement-system/'],
  fermented:['The jars let you look for a separate liquid layer. In cultured dairy products, whey separation and viscosity are distinct texture observations, and neither establishes safety.', 'Tetra Pak · Fermented milk products','https://dairyprocessinghandbook.tetrapak.com/chapter/fermented-milk-products'],
  regional:['Compare the wrinkled chufa tubers with the pale horchata. In the Valencian process, pressing releases the extract and screening separates coarse residue.', 'D.O. Chufa de Valencia · La horchata','https://chufadevalencia.org/la-horchata/']
}
export function study({academy,model,family,station}) {
  if(family==='tasting'){
    const [note,label,url]=flights[academy]
    const labels = samples[academy]
    station.description='Compare '+labels+' at the '+station.place.split(' · ')[0].toLowerCase()+'. Follow the highlight from the pours to the specimens and the reference object.'
    return {note,source:{label,url}}
  }
  const key=model.replace(/^service-/,'')
  const value=notes[key]
  const note=typeof value==='function'?value(academy):typeof value==='string'?value:value[academy]
  return {note,source:sources[key]}
}

const samples = {
  water:'two still waters and a sparkling water', juice:'citrus, apple and berry juices', milk:'dairy, oat and almond drinks',
  wine:'white, rosé and two red wines', beer:'eight pours from pilsner to stout', spirits:'clear, pale gold and amber spirits',
  coffee:'three bowls of coffee', tea:'white, green, oolong and black teas', kombucha:'the tea base, fermented tea and ginger blend',
  health:'three botanical samples', protein:'three prepared drinks', energy:'citrus, berry and clear drinks',
  carbonated:'still water, sparkling water and citrus soda', fermented:'the base, culture study and finished drink', regional:'three stages of a horchata study'
}

const tau=2*Math.PI, sides=[-1,1]
const rubber=0x212931, ivory=0xfff4d4
// Axial knurling is aligned with the cap or adjustment ring, leaving
// the centre open for a spindle or hose.
function grip(d,x,y,z,r,h,n,finish) {
  for(let i=0;i<n;i++){
    const a=tau*i/n
    d.box(x+r*Math.sin(a),y,z+r*Math.cos(a),1.6*r/n,h,1.9*r/n,finish,a)
  }
}

// Keep each viewer's orchard materials and meshes under its own root.
// The catalogue releases the shared textures once when the model closes.
function fruitDisplay(T,parent){
  const crop=orchard({THREE:T})
  return (name,x,y,z,r,pitch,spin)=>{
    const part=new T.Mesh(...crop.model(name))
    part.position.set(x,y,z)
    part.rotation.set(pitch,spin,0)
    part.scale.setScalar(r)
    parent.add(part)
  }
}

function infusionFruit(d,academy){
  const basket=d.root.getObjectByName('Removable strainer')
  const contents=d.root.getObjectByName('Retained fruit')
  if(!basket||!contents)return
  // Travel with the removable basket. Offset the wheels so each rind clears
  // both the next slice and the wire cage as the strainer lifts.
  contents.visible=false
  d.mount(basket)
  const fruit=fruitDisplay(d.T,basket)
  const wheel={water:'limeWheel',tea:'limeWheel',health:'grapefruitWheel',
    energy:'orangeWheel',regional:'orangeWheel'}[academy]
  const berry={water:0x303d62,tea:0x91272a,health:0x823654,energy:0xc22038}[academy]
  for(let i=0;i<4;i++){
    const x=i%2?-.019:.019,y=.051+i*.066
    fruit(wheel,x,y,.015,.035,Math.PI/2,i*.73)
    if(academy==='regional'){
      fruit('limeWheel',-x,y,-.015,.033,Math.PI/2,-i*.81)
    }else{
      for(const s of sides)d.ball(-1.82*x,y+.016*s,.013*s,.014,.014,.014,berry,10)
      if(academy==='water')d.ball(-x,y,-.028,.013,.027,.004,0x498442,9,0,0,.43)
    }
  }
  d.mount(d.partRoot)
}

function service(d,key,academy){
  const {box,tube,disc,rod,ring,metal,glass,wood}=d
  const steel=metal(0xacbfc2), polished=metal(0xe6ede4), brass=metal(0xd3a058)
  switch(key){
    case 'cold':
      // Intake guard in front of the louvres. The mesh is confined to the
      // compressor housing so the bypass door can run its full travel.
      for(const s of sides){
        box(-.558+s*.133,.41,.325,.011,.389,.025,steel)
        box(-.558,.41+s*.19,.325,.264,.009,.025,steel)
        ring(-.48,.71+s*.022,.328,.0155,.002,polished,'z',16)
        box(-.48,.71+s*.022,.33,.012,.002,.002,rubber)
        if(s>0)box(-.48,.732,.33,.002,.012,.002,rubber)
      }
      for(let i=-5;i<=5;i++)rod([-.558+i*.022,.222,.335],[-.558+i*.022,.598,.335],.0018,steel,6)
      box(-.595,.71,.335,.143,.092,.002,glass(0x85c8c9))
      break
    case 'wash':
      // Counterbalance tracks and a removable strainer at each drainboard.
      for(const s of sides){
        const x=s*1.092
        ring(x,.892,.002,.049,.003,polished)
        tube(x,.893,.002,.048,.003,steel)
        for(let i=0;i<8;i++){
          const a=tau*i/8
          box(x+.027*Math.sin(a),.895,.002+.027*Math.cos(a),.007,.0018,.025,rubber,a)
        }
        for(let i=-3;i<=3;i++)if(i)box(s*1.058,.894,i*.06,.202,.003,.009,steel)
        for(const z of [-.319,.318]){
          tube(1.109*s,.792,z,.049,.019,steel)
          rod([s*1.109,.525,z],[s*.853,.807,z],.014,steel)
        }
        // Rolled downturns at the two exposed ends of the fluted boards.
        rod([s*1.181,.919,-.354],[s*1.181,.919,.37],.006,polished)
      }
      ring(-.14,.788,.44,.048,.002,polished,'z')
      break
    case 'hand':
      // Union and wall escutcheons on the waste return and sensor supply.
      for(const s of sides){
        const x=-.187+s*.042
        disc(x,.642,-.318,.023,.013,polished)
        disc(x,.642,-.305,.013,.024,steel,6)
        ring(x,.642,-.293,.009,.002,rubber,'z',16)
        rod([s*.643,1.109,-.317],[s*.643,1.109,.4],.006,polished)
      }
      disc(.119,.514,-.285,.041,.023,steel,8)
      ring(.119,.514,-.272,.031,.003,rubber,'z')
      for(const y of [.552,.713,.788])ring(-.064,y+.014,.038,.042,.0025,polished)
      ring(-.187,.982,-.267,.038,.0028,polished)
      ring(-.064,1.238,-.147,.028,.0025,polished)
      break
    case 'ice':
      // Stop bottles knocking together. Each spacer bears on the floor
      // between adjacent bottle centres, inside the front and rear rails.
      for(let j=0;j<8;j++){
        const x=-.594+j*.124
        box(x,.602,.38,.006,.079,.172,steel)
        rod([x,.641,.304],[x,.641,.463],.004,rubber)
      }
      for(const z of [-.257,.163])rod([-.694,.94,z],[-.066,.94,z],.0035,polished)
      for(const x of [-.695,-.065])rod([x,.94,-.257],[x,.94,.163],.0035,polished)
      for(const y of [.465,.56])ring(-.462,y,.002,.029,.003,rubber)
      tube(-.312,.447,.002,.034,.026,steel,8)
      break
    case 'prep':
      // Turned pan rims, interlocking tongs and two pump ferrules.
      for(let j=-1;j<=1;j++){
        const x=-.633+j*.282
        for(const s of sides){
          rod([x-.133,1.164,-.162+s*.196],[x+.133,1.164,-.162+s*.196],.003,polished)
          rod([x+s*.133,1.164,-.358],[x+s*.133,1.164,.034],.003,polished)
        }
      }
      for(const s of sides)for(let j=-2;j<=2;j++){
        box(-.266+.01*j,.968,.306+s*(.036+.0016*j),.004,.021,.009,steel,-.16*s)
      }
      for(const [x,y] of [[-.03,1.278],[.926,1.343]]){
        grip(d,x,y,-.318,.049,.045,24,polished)
        ring(x,y-.025,-.318,.05,.003,rubber)
        ring(x,y+.133,-.206,.009,.002,polished, 'y',16)
      }
      break
    case 'draft': {
      const r=academy==='beer'?.184:['carbonated','kombucha'].includes(academy)?.121:.146
      // Rolled keg chimes, coupler seal and hose clips. The side pressure
      // gauge is distinct from both the valve lever and the product line.
      for(const y of [.194,.531,.621])ring(-.318,y,.047,r-.001,.004,polished)
      ring(-.318,.686,.047,.035,.003,rubber)
      ring(-.429,.749,.084,.038,.0035,polished,'z')
      disc(-.429,.749,.089,.005,.003,steel,12)
      disc(-.429,.749,.091,.036,.001,glass(0xbad4ce))
      for(const y of [.44,.674])for(const x of [-.09,-.006]){
        ring(x,y-.012,.125,.0155,.002,polished,'y',16)
        ring(x,y+.012,.125,.0155,.002,polished,'y',16)
      }
      rod([-.394,.718,.047],[-.374,.718,.047],.014,polished,6)
      break
    }
    case 'blend':
      ring(-.359,1.104,.319,.068,.003,polished,'z')
      for(let i=0;i<28;i++){
        const a=tau*i/28
        box(-.359+.051*Math.sin(a),1.104+.051*Math.cos(a),.329,.004,.003,.018,rubber,0,0,-a)
      }
      for(const s of sides)for(const t of sides)
        ring(-.359+.162*s,.943,.047+.19*t,.032,.002,rubber)
      for(const z of [-.203,-.219,-.235])ring(-.359,1.034,z,.013,.003,rubber,'z',16)
      break
    case 'milk':
      // Peripheral openings flanking the sprung star, outside its travel.
      for(const s of sides){
        box(.194+s*.109,1.036,.083,.006,.005,.218,polished)
        for(let i=-6;i<=6;i++)box(.194+s*.095,1.039,.083+.013*i,.013,.002,.004,steel)
      }
      for(const r of [.088,.075])ring(.194,1.045,.083,r,.0017,polished)
      break
    case 'brew':
      ring(-.211,1.263,.12,.022,.002,polished)
      disc(-.211,1.304,academy==='tea'?.011:.036,.027,.012,steel,8)
      if(academy==='tea'){
        ring(-.211,1.371,-.116,.126,.004,brass)
        ring(-.211,1.434,-.116,.103,.003,brass)
      } else {
        for(let i=0;i<8;i++){
          const z=-.228+.028*i
          box(-.211,1.478,z,.181,.002,.009,rubber)
          rod([-.302,1.48,z-.004],[-.12,1.48,z-.004],.002,steel,6)
        }
      }
      break
    case 'grind':
      // Readable index around the collar, clear of the exposed burrs.
      grip(d,-.064,1.427,-.049,.101,.016,52,steel)
      for(let i=-10;i<=10;i++){
        const a=i*.117
        box(-.064+.105*Math.sin(a),1.336,-.049+.105*Math.cos(a),.0017,i%5?.007:.016,.006,rubber,a)
      }
      ring(-.064,1.254,.138,.024,.0018,polished)
      break
    case 'espresso':
      for(const s of sides){
        const x=s*.126
        ring(x,1.283,.174,.052,.003,rubber)
        ring(x,1.307,.174,.061,.002,polished)
        for(let i=-2;i<=2;i++)ring(x+.028*i,1.375,.247,.0095,.0014,polished,'z',16)
        for(let i=0;i<16;i++){
          const a=tau*i/16
          rod([.294*s+.025*Math.sin(a),1.374+.025*Math.cos(a),.241],[.294*s+.025*Math.sin(a),1.374+.025*Math.cos(a),.263],.002,rubber,6)
        }
      }
      ring(0,1.372,.253,.034,.002,polished,'z')
      tube(.294,1.314,.13,.016,.016,steel,6)
      tube(-.369,1.218,.193,.013,.022,steel,8)
      break
    case 'infusion':
      infusionFruit(d,academy)
      // Rolled lip around the basket opening and sealed tap bulkhead.
      ring(-.091,1.591,-.051,.121,.003,polished)
      ring(-.091,1.232,-.051,.136,.003,polished)
      ring(-.091,1.271,.08,.031,.003,rubber,'z')
      disc(-.091,1.271,.095,.022,.013,steel,6)
      ring(-.091,1.231,.169,.011,.002,polished)
      ring(-.091,1.29,.169,.018,.002,polished)
      break
    case 'wine':
      // The cut facets are within the outer 2 mm of the decanter bowl.
      for(let i=0;i<22;i++){
        const a=tau*i/22
        rod([.044+.061*Math.sin(a),.955,.058+.061*Math.cos(a)],
          [.044+.062*Math.sin(a),.981,.058+.062*Math.cos(a)],.0017,glass(0xd4eef5),6)
      }
      ring(.044,.94,.058,.053,.002,glass(0xd1edef))
      ring(.381,.944,.058,.006,.002,glass(0xd1edef))
      break
    case 'cellar':
      for(const s of sides){
        for(const y of [.22,.466,.712]){
          const x=s*.297
          for(const e of sides){
            disc(x+e*.094,y,.52,.017,.009,brass)
            ring(x+e*.094,y,.526,.011,.002,brass,'z',16)
            box(x,y+e*.083,.515,.481,.009,.009,wood(0x744226))
          }
        }
        for(const y of [.926,1.058,1.19,1.322,1.454,1.586])
          disc(.576*s,y,.009,.006,.005,wood(0x774729),12)
      }
      break
  }
}

function replaceProfile(T,object,profile,segments=40){
  const previous=object.geometry
  object.geometry=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),segments)
  previous.dispose()
}

function stout(d){
  const {T,root,model,metal,glass,ring,box,tube,disc,lathe}=d
  const nickel=metal(0xced7d6)
  // Perforated drip deck and a solid foot supporting the tapered pint.
  for(let i=-13;i<=13;i++)box(i*.054,1.116,.021,.028,.012,.76,nickel)
  ring(0,1.13,0,.165,.009,glass(0xb6dfe3))
  tube(0,1.131,0,.165,.019,glass(0xd9eeea))
  ring(0,1.86,0,.248,.005,glass(0xe6f5ee))
  // Removable nozzle with its threaded joint above the black tip.
  lathe(0,0,0,[[.03,1.984],[.039,1.984],[.046,2.016],[.065,2.047],[.065,2.084],[.048,2.097]],rubber)
  ring(0,2.074,0,.066,.004,nickel)
  ring(0,2.092,0,.058,.004,nickel)
  disc(0,2.244,-.283,.077,.062,nickel,6)
  tube(0,2.246,-.18,.071,.096,nickel)
  ring(0,2.295,-.18,.057,.007,rubber)
  const lever=root.children.find(o=>o.isGroup)
  if(lever){
    d.mount(lever)
    lathe(0,0,0,[[.04,.06],[.051,.077],[.056,.14],[.062,.33],[.052,.39],[.04,.411],[0,.415]],d.wood(0x5c3825))
    for(const y of [.074,.097,.38])ring(0,y,0,y<.38?.051:.054,.005,nickel)
    d.mount(root)
  }
  const body=hex=>root.children.find(o=>o.material?.color?.getHex()===hex)
  const beer=body(0x231714),head=body(0xe8dbb8),stream=body(0x47372b)
  if(!beer||!head||!stream)return
  // Keep the dark pour behind the glass and the foam matte. Its stock
  // material inherits a wood finish from the original countertop.
  beer.material.opacity=1
  beer.material.depthWrite=true
  beer.material.transparent=false
  stream.material.opacity=.91
  head.material.userData.surfaceFinish='satin'
  head.material.roughness=.78
  const bubbles=root.children.filter(o=>o.material===head.material&&o!==head)
  // The stock pour tapers in the opposite direction to the pint glass.
  // Match the glass slope, move only the top ring for a partial fill
  // and meet the moving liquid surface with the stream in both pours.
  beer.geometry.dispose()
  beer.geometry=new T.CylinderGeometry(.228,.16,.62,48)
  const p=beer.geometry.attributes.position, original=p.array.slice()
  const update=model.update
  model.update=(phase,time)=>{
    update(phase,time)
    const fill=beer.scale.y
    beer.visible=fill>.001
    const radius=.16+.068*fill, surface=1.14+.62*fill
    for(let i=0;i<p.count;i++)if(original[i*3+1]>0){
      p.setX(i,original[i*3]*radius/.228)
      p.setZ(i,original[i*3+2]*radius/.228)
    }
    p.needsUpdate=true
    for(let i=0;i<bubbles.length;i++){
      const bubble=bubbles[i]
      // Downward cascade at the wall as the pint settles.
      const h=.03+((3+i/bubbles.length-phase*2.8)%1)*.55*fill
      const r=.16+.068*h/.62
      bubble.position.set(r*Math.cos(i*2.4),1.14+h,r*Math.sin(i*2.4))
      bubble.scale.multiplyScalar(.55)
    }
    head.scale.x=head.scale.z=radius/.232
    head.position.y=surface+.034*head.scale.y
    stream.position.y=(2.04+surface)/2
    stream.scale.y=(2.04-surface)/.23
  }
}

function wax(d){
  const {T,root,model,box,metal,ring,disc,rod}=d
  const steel=metal(0xcad3d0)
  // Rolled stainless bath rim and a separate removable drip grate.
  for(const s of sides){
    box(-.65+s*.394,1.481,0,.041,.042,.834,steel)
    box(-.65,1.481,s*.394,.747,.042,.041,steel)
    rod([-.65+s*.373,1.501,-.373],[-.65+s*.373,1.501,.373],.004,steel)
    box(.65+s*.29,1.045,0,.02,.05,.6,steel)
    box(.65,1.045,s*.29,.56,.05,.02,steel)
  }
  box(.65,1.03,0,.56,.02,.56,rubber)
  for(let i=-7;i<=7;i++)box(.65+i*.037,1.052,0,.022,.024,.567,steel)
  // One-sided folded lifting ears for the inner pan.
  for(const s of sides){
    const x=-.65+s*.421
    box(x,1.423,0,.03,.05,.246,steel)
    for(const z of [-.098,.098])rod([x,1.42,z],[x+s*.08,1.42,z],.011,steel)
    rod([x+s*.08,1.42,-.105],[x+s*.08,1.42,.105],.016,rubber)
  }
  const b=root.children.find(o=>o.isGroup)
  if(!b)return
  const [body,neck,,label,seal,...runs]=b.children
  if(!body||!seal||runs.length!==7)return
  // Superellipse sections take a rounded rectangular flask into a round
  // neck. Drips are modelled along this same taper instead of passing
  // through a box shoulder and ending inside it.
  replaceProfile(T,body,[[0,-.64],[.153,-.64],[.17,-.634],[.176,-.614],[.176,-.175],[.171,-.146],[.152,-.116],[.102,-.083],[.084,-.061],[.084,-.014],[0,-.014]],64)
  body.position.y=0
  const p=body.geometry.attributes.position
  const round=v=>Math.sign(v)*Math.abs(v)**.43
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),pwr=T.MathUtils.smoothstep(-p.getY(i),.07,.173)
    if(!r)continue
    p.setX(i,T.MathUtils.lerp(x,r*round(x/r),pwr))
    p.setZ(i,T.MathUtils.lerp(z,.71*r*round(z/r),pwr))
  }
  body.geometry.computeVertexNormals()
  neck.position.y=.029
  neck.scale.y=.72
  label.position.z=.126
  label.scale.x=.86
  label.visible=false
  d.mount(b)
  box(0,-.354,.127,.224,.273,.006,0xffefc8)
  for(const s of sides){
    box(0,-.354+s*.117,.131,.19,.005,.002,0x8b4c2d)
    box(s*.095,-.354,.131,.005,.234,.002,0x8b4c2d)
  }
  disc(0,-.31,.132,.048,.004,0x9e2520)
  ring(0,-.31,.135,.037,.003,metal(0xce9d49),'z')
  for(const [y,width] of [[-.391,.142],[-.413,.114],[-.438,.061]])
    box(0,y,.131,width,.008,.002,0x673621)
  d.mount(root)
  replaceProfile(T,seal,[[.083,-.111],[.093,-.109],[.098,-.088],[.095,-.054],[.096,.016],[.1,.037],[.099,.093],[.091,.104],[0,.105]])
  runs.forEach((run,i)=>{
    const a=i*tau/7
    run.position.set(.09*Math.sin(a),-.043,.09*Math.cos(a))
    const end=.059+.042*(i%3)
    replaceProfile(T,run,[[0,-end],[.009,-end+.004],[.012,-end+.012],[.008,-end+.027],[.011,-.012],[.017,.004],[.011,.015],[0,.016]],14)
    const pos=run.geometry.attributes.position
    for(let j=0;j<pos.count;j++){
      const q=T.MathUtils.smoothstep(-pos.getY(j),.017,.113)
      pos.setX(j,pos.getX(j)+q*(.178*round(Math.sin(a))-run.position.x))
      pos.setZ(j,pos.getZ(j)+q*(.125*round(Math.cos(a))-run.position.z))
    }
    run.geometry.computeVertexNormals()
  })
  const update=model.update
  model.update=(phase,time)=>{
    update(phase,time)
    // Let the bottle sit on the grate at both ends. Lift it before
    // inverting, dip the whole waxed portion and let the runs form on return.
    const lift=T.MathUtils.smoothstep(phase,0,.09)-T.MathUtils.smoothstep(phase,.94,1)
    b.position.y-=.296*(1-lift)
    b.position.y-=.128*(T.MathUtils.smoothstep(phase,.31,.47)-T.MathUtils.smoothstep(phase,.52,.67))
    for(const run of runs){
      run.visible=phase>.79
      run.scale.setScalar(Math.max(.001,T.MathUtils.smoothstep(phase,.79,.96)))
    }
  }
}

// Rebuild the inner wall and the visible liquid from the same radial
// section. This keeps a glass thickness between the meniscus and the air.
function flightGlass(d,sample,academy,i){
  const {T,glass,ring,lathe,tube,ball,metal}=d
  const x=sample.position.x,z=.35,y=1.214
  const stem=academy==='wine'||academy==='spirits'
  const cup=['coffee','regional','tea'].includes(academy)
  const jar=academy==='kombucha'||academy==='fermented'
  const lager=academy==='beer'
  const wall=cup?.013:.007
  const foot=stem?.23:0
  const side=stem ?
    [[.018,0],[.036,.008],[.087,.024],[.126,.055],[.157,.109],[.166,.151],[.158,.208],[.149,.247],[.121,.332],[.113,.38]]:
    cup ? [[.109,0],[.127,.008],[.127,.022],[.158,.039],[.186,.065],[.198,.095],[.205,.133],[.21,.19]]:
    lager ? [[.108,0],[.127,.013],[.127,.025],[.09,.079],[.099,.159],[.136,.32],[.169,.462],[.17,.5063],[.16,.565],[.146,.61]]:
    jar ? [[.112,0],[.142,.016],[.146,.035],[.146,.364],[.146,.429],[.141,.449],[.124,.467],[.124,.52]]:
          [[.099,0],[.109,.009],[.111,.026],[.137,.364],[.147,.52]]
  const surface=cup?.133:stem?.247:lager?.5063:.364
  const inner=side.slice(2).map(([r,h])=>[r-wall,h+foot])
  const shell=[[0,foot],...side.map(([r,h])=>[r,h+foot]),...inner.slice().reverse(),[0,inner[0][1]]]
  const fill=inner.filter(([,h])=>h<=foot+surface).map(([r,h])=>[r-.001,h])
  const [r,h]=fill[fill.length-1]
  const [vessel,drink]=sample.children.filter(o=>o.geometry?.type==='LatheGeometry')
  replaceProfile(T,vessel,shell)
  replaceProfile(T,drink,[[0,fill[0][1]+.001],...fill,[r-.004,h+.001],[r-.009,h-.002],[0,h-.002]])
  if(['water','carbonated','kombucha','wine','spirits'].includes(academy)){
    drink.material.transparent=true
    const clear=academy==='water'||(academy==='carbonated'&&i<2)||(academy==='spirits'&&i===0)
    drink.material.opacity=clear?.48:.86
    drink.material.depthWrite=false
    drink.material.roughness=.16
    drink.renderOrder=1
    vessel.renderOrder=2
    if(clear)drink.material.color.setHex(0x9fc6ce)
    ring(x,y+h,z,r-.003,.0026,clear?0xd9efe9:glass(0xffefdb))
  }
  const rim=sample.children.find(o=>o.geometry?.type==='TorusGeometry')
  const scale=(side[side.length-1][0]-.004)/rim.geometry.parameters.radius
  rim.scale.set(scale,scale,1)
  if(stem){
    lathe(x,y,z,[[.147,.013],[.145,.023],[.083,.028],[.032,.041],[.018,.067]],glass(0xc9e2eb))
    ring(x,y+.017,z,.15,.004,glass(0xe3f8f5))
  }else if(cup){
    ring(x,y+.015,z,.126,.005,0xebdfc0)
    ring(x,y+.153,z,.207,.003,academy==='tea'?0x2b7271:academy==='coffee'?0x244368:0x965829)
  }else if(jar){
    ring(x,y+.475,z,.125,.005,glass(0xc7daf2))
    ring(x,y+.496,z,.127,.005,glass(0xc7daf2))
    tube(x,y+.531,z,.16,.033,metal(0xcdb788))
    grip(d,x,y+.531,z,.16,.026,32,metal(0xc6af84))
  }else if(lager){
    const head=sample.children.find(o=>o.geometry?.type==='CylinderGeometry')
    replaceProfile(T,head,[[0,-.023],[.161,-.023],[.16,-.012],[.154,.015],[.151,.025],[.123,.027],[0,.029]])
    for(let j=0;j<20;j++){
      const a=j*2.4,rad=.029*Math.sqrt(j),u=.004+(j%5)*.0009
      ball(x+rad*Math.sin(a),y+.556,z+rad*Math.cos(a),u,u*.5,u,j%2?0xf8e1b3:0xe5cfaa,7)
    }
  }else ring(x,y+.013,z,.109,.004,glass(0xd7e9dd))
  if(academy==='water'&&i===2)for(let j=0;j<30;j++){
    const a=j*2.4,r=.088+.016*Math.sin(j),u=.003+j%5*.0013
    ball(x+r*Math.sin(a),y+.045+j*.0103,z+r*Math.cos(a),u,u,u,glass(0xf3fbfc),7)
  }
}

// Replace the stock spheres with specimens that can actually be
// distinguished when the student rotates the table to its reverse side.
const specimens={
  water:['stone','stone','quartz'], juice:['orange','apple','berry'], milk:['oat','almond','notes'],
  wine:['grape','grape','oak'], beer:['malt','malt','hops'], spirits:['juniper','peel','oak'],
  tea:['leaf','rolled','leaf'], coffee:['bean','bean','bean'], kombucha:['leaf','ginger','leaf'],
  health:['leaf','roots','notes'], protein:['pea','oat','powder'], energy:['orange','berry','notes'],
  carbonated:['peel','leaf','notes'], fermented:['oat','powder','notes'], regional:['chufa','chufa','notes']
}
function citrus(d,x,y,z){
  const fruit=fruitDisplay(d.T,d.root)
  fruit('orange',x-.123,y+.111,z-.036,.118,.19,.47)
  fruit('orangeWheel',x+.125,y+.0133,z+.056,.116,0,.32)
}
function cone(d,x,y,z){
  // Individual overlapping papery bracts in offset ranks.
  d.ball(x,y+.073,z,.046,.071,.046,0x889a36,9)
  for(let level=0;level<5;level++){
    const r=[.019,.036,.042,.039,.025][level]
    for(let i=0;i<6;i++){
      const a=tau*(i+.5*level)/6
      d.ball(x+r*Math.sin(a),y+.026+.025*level,z+r*Math.cos(a),.023,.034,.009,
        [0xaabe4b,0x89a63a,0x637f37,0x7c972f][(i+level)%4],7,a,-.42)
    }
  }
  d.rod([x,y+.137,z],[x+.012,y+.166,z],.006,0x829238,6)
}

function specimen(d,academy,i){
  const x=-1.42+i*1.03,z=-.48,kind=specimens[academy][i]
  const {root,ball,box,rod,ring,metal,wood,glass}=d
  const jar=academy==='spirits'||academy==='beer',y=jar?1.16:1.228
  let base
  for(const piece of root.children){
    if(piece.geometry?.type!=='SphereGeometry'||Math.abs(piece.position.x-x)>.31||
       Math.abs(piece.position.z-z)>.21||piece.position.y>1.6)continue
    if(piece.material.color.getHex()===0xc8d2cf)continue // cupping spoons
    base=piece.material.color.getHex()
    piece.visible=false
  }
  if(jar){
    d.tube(x,1.154,z,.183,.014,glass(0xb8e5e1))
    ring(x,1.161,z,.186,.008,glass(0xdbf6f9))
    ring(x,1.737,z,.195,.008,metal(0xc5984f))
    grip(d,x,1.76,z,.21,.039,32,metal(0xb48640))
  }else{
    const edge=academy==='coffee'?0x39647e:0xe4d8c8
    for(const s of sides){
      box(x+s*.306,y-.003,z,.036,.064,.521,edge)
      box(x,y-.003,z+s*.239,.579,.064,.041,edge)
    }
  }
  switch(kind){
    case 'hops':
      for(let j=0;j<3;j++)for(let k=-1;k<=1;k++)
        cone(d,x+.105*k,y+j*.147,z+(k===0?.044:-.036)*(j%2?1:-1))
      break
    case 'orange': citrus(d,x,y,z);break
    case 'apple':
      d.lathe(x,y,z,[[0,.021],[.055,0],[.094,.018],[.128,.076],[.142,.14],[.133,.195],[.1,.226],[.064,.233],[0,.202]],0x9baf4e,26)
      rod([x,y+.205,z],[x+.021,y+.283,z],.008,wood(0x78472c))
      ball(x-.034,y+.262,z,.056,.008,.023,0x59822d,10,.21,0,-.16)
      break
    case 'peel':
      for(let j=0;j<(jar?5:2);j++){
        const u=x+(jar?0:(j-.5)*.228),r=jar?.112:.079
        const path=Array.from({length:18},(_,k)=>{
          const a=k*.47+j
          return [u+r*Math.sin(a),y+.019+.004*k+(jar?j*.077:0),z+r*Math.cos(a)]
        })
        d.pipe(path,.02,0xe4a527,25,7)
        d.pipe(path.map(([a,b,c])=>[a,b+.012,c]),.011,0xffe2ad,25,6)
      }
      break
    case 'oak':
      for(let j=0;j<(jar?6:5);j++){
        const a=j*2.4,r=jar?.119:.091
        if(jar)box(x+r*Math.sin(a),y+.179+.008*j,z+r*Math.cos(a),.082,.358+.016*j,.04,wood(j%2?0x8c5324:0xc08952),a)
        else box(x+(j-2)*.084,y+.018,z,.074,.036,.32,wood(j%2?0xaa652d:0xb8885c),.17)
      }
      break
    case 'malt':
      // Dense core hidden behind a layer of individual husks.
      d.tube(x,y+.163,z,.143,.326,base)
      for(let j=0;j<9;j++)for(let k=0;k<15;k++){
        const a=tau*(k+.43*j)/15
        ball(x+.158*Math.sin(a),y+.021+j*.038,z+.158*Math.cos(a),.039,.022,.019,
          k%3?base:i?0x402a1f:0xc5a668,7,a,0,Math.sin(a*2+j)*.49)
      }
      for(let j=0;j<22;j++){
        const a=j*2.4,r=.029*Math.sqrt(j)
        ball(x+r*Math.sin(a),y+.339,z+r*Math.cos(a),.04,.021,.019,base,7,a)
      }
      break
    case 'notes':
      for(let j=0;j<3;j++)box(x,y+.006+j*.007,z,.426,.006,.316,ivory,.025*j)
      box(x,y+.024,z-.094,.344,.002,.022,0x355445,.05)
      for(let j=0;j<6;j++)box(x-.023*(j%3),y+.024,z-.045+.031*j,.314-.046*(j%3),.002,.006,0x86705b,.05)
      break
    case 'powder':
      d.lathe(x,y,z,[[.181,-.003],[.15,.021],[.109,.071],[.062,.102],[.024,.112],[0,.115]],base,19)
      for(let j=0;j<48;j++){
        const a=j*2.4,r=.017+.16*j/48
        ball(x+r*Math.sin(a),y+.119-.68*r,z+r*Math.cos(a),.009,.006,.013,base,7,a)
      }
      break
    case 'grape': case 'berry': case 'juniper': case 'pea':{
      const r=jar?.041:kind==='grape'?.05:.043
      for(let j=0;j<(jar?99:31);j++){
        const level=Math.floor(j/(jar?19:18))
        const a=j*2.39996,u=(jar?.141:.198)*Math.sqrt((j%(jar?19:18)+.5)/(jar?19:18))
        const px=x+u*Math.cos(a),pz=z+u*Math.sin(a)*(jar?1:.77),py=y+r+level*r*1.62
        ball(px,py,pz,r,r,r,j%4?base:kind==='juniper'?0x384761:kind==='berry'?0x723357:base,8)
        if(kind==='juniper'||kind==='berry')ball(px,py+r*.93,pz,.009,.004,.012,0x322523,6)
      }
      if(kind==='grape')d.pipe([[x-.1,y+.12,z-.033],[x,y+.17,z],[x+.15,y+.19,z+.032]],.008,0x788138,10,6)
      break
    }
    case 'stone': case 'quartz':
      for(let j=0;j<8;j++){
        const a=j*2.4,r=.068*Math.sqrt(j),h=kind==='quartz'?.098+.02*(j%3):.042+.014*(j%3)
        const shape=kind==='quartz'?new d.T.OctahedronGeometry(1):new d.T.DodecahedronGeometry(1)
        d.mesh(shape.scale(.063,h,.057),x+r*Math.sin(a),y+h*.77,z+r*.8*Math.cos(a),base,a,.12,.2)
      }
      break
    case 'roots':case 'ginger':
      for(let j=0;j<3;j++){
        const v=x+(j-1)*.134
        ball(v,y+.042,z,.044,.045,.154,base,10,.26)
        for(const s of sides)ball(v+.035*s,y+.049,z-.049*s,.035,.037,.071,base,10,-.71)
      }
      break
    case 'leaf':case 'rolled':
      for(let j=0;j<32;j++){
        const a=j*2.4,r=.037*Math.sqrt(j)
        const px=x+r*Math.sin(a),pz=z+r*.74*Math.cos(a),py=y+.013+(j%3)*.009
        if(kind==='rolled')ball(px,py,pz,.029,.022,.035,base,8,a)
        else{
          ball(px,py,pz,.031,.008,.081,base,8,a,.17)
          rod([px-.072*Math.sin(a),py+.018,pz-.072*Math.cos(a)],[px+.072*Math.sin(a),py-.005,pz+.072*Math.cos(a)],.002,0x8c954d,5)
        }
      }
      break
    case 'bean':case 'chufa':case 'almond':case 'oat':
      for(let j=0;j<28;j++){
        const a=j*2.4,r=.041*Math.sqrt(j)
        const px=x+r*Math.sin(a),pz=z+r*.75*Math.cos(a),py=y+.02+(j%3)*.005
        if(kind==='bean'){
          for(const s of sides)ball(px+s*.014*Math.cos(a),py,pz-s*.014*Math.sin(a),.018,.024,.045,base,9,a,0,.17*s)
        }else if(kind==='chufa'){
          ball(px,py,pz,.036,.034,.046,base,9,a)
          for(const s of sides)ball(px+.014*s*Math.sin(a),py,pz+.014*s*Math.cos(a),.038,.035,.016,base,8,a)
        }else if(kind==='almond'){
          ball(px,py,pz,.029,.022,.056,base,9,a)
          rod([px-.042*Math.sin(a),py+.016,pz-.042*Math.cos(a)],[px+.042*Math.sin(a),py+.016,pz+.042*Math.cos(a)],.003,0x965124,5)
        }else ball(px,py-.013,pz,.028,.009,.044,j%3?base:0xdac391,8,a)
      }
      break
  }
}

// Mount every card and the front title where the existing labels sit.
// The gauges, boards and samples have their own original animation cues.
function tasting(d,academy){
  const {root,T,model,box,tube,rod,disc,ring,lathe,metal,wood,glass}=d
  const brass=metal(0xcca360),steel=metal(0xccccbd),oak=wood(0x87512c)
  box(0,.78,.995,3.72,.303,.042,oak)
  for(const s of sides){
    box(0,.78+.128*s,1.016,3.65,.012,.007,brass)
    box(1.835*s,.827,.971,.034,.239,.031,brass)
    for(const z of [-.75,.75]){
      tube(s*1.88,.91,z,.091,.084,brass)
      tube(s*1.88,.038,z,.075,.053,brass)
      tube(s*1.88,.01,z,.079,.02,rubber)
    }
    rod([s*1.88,.904,.897],[s*1.88,.904,-.778],.021,oak)
    rod([s*1.88,.86,.75],[s*1.829,.86,.98],.022,brass)
  }
  const flight=root.children.filter(p=>p.name.startsWith('sample-'))
  flight.forEach((sample,i)=>flightGlass(d,sample,academy,i))
  for(const card of root.children){
    if(card.geometry?.type!=='PlaneGeometry'||card.position.y<1)continue
    const {x,y,z}=card.position,width=card.geometry.parameters.width,pitch=card.rotation.x
    box(x,y+.009*Math.sin(pitch),z-.009*Math.cos(pitch),width+.016,.154,.012,brass,0,pitch)
    box(x,1.16,z-.008,width+.02,.025,.093,oak)
    if(z<0)box(x,1.21,z-.012,.042,.113,.023,brass)
  }
  for(let i=0;i<3;i++)specimen(d,academy,i)
  // Pair each comparison with a supported, recognisable reference piece.
  const x=1.64,z=-.46
  box(x,1.153,z,.764,.016,.644,oak)
  switch(academy){
    case 'spirits':
      // A pot still profile with swan neck leading into the condenser.
      for(const piece of root.children.find(g=>g.position.x===x&&g.isGroup).children)
        piece.visible=false
      lathe(x,0,z,[[.14,1.16],[.172,1.187],[.192,1.246],[.2,1.329],[.183,1.383],[.134,1.426],[.082,1.479],[.057,1.576],[.045,1.713],[.038,1.75]],metal(0xce7d4e))
      ring(x,1.33,z,.2,.009,brass)
      ring(x,1.482,z,.082,.007,brass)
      d.pipe([[x,1.71,z],[x+.01,1.767,z],[x+.061,1.797,z],[x+.252,1.726,z],[x+.29,1.691,z],[x+.29,1.565,z]],.036,metal(0xce7d4e))
      tube(x+.29,1.381,z,.08,.442,steel)
      for(const y of [1.18,1.582])ring(x+.29,y,z,.082,.008,brass)
      disc(x,1.337,z+.199,.05,.017,brass)
      disc(x,1.337,z+.209,.04,.007,0x234745)
      break
    case 'beer': case 'carbonated':
      ring(x,1.21,z,.2,.006,brass)
      disc(x,1.825,z+.141,.064,.12,brass,10)
      rod([x,1.812,z+.17],[x+.08,1.812,z+.17],.025,steel)
      tube(x,1.778,z+.22,.034,.085,steel)
      ring(x,1.742,z+.22,.033,.004,brass)
      for(let j=-4;j<=4;j++)box(x+.038*j,1.17,z+.246,.018,.021,.138,steel)
      break
    case 'kombucha': case 'fermented':
      for(const s of sides){
        ring(x+s*.22,1.48,z,.055,.015,0xa8784b,'z')
        ring(x,1.273+s*.012,z,.21,.004,0x68432b)
      }
      break
    case 'energy': case 'protein':
      grip(d,x,1.765,z,.18,.061,34,rubber)
      ring(x,1.184,z,.17,.008,steel)
      ring(x,1.726,z,.171,.006,steel)
      break
    case 'coffee': case 'milk': case 'tea': case 'regional':
      ring(x,1.547,z,.14,.007,brass)
      ring(x,1.175,z,.091,.013,brass)
      // Keep the spoons on a separate rest alongside the bean dishes.
      if(academy==='coffee'){
        for(const obj of root.children){
          if(obj.material?.color?.getHex()!==0xc8d2cf||obj.position.y<1.26||obj.position.y>1.267)continue
          obj.position.x+=.405
          obj.position.y=1.177
          obj.position.z+=.073
        }
        for(let j=0;j<3;j++)box(-.995+1.03*j,1.158,-.606,.135,.022,.483,0x335e6b)
        const rinse=root.children.find(o=>o.geometry?.type==='CylinderGeometry'&&o.position.x===1.8)
        replaceProfile(T,rinse,[[0,-.15],[.112,-.15],[.13,.15],[.119,.15],[.103,-.133],[0,-.133]])
        tube(1.8,1.165,.02,.114,.033,oak)
        tube(1.8,1.416,.02,.114,.004,glass(0x82bec6))
      }
      break
    case 'health':case 'juice':
      box(x,1.172,z,.045,.047,.468,wood(0x76462e))
      box(x+.082,1.215,z+.076,.026,.005,.352,0x9c3c32,0,0,-.15)
      break
  }
  if(academy==='kombucha'||academy==='carbonated'){
    const bubbles=root.children.filter(o=>o.geometry?.type==='SphereGeometry'&&o.position.z>0)
    const update=model.update
    model.update=(phase,time)=>{
      update(phase,time)
      for(const bubble of bubbles)bubble.position.y=1.273+(bubble.position.y-1.304)*.789
    }
  }
}

export function detail(d,{family,model,academy}){
  if(family==='tasting')tasting(d,academy)
  else if(model==='nitrogenated-stout-pour')stout(d)
  else if(model==='hand-wax-dipping')wax(d)
  else service(d,model.replace(/^service-/,''),academy)
}
