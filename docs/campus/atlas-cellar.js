// Map by station, since a number of animated benches serve more than one lesson.
const seguin={"label": "Seguin Moreau — From forest to product", "url": "https://www.seguin-moreau.fr/en/innovation/from-forest-to-product/"};
const saury={"label": "Saury — Stages of barrel making", "url": "https://www.saury.com/en/our-skills/the-stages-of-barrel-making/"};
const profiling={"label": "Independent Stave Company · Char, the heat-altered layer and barrel profiling", "url": "https://www.iscbarrels.com/barrel-profiling-part-i/"};
const glasgow={"label": "Glasgow Distillery · Cooper’s tools and stave repair", "url": "https://www.glasgowdistillery.com/the-distillery/latest-news/the-history-behind-shug-our-cooper"};
const uht={"label": "Tetra Pak · Long-life dairy products", "url": "https://dairyprocessinghandbook.tetrapak.com/chapter/long-life-dairy-products"};
const kentucky={"label": "University of Kentucky · Stave seasoning, leakage and evaporation", "url": "https://research.uky.edu/news/uk-project-improve-bourbon-barrel-manufacturing"};
const ph={"url": "https://www.oiv.int/standards/annex-a-methods-of-analysis-of-wines-and-musts/section-3-chemical-analysis/section-3-1-organic-compounds/section-3-1-3-acids/ph-%28type-i%29", "label": "OIV — pH"};
const acidity={"url": "https://www.oiv.int/standards/annex-a-methods-of-analysis-of-wines-and-musts/section-3-chemical-analysis/section-3-1-organic-compounds/section-3-1-3-acids/total-acidity-%28type-i%29", "label": "OIV — Total acidity"};
const so2={"url": "https://www.oiv.int/standards/annex-a-methods-of-analysis-of-wines-and-musts/section-3-chemical-analysis/section-3-2-non-organic-compounds/section-3-2-3-other-non-organic-compounds/total-sulfur-dioxide-%28titrimetry%29-%28type-ii%29", "label": "OIV — Total sulfur dioxide"};
const haze={"url": "https://www.oiv.int/standards/compendium-of-international-methods-of-wine-and-must-analysis/annex-a-methods-of-analysis-of-wines-and-musts/section-2-physical-analysis/wine-turbidity-%28type-iv%29", "label": "OIV — Wine turbidity"};
const blending={"url": "https://www.oiv.int/standards/international-code-of-oenological-practices/part-ii-oenological-treatments-and-practices/wines/blending-and-mixing-or-preparation-of-the-cuvee", "label": "OIV — Blending and mixing"};
const oxygen={label:'OIV — Oxygenation',url:'https://www.oiv.int/standards/international-code-of-oenological-practices/part-ii-oenological-treatments-and-practices/wines/oxygenation'};
const stoneware={label:'Clayver — Stoneware barrels for winemaking',url:'https://www.clayver.it/en/stoneware-barrels-for-winemaking/'};
const lessons={
  'water-case-store':["The rack receives a complete case. Each bottle is the primary package and the outer wrap or carton keeps those bottles together on the rollers."],
  'juice-cold-store':["Follow the cold-store curtain as it closes behind the case. Juice sold chilled and juice processed for shelf-stable storage can have very similar outer packaging."],
  'milk-cold-store':["Two similar cartons can have different storage requirements. Aseptic packaging lets unopened UHT milk travel at ambient temperature, while this lane holds chilled milk.",uht],
  'oak-library':["Turn a board and compare the heated face with the end grain. A barrel study comparing three oak species found differences in the volatile compounds and ellagitannins released into wine."],
  'log-splitting':["Seguin Moreau splits French oak along its fibres. A straight saw cut across sloping grain could leave paths for wine to seep through a finished stave."],
  'seasoning-yard':["Rain can reach the oak through the open courses of this stack. At Seguin Moreau, sprinklers supplement rainfall because water running over the wood changes its chemistry during seasoning.",seguin],
  'stave-jointer':["The edges narrow towards both ends of the stave. The wider middle fits the greater circumference at the barrel’s belly as the neighbouring edges meet.",seguin],
  'stave-hollowing':["The drawknife follows the inside face. Saury distinguishes this shallow hollow, which helps the stave bend, from the outward curve planed on the back."],
  'barrel-raising':["Only one end of the stave crown fits tightly in the raising hoop. The free ends flare until the bending stage draws them together.",seguin],
  'bending-capstan':["Look at the cable where it leaves the drum. Winding shortens the loop around the flared staves and draws them inward while the heel hoop holds the opposite end."],
  'steam-bending':["Steam makes the oak pliable. Independent Stave Company uses a steam tunnel for this step and temporary hoops to hold the developing curve."],
  'water-bending':["The cradle carries the whole raised shell. At Saury, immersion softens the oak before bending and also removes some water-soluble compounds."],
  'toast-brazier':["Saury fuels its braziers with oak offcuts and turns the barrels for an even toast, keeping the flame clear of the inner faces.",saury],
  'toast-monitor':["Read the trace across its full width. A peak reading loses the duration of heating, and both time and temperature shape the aromatic compounds formed in the oak."],
  'croze-tool':["Three cuts sit close together at a barrel end. The chime is the bevel, the howel is the hollow below it and the croze is the narrow seat for the head."],
  'head-fitting':["The head is a panel of joined boards. Its bevelled perimeter gives the whole panel a narrow edge that seats in the croze."],
  'hoop-driver':["The hammer strikes the driver, whose foot sits on the hoop edge. As the hoop advances towards the wider belly, it squeezes the staves together.",glasgow],
  'barrel-leak-test':["A new barrel can look tight while a joint still leaks. Saury checks the assembled vessel with water and air pressure before finishing.",saury],
  'rotating-barrel-washer':["The lance enters through the bung hole. A turning nozzle reaches beyond the small opening while loosened deposits drain back around the shaft."],
  'barrel-steam':["The union and tray play different roles. Steam delivers heat to the wood and the tray collects condensate, while existing deposits require separate cleaning."],
  'cooper-repair':["A replacement stave has to meet its neighbours along both edges and line up with the groove that holds the head. A poor fit can leave a leak at either joint."],
  'empty-dry-storage':["With the bung opening down, this rack lets residual water drain. The empty wood can shrink during dry storage and joints may open."],
  'empty-wet-storage':["The liquid in the sectioned cask is a holding solution. Wet storage helps the staves stay swollen and adds the need to monitor the solution itself."],
  'wine-thief':["The wine thief acts like a straw with its top covered. Admitting air above the trapped column allows the wine to drain into the sample glass."],
  'oak-alternatives':["Both broad faces of a suspended stave can touch wine. In a barrel only the inner face normally touches the liquid, so equal masses of oak can present different contact areas."],
  'wine-ph-bench':["A single probe body can house two electrodes. The meter compares a pH-sensitive potential with the stable potential of a reference electrode.",ph],
  'wine-ta-titrator':["The OIV method defines its endpoint at pH 7 and excludes dissolved carbon dioxide. The volume delivered from the burette only has meaning alongside the endpoint used.",acidity],
  'wine-so2-analysis':["Follow the gas line to the absorber. Hydrogen peroxide converts the collected sulfur dioxide to sulfuric acid, which the titration measures indirectly.",so2],
  'wine-alcohol-density':["Dissolved sugar and ethanol both affect the density cell. A separate near-infrared measurement lets a combined analyser distinguish the contribution of alcohol."],
  'wine-enzymatic-analysis':["In Megazyme’s glucose and fructose test the signal is an increase in absorbance at 340 nm. That ultraviolet beam is invisible, so the gold line traces its path through the cuvette."],
  'wine-yeast-counting':["The turret carries several objectives while the eyepieces stay fixed. The fine grid belongs to the chamber on the slide, so it stays in place when the magnification changes."],
  'wine-turbidity':["The side detector collects scattered light at an angle to the incoming beam. Different instrument geometries can give different turbidity readings for the same wine.",haze],
  'wine-heat-stability':["Compare the heated vial with its unheated partner. The extra haze after cooling is the useful signal because both samples may have started slightly cloudy."],
  'wine-cold-stability-test':["Potassium bitartrate crystals take charged ions out of solution as they grow. The probe detects the resulting drop in conductivity, which also depends on temperature."],
  'wine-peristaltic-transfer':["Follow the flexible hose past the rotor. The rollers press from outside, leaving the hose wall as the only pump element that touches the wine."],
  'wine-plate-temperature-control':["The four ports feed alternating gaps between the corrugated plates. Each thin plate separates the liquids while conducting heat between them."],
  'wine-centrifugal-clarification':["Each conical disc shortens the distance a suspended particle must travel to reach a separating surface. Denser solids collect towards the rim of the spinning bowl."],
  'wine-depth-filtration':["A filter sheet captures particles at its face and within its thickness. Adsorption to the sheet material also contributes to wine polishing."],
  'wine-final-membrane':["The pleats pack a large membrane area inside a narrow housing. The separate panel represents an integrity check on the installed filter."],
  'wine-tank-cip':["A jet head turns about two axes, so successive passes trace different paths over the tank wall. The low outlet collects the returning liquid."],
  'wine-electrodialysis':["The thin layers alternate between membranes that pass positive ions and those that pass negative ions. This creates separate channels for the wine and the concentrate."],
  'wine-stainless-maturation':["Compare the lower fittings with Speidel’s FD tank. A racking outlet draws from above the bottom, while a separate bottom outlet allows the vessel to drain fully."],
  'wine-variable-capacity':["Trace the air line from the hand pump to the seal. The gauge measures the pressure in that inflatable hose around the lid’s edge.",1],
  'wine-concrete-egg':["Compare the continuous curve with Nomblot’s straight-sided tanks. The egg narrows at both ends, so a small change in liquid volume moves the surface farther near the neck than near the belly."],
  'wine-terracotta-amphora':["The three tiles show bare clay, wax and resin finishes. Compare these with Clayver’s dense stoneware, which can hold liquid without a separate lining.",stoneware],
  'wine-buried-qvevri':["Only the mouth breaks the floor line. UNESCO describes Georgian qvevri as egg-shaped earthenware vessels used below ground for fermentation, ageing and storage."],
  'wine-stoneware-maturation':["Clayver describes its stoneware as compact and mechanically strong. The pale sample beside this rounded vessel shows the ceramic itself all the way through the wall."],
  'wine-lees-stirring':["The bent end of the rod reaches across the sediment at the base. Stirring lifts the lees into the wine and gravity gradually draws them down again."],
  'wine-controlled-oxygenation':["The diffuser splits the gas into tiny bubbles while the controller meters the supply. The OIV defines micro-oxygenation by a rate low enough to avoid oxygen building up in the wine.",oxygen],
  'oak-fermentation-vat':["The hoops hold many narrow boards together to form one large vat. López de Heredia’s cellar houses 72 oak vats made from several sources of timber."],
  'fermentation-monitor':["The gauge and the history bars answer different questions. A series of density readings taken with temperature in mind shows changes that one sample alone cannot reveal."],
  'cleaning-cart':["Trace the pipe from the low pump to the high return. A circulation cart sends liquid through connected equipment and collects it again, making the pipework part of the cleaning circuit."],
  'malolactic-vessel':["The sample glass beside the tank represents a chemical check. Measuring the change in malic acid distinguishes progress from the movement of liquid through the return line."],
  'blending-bench':["Each glass can hold the same total volume with different proportions of the source wines. This lets the taster compare trial blends side by side before committing the full lots.",blending],
  'labelling-line':["Watch the reel and conveyor together. On a pressure-sensitive labeller the backing web turns sharply at the dispensing edge and the label continues towards the bottle."],
  'bottle-vault':["The horizontal rack holds wine after it leaves the barrel. López de Heredia distinguishes this period of bottle development from the preceding period of ageing in oak."],
  'copper-forming':["The stake supports a small patch of sheet as the hammer forms a broader curve. Forsyths still uses hand hammering to shape copper pot stills."],
  'cask-char':["Char is only the innermost dark layer of the witness stave. Heat changes the oak farther beneath the surface too, creating the reddish zone behind the char.",profiling],
  'hoop-riveting':["Glasgow Distillery’s cooper calls this anvil a study. It supports one end of the rivet while the other end spreads to lock the overlapping hoop strip."],
  'cask-croze':["The croze block follows the cask rim as a guide. Its cutter leaves a continuous seat across separate staves so the head can fit evenly."],
  'cask-stave-repair':["A used cask can leak through a pinhole or faulty grain in one stave even with tight hoops. Replacing the board addresses a different fault from driving a loose hoop."],
  'rickhouse-entry-oak':["Compare the black inner edge with the thinner reddish band behind it. Charring carbonises the surface while heat also transforms the oak below it."],
  'rickhouse-climate':["Independent Stave Company compared barrels at matching rack positions on each floor. Average humidity fell as floor height increased in that particular warehouse."],
  'rickhouse-extraction':["A cask can hold liquid and still exchange gases. The stave wood, joints and bung all offer possible paths for oxygen into the barrel.",1],
  'rickhouse-evaporation':["A falling level records a loss of liquid. The location of a damp seam can help distinguish a leak from gradual evaporation through the barrel.",kentucky],
  'rickhouse-upper-climate':["The fifth floor stood out in Independent Stave Company’s study. It saw a larger temperature swing than the lower floors, a difference a single reading could miss."],
  'rickhouse-rotation':["Maker’s Mark moves barrels to cooler lower floors for gentler maturation. The highlighted barrel changes its address in the rack while its identity stays the same."],
  'tea-cold-store':["The rest position gives a sealed cold packet time to warm up. Opening it while cold can let moisture from the room condense on the leaves."],
  'cold-cellar':["A sealed bottle of raw kombucha can continue changing after packing. This is why the cold chain extends beyond the fan unit into distribution."],
  'herb-store':["The lid protects the dried botanicals against moisture while the shaded rack limits light exposure. Both features help preserve aroma."],
  'protein-dry-store':["A milk-protein powder can absorb moisture and cake. The sealed bag provides the moisture barrier while the rack carries the load."],
  'energy-store':["The rack moves a case as one unit. The cans inside are already individual sealed packages, and the outer pack holds them together for dispatch."],
  'starter-freezer':["The pull-out trays separate sealed lots even when the door is closed. A cabinet’s location code identifies a pack and its supplier label defines its storage conditions."],
  'kefir-cold-store':["The cooling fans move air around sealed kefir packs. The lot record follows those packs into chilled distribution after they leave the cabinet."],
  'dry-tuber-store':["The sacks hold cured chufa tubers. Chufas Bou describes a slow drying stage that develops their characteristic sweetness before the tubers reach storage."],
  'cold-store':["Spain’s horchata standard distinguishes fresh, pasteurised and UHT products. The fresh product needs a chilled route while unopened UHT horchata can travel at ambient temperature."],
};

export function study({station,sources}){
  const [note,ref=0]=lessons[station.id];
  return {note,source:typeof ref==='number'?sources[ref]:ref};
}

const {PI,sin,cos,sqrt}=Math;
const sides=[-1,1], tau=2*PI;
const slate=0x293538, rubber=0x202426, ivory=0xfff2d7;

export function detail(d,record){
  // The cooperage pin anchors can shear to follow animated tools.
  d.mount(d.root);
  const metals={steel:d.metal(0x9faead),dark:d.metal(0x4a575b),brass:d.metal(0xbb853d)};
  const pass={cooper:workshop,rickhouse:warehouse,lab:lab,cellar:process,maturation:ageing,'estate-extra':estate};
  pass[record.family](d,record,metals);
}

// Plate, packing ring, and matching halves of a sanitary union.
function union(d,x,y,z,r,c){
  d.tube(x,y,z,r*1.07,r*.28,rubber);
  for(const sign of sides)d.tube(x,y+sign*r*.22,z,r,r*.28,c);
  d.ring(x,y,z,r*1.07,r*.08,c);
  d.box(x+r*1.08,y,z,r*.34,r*.37,r*.3,c);
}

function cooling(d,{station,model},{steel,dark}){
  if(station.id==='starter-freezer'){
    // Heat-rejection fins behind the cabinet's lower vented chassis.
    d.box(0,.21,-.584,.7,.22,.022,dark);
    for(let i=-12;i<=12;i++)d.box(i*.026,.21,-.608,.008,.2,.038,steel);
    for(const s of sides)d.box(s*.328,.21,-.603,.024,.245,.05,steel);
    return;
  }
  if(model==='cold-store'){
    // A close wire guard in front of each independent fan. Stationary
    // radial braces remain clear of both blade sweeps and the curtains.
    for(const s of sides){
      const x=.274*s;
      for(const r of [.055,.095,.13,.164])d.ring(x,2.174,.218,r,.0038,steel,'z');
      for(let i=0;i<6;i++){
        const a=i*PI/3;
        d.rod([x+.043*cos(a),2.174+.043*sin(a),.22],[x+.184*cos(a),2.174+.184*sin(a),.208],.004,dark,6);
      }
      d.ring(x,2.174,.22,.044,.005,dark,'z');
    }
    return;
  }
  // Fork impact guards sit over the two exposed front posts.
  for(const s of sides){
    const x=1.147*s;
    d.box(x,.145,.23,.157,.257,.024,0xe4a43b);
    d.box(x,.138,.245,.125,.036,.008,slate);
    d.box(x,.04,.163,.181,.048,.223,dark);
    for(const sign of sides){
      d.box(x+.07*sign,.147,.17,.012,.25,.127,0xcd822a);
      d.tube(x+.06*sign,.07,.256,.009,.015,steel,6);
    }
  }
}

function workshop(d,rec,m){
  const {steel,dark,brass}=m;
  const id=rec.station.id,family=rec.item.exhibitFamily;
  if(family==='store-room')return cooling(d,rec,m);
  if(family==='cooper-tools'||family==='cooper-assembly'||family==='oak-yard'){
    // End grain on each of the seven planks, and pegs into both bearers.
    const bench={
      'oak-library':[.776,2.245,.82],'log-splitting':[.711,2.16,1.26],
      'stave-jointer':[.84,2.17,1.02],'stave-hollowing':[.84,2.17,1.02],
      'barrel-raising':[.208,1.961,1.29],'bending-capstan':[.168,2.218,1.41],
      'steam-bending':[.199,1.932,1.60],'water-bending':[.137,1.973,1.586],
      'head-fitting':[.269,1.71,1.484],'hoop-driver':[.206,1.556,1.511],
      'croze-tool':[.146,1.38,.956],'cask-croze':[.146,1.38,.956],
      'cooper-repair':[.187,1.54,1.388],'cask-stave-repair':[.187,1.54,1.388]
    }[id];
    if(bench){
      const [y,w,depth]=bench;
      for(const side of sides)for(let i=-3;i<=3;i++){
        const z=i*depth/7;
        d.tube(side*(w/2-.155),y,z,.012,.004,d.wood(0x855130),10);
        for(const a of [0,1,2]){
          const x=side*(w/2+.0006),h=y-.019-.015*a;
          const strip=depth/7*.41;
          d.pipe([[x,h,z-strip],[x,h-.007,z],[x,h+.005*sin(4*i),z+strip]],.0014,d.wood(0x82512d),6,4);
        }
      }
    }
    if(id==='oak-library'){
      // Fine radial rays are cross-grain features, separate from annual rings.
      for(let j=0;j<7;j++){
        const x=(j<4?j-1.5:j-5)*.49-.071,y=j<4?1.63:1.10;
        for(let i=0;i<16;i++){
          const a=i*2.4+j,b=.018+.04*(1+sin(5*a)),r=.111+.004*cos(a);
          d.rod([x+b*cos(a),y+b*sin(a),.0485],[x+r*cos(a),y+r*sin(a),.0485],.00095,0xeac388,5);
        }
      }
    }else if(id==='log-splitting'){
      for(const s of sides){
        d.tube(s*.751,.797,0,.036,.051,steel);
        d.ring(s*.751,.825,0,.031,.005,dark);
        for(const t of sides)d.box(.442*s,.762,.569*t,.092,.046,.017,dark);
      }
    }else if(id==='seasoning-yard'){
      for(const s of sides)for(const t of sides){
        d.box(s*.799,.289,t*.546,.098,.028,.098,dark);
        d.rod([s*.729,.13,t*.546],[s*.799,.324,t*.546],.017,steel);
      }
    }else if(id==='barrel-raising'||id==='bending-capstan'||id==='head-fitting'||id==='steam-bending'){
      // Index marks on the table rim give the eye a reference for the stave pitch.
      for(let i=0;i<24;i++){
        const a=i*tau/24;
        d.box(.3847*sin(a),bench[0]+.015,.3847*cos(a),.004,i%6?.016:.026,.003,brass,a);
      }
      if(id==='bending-capstan'){
        d.mount(d.root.getObjectByName("Winding drum")||d.root);
        d.pipe(Array.from({length:100},(_,i)=>[.098*sin(i*.363),-.126+.00133*i,.098*cos(i*.363)]),.0032,steel,127,4);
      }
    }else if(family==='cooper-tools'&&id.includes('croze')){
      d.mount(d.root.getObjectByName("Travelling croze")||d.root);
      for(const sign of sides)d.ring(sign*.095,.072,.268,.012,.002,brass);
      for(let i=0;i<8;i++)d.box(0,.085,.265+.012*i,i%4?.016:.033,.002,.002,0x653718);
    }else if(id==='cooper-repair'||id==='cask-stave-repair'){
      for(const sign of sides){
        d.tube(sign*.414,.271,-.156,.049,.033,steel,8);
        d.ring(sign*.414,.286,-.156,.036,.007,dark);
      }
    }else if(id==='hoop-driver'){
      d.mount(d.root.getObjectByName('Tool orbit')||d.root);
      for(let i=0;i<6;i++)d.ring(0,.927+i*.006,.62,.034,.002,steel);
    }else if(id==='water-bending'){
      for(let i=0;i<16;i++)d.box(-.835,.223+i*.022,.719,i%5?.035:.068,.003,.003,ivory);
    }else if(id==='stave-jointer'||id==='stave-hollowing'){
      // Curled oak shavings, outside the tool's moving envelope.
      for(let j=0;j<6;j++){
        const x=-.44+j*.13,z=.45+.022*sin(j*5),r=.013+.004*cos(j);
        const points=Array.from({length:18},(_,i)=>[x+i*.002,.84+r*(1-cos(i*.44)),z+r*sin(i*.44)]);
        d.pipe(points,.003,d.wood(0xe7b879),24,5);
      }
    }
    return;
  }
  if(family==='barrel-heat'){
    // Perforated steel apron and hearth ash pan under the gantry.
    d.box(0,.095,.794,.73,.074,.024,dark);
    for(let i=-11;i<=11;i++)d.box(i*.028,.097,.807,.014,.038,.004,rubber);
    for(const s of sides)d.disc(s*.346,.094,.81,.01,.011,steel,6);
  }else if(family==='cask-care'){
    if(rec.model==='barrel-storage'){
      for(const s of sides)for(const t of sides){
        d.rod([s*.883,.216,-.117+t*.375],[s*.883,.59,-.117],.018,steel);
        d.box(s*.883,.591,-.117,.089,.065,.11,dark);
      }
    }else{
      const sample=rec.model==='wine-thief',x=sample?-.293:0,b=sample?.066:.278;
      for(const s of sides)for(const t of sides){
        const cx=x+s*.372;
        d.rod([cx,b+.018,t*.023],[cx,b+.191,t*.178],.014,dark);
        d.box(cx,b+.193,t*.178,.066,.029,.067,steel);
      }
      if(!sample){
        const [x,y]=id==='barrel-leak-test'?[-.718,1.032]:id==='barrel-steam'?[.756,1.34]:[-.753,.983];
        d.ring(x,y,.118,.127,.005,steel,'z');
        d.disc(x,y,.122,.122,.003,d.glass(0xcbf1ef));
        for(let i=-7;i<7;i++){
          const a=(i+.5)*.294;
          d.box(x+.099*sin(a),y+.099*cos(a),.099,.0025,.007,.002,i>4?0x9a3429:slate,0,0,-a);
        }
        if(id!=='barrel-leak-test')union(d,x,.714,-.077,.038,id==='barrel-steam'?brass:steel);
      }
      if(id==='barrel-leak-test'){
        for(let i=0;i<13;i++)d.box(-.718,.529+.021*i,.125,i%4?.022:.038,.002,.002,slate);
      }
    }
  }else if(family==='wine-hall'){
    for(const s of sides){
      d.box(.679*s,.099,0,.119,.047,.149,dark);
      for(const t of sides)d.rod([.679*s,.081,.26*t],[.679*s,.376,0],.017,steel);
    }
  }else if(family==='copper-house'){
    // Scribed concentric wear marks on the front cheek of the forming stake.
    for(const radius of [.12,.16,.201]){
      const arc=Array.from({length:18},(_,i)=>[radius*cos(PI*i/17),.986+radius*sin(PI*i/17),.264]);
      d.pipe(arc,.0018,steel,20,5);
    }
  }else if(family==='cooper-bench'){
    for(let i=-2;i<=3;i++)for(const z of [.016,.69])
      d.tube((i-.5)*.163,.036,z,.012,.005,dark,8);
  }
}

// A lathed vessel supplied as a single open surface has no visible wall
// at the two cut edges. Reuse its exact profile for the inside and returns.
function thicken(d,width,colour){
  const {root,T}=d;
  for(const o of root.children){
    const p=o.geometry?.parameters;
    if(!p?.points||p.phiLength>=tau-.01||p.phiLength<PI)continue;
    const inner=p.points.map(v=>new T.Vector2(Math.max(.008,v.x-width),v.y));
    const wall=[p.points.at(-1),...inner.reverse(),p.points[0]];
    d.mesh(new T.LatheGeometry(wall,p.segments,p.phiStart,p.phiLength),0,0,0,colour);
    const shape=new T.Shape([...p.points,...inner]);
    for(const a of [p.phiStart,p.phiStart+p.phiLength])
      d.mesh(new T.ShapeGeometry(shape),0,0,0,colour,a-PI/2);
  }
}

// Keep the silhouette, liquid surface and throwing lines on a shared curve.
// The end points and inspection heights are unchanged from the teaching model.
function roundVessel({T,root},clay){
  const piece=root.children.find(o=>o.geometry?.type==='LatheGeometry'&&o.geometry.parameters.phiLength<tau-.01);
  if(!piece)return;
  const {points,phiLength,phiStart,segments}=piece.geometry.parameters;
  const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(v.x,v.y,0)));
  const rim=curve.getPoints(6*(points.length-1)).map(v=>new T.Vector2(v.x,v.y));
  function at(y){
    const i=Math.max(1,rim.findIndex(v=>v.y>=y));
    return T.MathUtils.lerp(rim[i-1].x,rim[i].x,(y-rim[i-1].y)/(rim[i].y-rim[i-1].y));
  }
  piece.geometry.dispose();
  piece.geometry=new T.LatheGeometry(rim,segments,phiStart,phiLength);
  for(const o of root.children){
    const geo=o.geometry;
    if(geo?.type==='LatheGeometry'&&geo.parameters.phiLength>6){
      const p=geo.parameters.points,lo=p[0].y,hi=p.at(-1).y;
      const inside=[p[0],new T.Vector2(at(lo)-.055,lo)];
      for(const v of rim)if(v.y>lo&&v.y<hi)inside.push(new T.Vector2(v.x-.055,v.y));
      inside.push(new T.Vector2(at(hi)-.055,hi),p.at(-1));
      o.geometry=new T.LatheGeometry(inside,geo.parameters.segments);
      geo.dispose();
    }else if(clay&&geo?.type==='TubeGeometry'&&geo.parameters.radius===.006){
      const p=geo.parameters.path.getPoint(0);
      const ratio=(at(p.y)+.004)/Math.hypot(p.x,p.z);
      o.scale.x=o.scale.z=ratio;
    }
  }
}

function ageing(d,{model:k},{steel,dark,brass}){
  if(k==='wine-stainless-tank'||k==='wine-floating-lid-tank'){
    // Foot of the sampling valve and a bracket for its collection cup.
    for(const x of [-.7,.7]){
      d.box(x,.445,0,.154,.067,1.575,dark);
      for(const z of [-.7,.7])d.box(x,.41,z,.14,.095,.14,steel);
    }
    d.box(0,.344,1.09,.31,.028,.55,steel);
    d.rod([0,.333,1.22],[0,.498,.886],.02,dark);
    d.disc(0,.69,.866,.115,.051,steel);
    d.ring(0,.69,1.073,.076,.014,steel,'z');
    d.tube(0,.811,.985,.031,.15,steel);
    d.tube(0,.892,.985,.069,.031,dark);
    d.rod([0,.89,.985],[.156,.89,.985],.018,brass);
    d.pipe([[0,.69,1.09],[0,.69,1.18],[0,.666,1.211]],.026,steel);
    if(k==='wine-stainless-tank'){
      // A separate low-point drain can empty the vessel below the sample tap.
      d.pipe([[0,.492,0],[0,.247,0],[.201,.215,0],[1.066,.215,0]],.054,steel);
      d.rod([.935,.215,0],[.992,.215,0],.085,dark);
      d.rod([1.058,.215,0],[1.081,.215,0],.077,steel);
      d.rod([1.081,.215,0],[1.086,.215,0],.046,rubber);
      d.tube(0,2.733,0,.311,.047,steel);
      d.ring(0,2.754,0,.303,.011,rubber);
    }else{
      d.box(1.22,.202,0,.155,.11,.213,dark);
      d.box(1.22,.109,0,.34,.114,.395,steel);
      d.tube(1.22,.578,0,.056,.382,steel);
      d.ring(1.22,.751,0,.052,.012,dark);
      d.rod([1.18,1.12,.119],[1.1,1.1,-.4],.023,brass);
    }
    return;
  }
  if(k==='wine-microoxygenator'){
    d.tube(.62,.384,0,.619,.102,steel);
    d.ring(.62,2.08,0,.61,.023,steel);
    d.ring(-1,.412,0,.229,.016,dark);
    d.ring(-1,1.552,0,.23,.009,steel);
    d.tube(-1,1.68,0,.075,.056,brass,8);
    d.rod([-1,1.76,0],[-.86,1.75,.17],.041,brass);
    d.box(-.38,.795,-.11,.08,.92,.077,dark);
    for(const x of [-.49,-.37,-.25])d.disc(x,1.38,.153,.038,.02,ivory);
    d.tube(.62,.63,0,.053,.082,steel);
    return;
  }
  if(k==='wine-batonnage'){
    thicken(d,.035,d.wood(0xaa7449));
    d.tube(0,.242,0,.67,.064,d.wood(0x7d512d));
    for(const x of [-.42,.42])d.box(x,.117,0,.14,.211,1.19,d.wood(0x643f29));
    const rod=d.root.children.find(o=>o.isGroup&&o.children.length===2);
    if(rod){
      d.mount(rod);
      d.lathe(0,0,0,[[.026,2.21],[.046,2.24],[.039,2.29],[.044,2.392],[.051,2.411],[0,2.425]],rubber);
      d.ring(0,2.228,0,.039,.007,steel);
    }
    return;
  }
  const [y,r,color,wall]={
    'wine-qvevri':[2.5,.28,0x955330,.047],
    'wine-concrete-egg':[2.74,.19,0xb2aca0,.05],
    'wine-terracotta-jar':[2.48,.34,0xb86a45,.032],
    'wine-stoneware-vessel':[2.12,.25,0xb6b7aa,.031]
  }[k];
  roundVessel(d,k==='wine-terracotta-jar');
  thicken(d,wall,color);
  d.ring(0,y-.035,0,r+.019,.01,color);
  if(k==='wine-stoneware-vessel'){
    d.box(.929,.535,.167,.516,.043,.33,dark);
    d.box(1,.575,.25,.335,.061,.13,steel);
  }
  if(k==='wine-qvevri'){
    // The upstream soil inherited the grain of a cloned oak material.
    for(const o of d.root.children){
      if(o.geometry?.type==='BoxGeometry'&&o.geometry.parameters.height===2.32){
        o.material.userData.surfaceFinish='earth';
        o.material.map=o.material.bumpMap=null;
        o.material.roughness=1;
      }
    }
    d.box(0,.082,.104,1.52,.164,1.24,0x81674c);
    d.box(0,.17,.057,1.516,.063,.935,0x937356);
    for(const s of sides){
      for(let j=0;j<35;j++){
        const a=(j*.618)%1;
        d.ball(s*(.792+.49*a),.06+.064*j,.722,.018+.009*sin(j*6),.016,.012,j%2?0x64513a:0xb6936e,6);
      }
    }
  }
  // The sampling thief and removable closure have independent animation.
  const lid=d.root.children.find(o=>o.geometry?.parameters?.height===.055&&o.position.y>y);
  if(lid){
    d.mount(lid);
    d.ring(0,-.026,0,r,.011,rubber);
    d.pipe([[-.078,.014,0],[-.078,.069,0],[-.052,.087,0],[.052,.087,0],[.078,.069,0],[.078,.014,0]],.013,steel);
  }
  const thief=d.root.children.find(o=>o.isGroup&&o.children[0]?.geometry?.parameters?.height===.64);
  if(thief){
    d.mount(thief);
    d.ring(.13,y+1.019,.1,.04,.005,d.glass(0xe9fffb));
    for(let i=0;i<12;i++)d.box(.13,y+.449+i*.035,.139,i%5?.018:.037,.003,.003,ivory);
  }
}

// Closed ricks carry flattened steel hoops and timber chocks. The travelling
// cask must carry its own bands with it when the warehouse switches tiers.
function warehouse(d,{station},{steel,dark,brass}){
  const {root,T}=d;
  const rotation=station.id==='rickhouse-rotation';
  for(const cask of root.children){
    if(!cask.isGroup||!cask.children.some(o=>o.geometry?.type==='TorusGeometry'))continue;
    d.mount(cask);
    for(const o of cask.children){
      if(o.geometry?.type==='TorusGeometry'&&o.geometry.parameters.tube===.036)o.visible=false;
      if(!rotation&&o.geometry?.type==='PlaneGeometry')o.visible=false;
    }
    // Seat the bands directly against the two slopes in the lathe profile.
    for(const s of sides)for(const z of [.25,.56,.818]){
      const r=z>.65?.77-(z-.65)*.4:.83-z*.06/.65;
      const slope=z>.65?.4:.06/.65;
      const band=[[r+slope*.04-.004,-.04],[r+slope*.04+.021,-.04],[r-slope*.04+.021,.04],[r-slope*.04-.004,.04]];
      d.lathe(0,0,z*s,band,dark,rotation?24:48,0,s*PI/2);
      for(const k of sides){
        const a=.96*s+.045*k;
        d.ball((r+.021)*sin(a),(r+.021)*cos(a),z*s,.014,.014,.014,steel,rotation?5:8);
      }
    }
    if(rotation)for(const y of [-.48,-.24,.24,.48])
      d.box(0,y,.93,2*sqrt(.655**2-y*y),.01,.005,d.wood(0x69412b));
    d.ring(0,.829,0,.092,.009,d.wood(0x673e26),'y',rotation?12:32,5);
  }
  d.mount(root);
  if(rotation){
    for(let i=0;i<3;i++)for(const x of [-.75,0,.75])for(const s of sides)
      d.box(x+s*.19,.215+i*.87,0,.082,.095,.45,d.wood(0x925f39));
    return;
  }
  d.box(1.1,.126,-.05,.68,.239,.47,dark);
  d.box(1.1,.467,-.05,.17,.49,.136,steel);
  d.ring(1.1,1.76,.113,.147,.012,brass,'z');
  if(station.id==='rickhouse-climate'){
    for(const s of sides)d.box(1.1+s*.27,2.215,-.02,.022,.27,.13,steel);
  }
  for(const z of [-.58,.58])for(const s of sides)
    d.box(-.25+s*.488,.34,z,.109,.153,.193,d.wood(0x8a5533));
  // The toasted band lies behind the carbonised inner surface.
  for(const o of root.children){
    const r=o.geometry?.parameters?.radius;
    if(o.geometry?.type==='TorusGeometry'&&(r===.61||r===.585)){
      const scale=r===.61?.954:1.067;
      o.scale.setScalar(scale);
    }
    if(o.geometry?.type!=='CircleGeometry'||r!==.565)continue;
    // Preserve the existing falling-level animation but intersect a horizontal
    // surface with the circular bore instead of squashing an ellipse.
    const attr=o.geometry.attributes.position,update=d.model.update;
    let previous;
    function level(){
      const h=o.position.y+o.scale.y*r-1.06;
      if(h===previous)return;
      previous=h;
      const theta=Math.acos(-h/r);
      attr.setXYZ(0,0,r,0); // Fan origin lies on the liquid's horizontal chord.
      for(let i=1;i<attr.count;i++){
        const a=theta*(2*(i-1)/(attr.count-2)-1);
        attr.setXYZ(i,r*sin(a),(1.06-r*cos(a)-o.position.y)/o.scale.y,0);
      }
      attr.needsUpdate=true;
    }
    d.model.update=t=>{update(t);level()};
    level();
  }
}

function lab(d,{model:k},{steel,dark,brass}){
  // The dedicated binocular microscope uses a different origin and no bench.
  if(k==='wine-microscope'){
    // Aperture lever and concentric iris markings under the stage.
    d.rod([0,.69,.443],[.161,.69,.585],.016,dark);
    d.ball(.161,.69,.585,.027,.022,.027,rubber);
    for(let i=0;i<12;i++){
      const a=(i-5.5)*.155;
      d.box(.181*sin(a),.706,.3+.181*cos(a),.006,i%3?.012:.023,.006,ivory,a);
    }
    for(const s of sides){
      d.disc(s*.437,1.015,.426,.016,.012,steel);
      for(let i=0;i<22;i++){
        const a=i*tau/22;
        d.box(.296*sin(a),1.836,.08+.296*cos(a),.009,.033,.008,dark,a);
      }
    }
    return;
  }
  // Seat the demonstration readout on a tilted-back desktop support.
  d.box(1.05,1.058,.695,.509,.07,.176,dark);
  d.box(1.05,1.177,.681,.41,.204,.057,steel);
  function knob(x,y,z,r){
    d.disc(x,y,z,r,.036,dark);
    d.disc(x,y,z+.021,r*.83,.013,steel);
    d.box(x,y+r*.43,z+.03,r*.105,r*.81,.007,rubber);
  }
  if(k==='wine-ph-meter'){
    d.tube(-.85,1.066,.02,.117,.073,dark);
    d.tube(-.85,1.144,.02,.048,.087,steel);
    union(d,.5,1.497,-.3,.036,steel);
    for(let i=0;i<4;i++)knob(.308+.16*i,1.124,.119,.034);
    const arm=d.root.children.find(o=>o.isGroup)?.children.find(o=>o.isGroup);
    if(arm){
      d.mount(arm);
      d.tube(-.85,1,.02,.062,.093,dark);
      d.tube(-.45,.961,.32,.053,.115,steel);
      d.ring(-.45,.893,.32,.039,.007,0x3067a0);
      d.tube(-.45,1.045,.32,.019,.11,rubber);
    }
  }else if(k==='wine-titrator'){
    d.tube(.5,1.056,-.22,.122,.065,dark);
    d.tube(.5,2.33,-.22,.052,.108,steel);
    d.ring(-.15,2.575,.15,.055,.006,d.glass(0xc9eff6));
    d.ring(-.15,2.33,.15,.057,.008,steel);
    for(let i=0;i<=45;i++)d.box(-.15,1.8+.015*i,.205,i%5?.023:.056,.003,.003,slate);
    d.pipe([[.01,1.71,.15],[.08,1.929,.11],[.5,1.94,-.22],[.49,1.072,-.31]],.012,rubber);
    d.rod([.5,1.775,-.22],[.01,1.707,.15],.014,steel);
    knob(-.42,1.111,.531,.052);
  }else if(k==='wine-so2-apparatus'){
    for(const x of [-.85,0,.8]){
      d.ring(x,1.113,0,.152,.03,0xa57846);
      d.ring(x,1.55,0,.066,.006,d.glass(0xe1fafd));
    }
    // Colourless receiver and trap, distinct from the original wine flask.
    d.root.traverse(o=>{
      if(o.geometry?.type==='SphereGeometry'&&o.geometry.parameters.radius===.16&&o.position.x>=0)
        o.material.color.set(o.position.x===0?0xa6c9bc:0xc4e7ed);
    });
    d.tube(-.615,1.061,.483,.113,.052,dark);
    d.tube(-.615,1.56,.483,.013,.998,steel);
    d.rod([-.615,2.01,.483],[-.27,2.01,.48],.016,dark);
    d.ring(-.27,2.01,.48,.029,.006,dark);
    for(let j=0;j<19;j++)d.box(-.27,1.7+j*.024,.506,j%4?.012:.028,.003,.003,slate);
  }else if(k==='wine-alcohol-analyser'){
    for(const x of [-.62,-.18]){
      d.disc(x,1.75,.365,.078,.088,steel);
      d.ring(x,1.75,.404,.063,.009,dark,'z');
    }
    d.tube(-1.08,1.113,.5,.092,.18,dark);
    d.tube(-1.08,1.215,.5,.067,.036,steel);
    for(let i=0;i<11;i++)d.box(-1.08,1.239+.028*i,.555,i%5?.021:.049,.004,.004,rubber);
    for(let i=0;i<4;i++)knob(.21+.126*i,1.243,.337,.036);
  }else if(k==='wine-spectrophotometer'||k==='wine-turbidimeter'){
    const uv=k==='wine-spectrophotometer',z=uv?.56:.555,x=uv?-.36:-.32,y=uv?1.34:1.31;
    d.disc(x-.325,y,z,.052,.03,steel);
    d.disc(x-.325,y,z+.018,.037,.012,0xe7c770);
    if(uv){
      d.box(x+.335,y,z+.011,.058,.12,.047,dark);
      d.rod([-.56,1.674,-.224],[-.16,1.674,-.224],.031,steel);
      for(let i=0;i<4;i++)knob(.349+.145*i,1.181,.539,.038);
    }else{
      d.box(x,y+.152,z+.015,.084,.037,.049,dark);
      d.ring(-.25,1.643,0,.222,.014,rubber);
    }
  }else if(k==='wine-heat-bath'){
    for(const x of [-.38,.38]){
      d.ring(x,1.523,0,.171,.015,dark);
      for(let i=0;i<24;i++){
        const a=tau*i/24;
        d.box(x+.161*sin(a),2.09,.161*cos(a),.008,.041,.006,slate,a);
      }
    }
    d.tube(.65,1.533,-.25,.054,.054,steel);
    d.tube(.65,2.179,-.25,.041,.078,dark);
    knob(.559,1.262,.56,.086);
  }else if(k==='wine-conductivity-bath'){
    d.ring(-.15,1.342,0,.455,.03,dark);
    d.box(.85,1.583,.106,.325,.156,.028,slate);
    knob(.85,1.276,.122,.071);
    d.tube(.85,1.777,-.2,.04,.073,steel);
    d.rod([.712,1.779,-.338],[.712,2.155,-.338],.024,steel);
    d.rod([.712,2.152,-.338],[-.15,2.152,0],.017,dark);
    d.tube(-.15,2.132,0,.045,.069,dark);
  }
}

function process(d,{model:k},{steel,dark,brass}){
  if(k==='wine-peristaltic-pump'){
    // Smaller clips locate the transparent compression hose beside the race.
    for(const o of d.root.children){
      if(o.geometry?.type==='TubeGeometry'&&o.geometry.parameters.radius===.09){
        o.material.opacity=.65;
        o.material.color.set(0xa4c1bc);
      }
    }
    for(const s of sides){
      const end=new d.T.Vector3(s*1.35,.7,.24);
      const hose=d.root.children.find(o=>o.geometry?.type==='TubeGeometry');
      if(!hose)break;
      const path=hose.geometry.parameters.path;
      const axis=path.getTangent(s<0?0:1).multiplyScalar(s);
      for(const [distance,length,radius,c] of [[.004,.16,.103,steel],[.16,.045,.134,dark],[.205,.012,.082,rubber]]){
        const a=end.clone().addScaledVector(axis,distance-.01),b=a.clone().addScaledVector(axis,length+.01);
        d.rod(a.toArray(),b.toArray(),radius,c,24);
      }
    }
    // Ports, hose race and the three axle caps follow the actual rotor.
    d.ring(0,1.35,.026,.764,.032,steel,'z',64);
    d.disc(0,1.35,.021,.748,.021,dark,64);
    for(const s of sides){
      d.box(.46*s,.56,-.16,.222,.239,.32,dark);
      d.box(s*.46,.477,-.16,.365,.056,.43,steel);
    }
    const rotor=d.root.children.find(o=>o.isGroup&&o.position.y===1.35);
    if(rotor){
      d.mount(rotor);
      d.disc(0,0,.061,.089,.027,steel,8);
      for(let i=0;i<3;i++){
        const x=.47*sin(i*tau/3),y=.47*cos(i*tau/3);
        d.disc(x,y,.067,.047,.017,dark);
        d.disc(x,y,.079,.029,.017,steel,6);
      }
    }
  }else if(k==='wine-disc-centrifuge'){
    d.tube(0,2.151,0,.773,.082,steel);
    d.lathe(0,0,0,[[.765,2.176],[.722,2.218],[.359,2.32],[.136,2.32],[.134,2.409],[.068,2.412]],steel);
    d.ring(0,2.132,0,.772,.016,dark);
    d.ring(0,1.081,0,.733,.021,dark);
    d.rod([-1.32,2.499,0],[-1.218,2.499,0],.096,steel,24);
    d.rod([-1.341,2.499,0],[-1.312,2.499,0],.124,steel,24);
    d.rod([-1.345,2.499,0],[-1.341,2.499,0],.068,rubber,24);
    d.rod([1.25,1.306,.547],[1.25,1.239,.59],.089,steel,24);
    d.rod([1.25,1.242,.588],[1.25,1.211,.608],.112,steel,24);
    d.rod([1.25,1.213,.606],[1.25,1.209,.609],.057,rubber,24);
    union(d,0,2.353,0,.142,steel);
    for(let j=0;j<12;j++){
      const a=tau*j/12;
      d.tube(.751*sin(a),2.2,.751*cos(a),.019,.036,dark,6);
    }
  }else if(k==='wine-cartridge-filter'){
    for(const x of [-.32,0,.32]){
      for(let i=0;i<12;i++){
        const a=tau*(i+.5)/12;
        d.box(x+.115*sin(a),1.42,.115*cos(a),.014,1.59,.016,ivory,a);
      }
      for(let j=0;j<8;j++)d.ring(x,.661+j*.213,0,.126,.008,ivory,'y',18,4);
      for(const y of [.596,2.229])d.tube(x,y,0,.136,.063,ivory);
    }
    d.ring(0,2.35,0,.697,.022,dark);
    d.rod([1.16,1.064,.32],[1.16,.452,.32],.056,dark);
    d.rod([1.12,1.605,.398],[.78,1.8,.397],.031,steel);
    for(let i=0;i<8;i++){
      const a=tau*i/8;
      d.tube(.666*cos(a),2.454,.666*sin(a),.026,.038,steel,6);
    }
  }else if(k==='wine-tank-cleaner'){
    union(d,0,2.452,0,.099,steel);
    d.rod([-1.32,.465,0],[-1.32,.725,0],.062,steel);
    d.tube(-1.32,.499,0,.122,.096,dark);
    const head=d.root.children.find(o=>o.isGroup&&o.position.y===2.22);
    const jets=head?.children.find(o=>o.isGroup);
    if(jets){
      d.mount(jets);
      for(let i=0;i<6;i++){
        const a=tau*i/6;
        d.rod([.068*sin(a),-.06,.068*cos(a)],[.246*sin(a),-.082,.246*cos(a)],.031,steel);
        d.rod([.234*sin(a),-.08,.234*cos(a)],[.264*sin(a),-.087,.264*cos(a)],.036,dark);
      }
    }
  }else{
    const ed=k==='wine-electrodialysis-skid',sheet=k==='wine-sheet-filter';
    const span=ed?.88:sheet?1.18:1.09;
    const height=ed?1.28:sheet?1.23:1.35;
    // Compression rails, threaded stubs with nuts, and spacer gaskets.
    for(const s of sides){
      for(const t of sides){
        const y=height+t*(ed?.645:sheet?.54:.66),z=s*(ed?.474:sheet?.543:.51);
        d.rod([-span-.082,y,z],[span+.082,y,z],.024,dark);
        for(const u of sides){
          d.rod([u*(span-.007),y,z],[u*(span+.018),y,z],.068,steel);
          d.rod([u*(span+.017),y,z],[u*(span+.057),y,z],.054,dark,6);
        }
      }
      d.box(s*(span-.087),.496,0,.224,.104,.992,dark);
    }
    for(let i=0;i<(sheet?11:12);i++){
      const x=(i-(sheet?5:5.5))*(ed?.12:sheet?.16:.146)+(sheet?-.05:ed?0:-.004);
      for(const s of sides)d.box(x,height,s*(ed?.445:sheet?.475:.48),.107,ed?1.26:sheet?1:1.29,.014,ed?0x768083:slate);
    }
    if(ed){
      for(const x of [-1.2,1.2]){
        d.box(x,.523,.25,.346,.147,.283,dark);
        union(d,x,1.037,.295,.061,steel);
      }
    }else if(sheet){
      for(let i=0;i<9;i++)d.ring(1.194+.031*i,1.22,0,.057,.007,brass,'x',18,4);
      const wheel=d.root.children.find(o=>o.isGroup&&o.position.x===1.51);
      if(wheel){
        d.mount(wheel);
        for(const s of sides)d.rod([0,0,0],[0,0,.29*s],.018,brass);
        d.rod([-.04,0,0],[.04,0,0],.056,steel);
      }
    }else{
      for(const s of sides)for(const t of sides){
        const y=1.325-s*t*.475;
        d.rod([s,y,t*.436],[s,y,t*.7],.072,steel);
        d.disc(s,y,t*.623,.105,.052,dark);
      }
    }
  }
}

// The bottled-wine scenes use three cylinders. Round the shoulder and
// add the push-up and annular heel in the bottle's own moving frame.
function bottleGlass(d){
  for(const b of d.root.children){
    if(!b.isGroup||!b.children.some(m=>m.geometry?.parameters?.radiusTop===.115))continue;
    const body=b.children.find(o=>o.geometry?.parameters?.height===.48);
    if(!body)continue;
    const profile=[[.0,.056],[.021,.055],[.085,.013],[.101,.01],[.111,.014],[.115,.035],
      [.115,.417],[.112,.443],[.103,.46],[.07,.484],[.045,.501],[.04,.521]];
    const geometry=new d.T.LatheGeometry(profile.map(([x,y])=>new d.T.Vector2(x,y-.25)),24);
    body.geometry.dispose();
    body.geometry=geometry;
    // Batch the vault's stationary lip rings on the common frame.
    if(b.position.z===.25&&b.rotation.x===-PI/2){
      d.mount(d.root);
      d.ring(b.position.x,b.position.y,-.351,.042,.005,0x364431,'z',16,4);
    }else{
      d.mount(b);
      d.ring(0,.601,0,.042,.005,0x364431,'y',20,4);
    }
  }
  d.mount(d.root);
}

function estate(d,{model:k},{steel,dark,brass}){
  if(k==='oak-vat'){
    d.box(-1.8,.137,.5,.67,.244,.596,dark);
    for(let i=0;i<8;i++)d.box(-2.021+i*.063,.465,.759,.02,.271,.016,steel);
    // Flat iron hoops follow the intact timber arc. Show the band joint
    // alongside the cutaway without hiding the cap, wine or return.
    for(const y of [.8,1.3,2,2.75,3.43]){
      const strip=new d.T.CylinderGeometry(1.43,1.43,.108,48,1,true,PI*7/36,PI*29/18);
      d.mesh(strip,0,y,0,dark);
      d.box(1.04,y,.993,.166,.107,.014,steel,.809);
      for(const s of sides)d.ball(1.048+s*.034,y,.999-s*.036,.015,.015,.015,dark);
    }
  }else if(k==='malolactic'||k==='cleaning'){
    d.rod([-1,.35,.6],[-1,.946,.6],.042,dark);
    d.tube(-1,.948,.6,.16,.052,steel);
    d.ring(-1,.972,.6,.124,.011,dark);
    d.rod([1.4,1.45,.622],[1.61,1.45,.24],.031,steel);
    d.box(1.299,.517,.587,.375,.278,.034,steel);
    d.disc(1.299,.52,.624,.125,.084,dark);
    d.ring(1.299,.52,.667,.114,.014,steel,'z');
    for(let i=0;i<8;i++)d.box(1.299,.52,.677,.184,.012,.013,steel,0,0,PI*i/8);
    if(k==='cleaning'){
      d.pipe([[-1.12,.34,-.5],[-1.29,1.11,-.5],[-1.29,1.16,-.4],[-1.29,1.16,.39],[-1.29,1.11,.49],[-1.12,.34,.49]],.028,steel);
    }else{
      d.tube(-1,.904,.6,.066,.061,dark);
      d.pipe([[-.67,1.035,.12],[-.92,1.035,.19],[-.998,1.035,.411]],.023,steel);
      d.tube(-.946,1.097,.236,.027,.122,brass);
      d.tube(-.946,1.164,.236,.06,.026,dark);
    }
  }else if(k==='bottle-vault'){
    bottleGlass(d);
    for(let row=0;row<3;row++){
      const y=.5+.72*row;
      for(let col=0;col<=10;col++)d.box(-1.61+col*.32,y-.066,0,.081,.079,.547,d.wood(0x7d4c2b));
      for(const x of [-1.78,1.78])d.box(x,y-.131,.665,.108,.146,.113,dark);
    }
  }else if(k==='labelling'){
    bottleGlass(d);
    // Roller bearings, a return web and a vertical wipe roller at bottle height.
    for(const s of sides){
      d.box(0,1.082,s*.57,3.672,.134,.061,dark);
      for(let i=0;i<15;i++)d.disc(-1.65+.23*i,1.08,s*.607,.032,.019,steel,12);
    }
    d.disc(0,1.65,-.589,.109,.033,steel);
    d.disc(0,1.65,-.567,.07,.026,dark);
    d.box(.19,1.284,-.429,.462,.047,.702,dark);
    d.tube(.379,1.467,-.18,.067,.346,rubber);
    d.tube(.379,1.662,-.18,.032,.062,steel);
    d.box(.181,1.456,-.267,.45,.222,.013,ivory,-.416);
    d.box(.059,1.428,-.445,.355,.243,.576,0x315859);
    d.box(2.5,1.108,0,.88,.011,.855,0x725030);
    for(let i=1;i<=2;i++)for(const s of sides){
      d.box(2.5+.295*s*(i-.5),1.183,0,.016,.156,.851,0xad8051);
      d.box(2.5,1.183,.29*s*(i-.5),.893,.156,.016,0xad8051);
    }
  }else{
    bottleGlass(d);
    d.box(0,1.401,-.668,.066,.748,.059,dark);
    d.rod([0,1.732,-.666],[0,1.826,-.427],.025,steel);
    d.box(.901,1.104,-.489,.244,.167,.121,dark);
    for(const x of [-.9,0,.9]){
      d.ring(x,1.555,.3,.169,.008,d.glass(0xd6f6fa));
      for(let j=0;j<23;j++)d.box(x,1.11+j*.018,.471,j%5?.03:.069,.004,.004,ivory);
    }
    const pipette=d.root.children.find(o=>o.geometry?.parameters?.height===.62);
    if(pipette){
      d.mount(pipette);
      d.ball(0,.329,0,.067,.094,.067,k==='blending'?0x6a2137:0x265676);
      d.ring(0,.253,0,.028,.005,steel);
      for(let i=0;i<16;i++)d.box(0,-.255+i*.025,.025,i%5?.013:.029,.004,.003,slate);
      d.lathe(0,0,0,[[.006,-.377],[.009,-.348],[.025,-.306]],d.glass(0xbcf1f5));
    }
  }
}
