// Measurements in centimetres in the TourPeople rest frame. Mix the lower
// face, midface and eye shapes independently of costume, pose and hairstyle.
// Breadth, lower-face length, jaw angle, chin width, chin projection,
// cheek width and malar projection. Keep the cranium above the hat brim fixed.
const outlines={
  round:    [1.055,.936,1.016, .96,.17,1.035,.88],
  heart:    [1.014,.964, .878, .81,.46,1.052,.73],
  oblong:   [ .929,1.052,.995,1.06,.53, .968,.48],
  square:   [1.041,.982,1.095,1.16,.61, .989,.57],
  oval:     [ .982,1.003,.959, .96,.34,1.006,.65],
  diamond:  [ .972,1.025,.906, .89,.64,1.075,1.01],
  broad:    [1.071,.958,1.056,1.12,.25,1.018,.83],
  tapered:  [ .962,.987, .872, .84,.29,1.004,.63],
  pear:     [1.002,1.015,1.092,1.01,.23, .949,.51],
  angular:  [ .975,1.036,1.042,1.13,.78,1.045,.97],
};
// Bridge projection, tip projection, wing span, length offset and tip radius
const noses={
  short:   [.77,.85, .97,-.36, .87],
  aquiline:[1.29,1.09,.91,.31, .92],
  straight:[1.11,.93, .88,.16, .83],
  rounded: [.92,1.18,1.13,-.09,1.22],
  broad:   [.72,.97,1.28, .09,1.12],
  lifted:  [.85,1.10,.91,-.28, .93],
  strong:  [1.13,1.19,1.17,.21,1.04],
  low:     [.69,.81,1.09,-.02, .93],
};
// Canthal tilt, lid opening, width, socket depth, brow height and arch
const eyes={
  open:     [.02,1.18,1.02, .31,.16,1.24],
  deep:     [-.06,.91, .97, .63,-.1, .79],
  almond:   [.23,.94,1.093, .36,.04,1.07],
  soft:     [-.31,1.05,1.02,.35,.11, .85],
  hooded:   [-.09,.81,1.01, .54,-.1, .43],
  lifted:   [.36,1.04, .94, .43,.09,1.45],
  level:    [-.2,.95, .915, .29,.06, .46],
  arched:   [.09,1.08, .98, .48,.24,1.51],
};
// Age, facial outline, nose, eyes, mouth width, lip volume, corner height.
// A person's internal name is persistent across rebuilds and language changes.
const cast={
  'Stall chef':             [57,'square','strong','soft',1.15,.79,.65],
  'Water student':          [21,'round','lifted','almond',1.07,1.19,.34],
  'Terrace server':         [33,'diamond','low','open',.95,1.16,.7],
  'Dinner guest':           [44,'oblong','straight','hooded',.91,.95,.26],
  'Field notes':            [28,'pear','lifted','deep',.93,.91,.42],
  'Brewing student':        [23,'tapered','strong','soft',1.19,.83,.18],
  'Orchard student':        [22,'angular','short','level',.93,1.28,.65],
  'Health student':         [24,'broad','low','almond',1.04,1.24,.6],
  'On break':               [34,'heart','aquiline','arched',1.06,.9,.32],
  'Reading a map':          [31,'oblong','broad','lifted',.94,1.28,.2],
  'Riverside walk':         [19,'round','short','level',.86,.85,.48],
  'Bridge walk':            [23,'diamond','straight','open',1.01,1.06,.53],
  'Coffee break':           [26,'square','rounded','almond',1.11,1.18,.11],
  'Tea break':              [21,'oval','lifted','soft',1.08,.86,.71],
  'Cask walk':              [28,'broad','short','hooded',.92,1.06,.25],
  'Orchard walk':           [37,'pear','strong','arched',.89,1.08,.26],
  'Campus walk':            [32,'oblong','low','level',1.17,1.21,.48],
  'Palm walk':              [26,'tapered','broad','open',1.03,.9,.59],
  'Pond walk':              [44,'angular','aquiline','deep',.88,.88,.22],
  'Lab walk':               [22,'heart','low','level',1.18,1.12,.36],
  'Café walk':              [35,'square','strong','lifted',1.04,.74,.24],
  'Market walk':            [25,'pear','short','soft',.93,.98,.58],
  'Orchard crossing':       [28,'oval','rounded','deep',1.16,1.06,.32],
  'Dining crossing':        [31,'oblong','lifted','almond',.84,1.25,.3],
  'Harvest class':          [20,'heart','straight','deep',.91,1.04,.58],
  'Quay walk':              [27,'broad','aquiline','level',.99,.87,.18],
  'Library walk':           [43,'diamond','rounded','hooded',1.13,.76,.27],
  'North quay':             [39,'tapered','straight','lifted',1.14,.93,.65],
  'Southwest crossing':     [24,'oval','broad','arched',.93,1.17,.63],
  'Southeast crossing':     [32,'round','aquiline','deep',1.11,.84,.15],
  'Compass walk':           [21,'angular','short','soft',.96,.88,.44],
  'Welcome guide':          [27,'heart','lifted','open',1.13,1.23,.78],
  'Riverside guide':        [46,'square','aquiline','deep',.99,.77,.62],
  'Compass guide':          [58,'broad','rounded','almond',1.16,1.02,.52],
  'Harvest picker':         [34,'oval','straight','soft',.92,1.19,.29],
  'Grape sorter':           [25,'diamond','short','lifted',1.02,1.11,.46],
  'Crush pad operator':     [41,'pear','strong','hooded',1.16,1.05,.27],
  'Fermentation lead':      [35,'angular','low','arched',1.05,1.09,.33],
  'Basket press operator':  [54,'oblong','rounded','level',.89,.85,.24],
  'Cellar hand':            [62,'round','broad','deep',1.18,.94,.48],
  'Cellar analyst':         [30,'tapered','strong','almond',.91,.83,.26],
  'Bottling operator':      [44,'square','short','hooded',.99,1.15,.16],
  'Mara':                   [29,'oblong','straight','open',1.15,1.11,.67],
  'Arlo':                   [50,'diamond','aquiline','soft',.86,.84,.27],
  'Sol':                    [23,'broad','short','lifted',.97,1.21,.49],
  'Inez':                   [48,'oval','strong','deep',1.12,.96,.09],
  'Tomas':                  [52,'angular','rounded','hooded',1.19,.77,.36],
  'Aline':                  [35,'pear','low','open',1.09,1.14,.44],
  'Ellis':                  [33,'heart','straight','almond',.85,1.01,.41],
  'Luca':                   [68,'square','rounded','soft',1.15,.85,.55],
  'Esme':                   [39,'tapered','lifted','level',.98,1.24,.7],
  'Coffee picker':          [38,'broad','low','deep',.96,1.28,.45],
  'Green coffee grader':    [56,'oblong','aquiline','hooded',.87,.82,.12],
  'Tea picker':             [27,'angular','broad','almond',1.19,1.18,.41],
  'Tea brewer':             [64,'round','straight','soft',1.07,.91,.56],
  'Cellar attendant':       [51,'diamond','rounded','lifted',.94,.78,.14],
  'Produce grader':         [21,'heart','short','level',1.13,1.17,.24],
  'Pulse grower':           [49,'square','broad','arched',.96,1.06,.2],
  'Seed grader':            [29,'pear','lifted','almond',1.08,.79,.63],
  'Juice operator':         [42,'broad','strong','hooded',.89,1.11,.27],
  'Ingredient technician':  [38,'oval','low','soft',.88,.94,.38],
  'Dispatch packer':        [26,'angular','lifted','open',1.14,1.17,.32],
  'Orchard grader':         [55,'diamond','aquiline','almond',.99,.84,.12],
  'Cider taster':           [31,'round','strong','arched',1.01,1.12,.46],
  'Agua fresca maker':      [61,'pear','broad','level',1.08,.81,.57],
  'Quality analyst':        [43,'tapered','straight','deep',1.09,.88,.28],
  'Shipping clerk':         [24,'oval','short','open',.87,1.14,.39],
  'Receiving supervisor':   [59,'angular','straight','soft',.93,.86,.29],
  'Retail specialist':      [45,'oblong','strong','almond',1.04,.93,.64],
  'Beverage steward':       [37,'round','lifted','hooded',1.18,1.19,.69],
};
const irises=[0x77462a,0x466b65,0x492b22,0x956137,0x646d43,0x52352b,0x5a7684,0x362420];
export function identity(name) {
  const [age,outline,nasal,eye,mouth,lips,smile]=cast[name]??[29,'oval','short','open',1,1,.34];
  const [width,length,jaw,chinWidth,chin,cheek,malar]=outlines[outline];
  const [bridge,nose,flare,drop,bulb]=noses[nasal];
  const [slant,aperture,eyeWidth,recess,brow,arch]=eyes[eye];
  // Personal asymmetry & small offsets, repeatable on each detail level.
  let h=2166136261;
  for(const ch of name)h=Math.imul(h^ch.codePointAt(0),16777619);
  const u=()=>((h=(Math.imul(h,1664525)+1013904223)>>>0)/4294967296);
  const vary=range=>(2*u()-1)*range;
  return {name,age,outline,nasal,eye,width:width+vary(.013),length:length+vary(.01),
    jaw:jaw+vary(.025),chinWidth,chin:chin+vary(.13),cheek:cheek+vary(.012),malar,
    bridge:bridge+vary(.055),nose:nose+vary(.048),flare:flare+vary(.045),drop,bulb,
    spacing:vary(.245),aperture:aperture+vary(.055),eyeWidth,recess,slant:slant+vary(.08),
    brow,arch,weight:1+vary(.34),raised:vary(.175),iris:irises[Math.floor(u()*irises.length)],
    smile,mouth,lips,bow:1+vary(.53),lipBalance:vary(.24),corner:vary(.24),blink:4.39*u(),
    lipLine:vary(.155),dimple:smile>.48?.12+.12*u():0,cleft:u()<.3?.19:0};
}
