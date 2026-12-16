import {hopCrates} from './hops.js';
// Each floor has a working exhibit, two study bays and storage along the back.
// [machine, name, observation, left study, right study]
const collections={
  cask:[
    ['barrels','Cooper’s reserve','The curved oak staves press together under iron hoops. The smaller cask has more wood in contact with each litre of liquid.','wine','rack'],
    ['kettle','Twin brew kettles','Follow the brass line from the covered mash vessel to the kettle. The brewer separates the sweet liquid from the grain before boiling it with hops.','malt','hops'],
    ['still','Copper swan neck','The curved top carries vapour from the copper pot into a condenser. Its shape influences which aromas return to the pot.','hops','wine']
  ],
  source:[
    ['tanks','Spring cisterns','Two covered reservoirs separate raw spring water from treated water. Clear water can still contain dissolved minerals.','water','milk'],
    ['press','Orchard juice press','The screw drives a wooden plate onto crushed fruit. Juice runs through the gaps into the shallow tray below.','fruit','milk'],
    ['tree','Espalier orchard','The fruiting branches grow sideways along wires to catch sunlight. The fruit on a sunny branch can ripen earlier than fruit lower down.','fruit','water']
  ],
  energy:[
    ['tanks','Chilled ingredient bank','Insulated steel vessels hold separate ingredients at a steady temperature. The sample bottles let students compare the batches.','water','peas'],
    ['blender','Vortex laboratory','The blades set the liquid moving as dry ingredients enter from above. A smooth sample can still settle, so the lab compares it again after a rest.','peas','ginger'],
    ['tree','Citrus collection','The outer rind contains fragrant oils. The white layer underneath can add bitterness, which changes a test blend.','ginger','water']
  ],
  culture:[
    ['barrels','Orchard cider cellar','These barrels hold different lots of apple cider. The date on a barrel marks when it was filled, while a tasting note describes how the flavour has changed.','fruit','rack'],
    ['counter','Fountain service','At the soda fountain the chilled water travels separately from the syrup. Fine bubbles appear as the drink leaves the tap.','dining','dining'],
    ['banquet','Hibiscus supper','The red drink at this table gets its colour from hibiscus calyces. The kitchen compares the sharp infusion with the sweeter version served over ice.','fruit','dining']
  ],
  clocktower:[
    ['relief','Valley relief map','Follow the blue channel between the hills. A change in the water at the falls can reach several guilds downstream.','maps','books'],
    ['clock','Great regulator','The pendulum sets the pace of the clock. The gear train turns that repeating swing into the slower motion of the hands.','books','maps'],
    ['bell','Bronze hour bell','The thick lower rim is where the clapper strikes. The shape of the bronze gives the bell several ringing tones at once.','books','malt']
  ],
  mill:[
    ['wheel','Waterwheel race','The narrow channel directs the current onto the paddles. The turning axle carries power away from the water.','water','malt'],
    ['grind','Paired millstones','Grain enters the centre of the upper stone. Shallow grooves guide the crushed kernels towards the rim.','malt','sacks'],
    ['hoist','Sack hoist','The hoist lifts loaded sacks up to the grain loft. From here gravity can carry grain down to the stones.','sacks','malt']
  ],
  library:[
    ['relief','Watershed archive','A raised map makes the ridges on either side of the river easy to trace. Rain falling on opposite sides of a ridge can reach different streams.','books','maps'],
    ['globe','Trade globe','The brass rings mark the equator and meridians. Compare a route along a latitude with the shorter arc of a great circle.','maps','books'],
    ['orrery','Calendar orrery','The model shows planets circling the Sun on different tracks. The yearly cycle helps students compare harvest seasons in opposite hemispheres.','books','maps']
  ]
};
const notes={
  wine:['Wine glasses','Look at the coloured rim of each pour. A thin edge lets more light through than the centre of the glass.'],
  rack:['Bottle library','Each row holds a different vintage. The dark shelf protects the bottles from light.'],
  malt:['Malt samples','Pale, amber and roasted malt begin as similar grains. Heat brings out deeper colours and toasted aromas.'],
  hops:['Hop cones','Look beneath the overlapping scales, called bracts. The tiny golden glands there contain lupulin, a powder rich in aromatic oils and bitter resins.','Hops'],
  water:['Mineral samples','Two waters can look identical and taste different. The mineral record beside each sample tells them apart.'],
  milk:['Dairy churns','A broad metal can is easy to clean and close. The handles let two people lift a full can together.'],
  fruit:['Orchard crates','Different apple varieties bring sweetness, tartness and structure. Blending changes the balance in a glass of juice.'],
  peas:['Pea protein','The pale powder comes from the protein fraction of yellow peas. The comparison jars show how fine particles can clump in water.'],
  ginger:['Citrus and ginger','Look for the rings where the ginger grew new shoots. The sliced rhizome adds warmth, while oils in the orange peel give the blend a bright citrus aroma.','Ginger'],
  dining:['Table setting','The side glass holds plain water for tasting between sips. A wide bowl releases more aroma above the drink.'],
  books:['Study collection','The gilt stripes mark related volumes. Each shelf brings together notes from a different season.'],
  maps:['Survey desk','The brass compass sits beside a north-up plan. Match the bend in the drawn river to the two banks on the model.'],
  sacks:['Grain sacks','The sacks rest on raised timber. Air can pass underneath, keeping the grain off the damp stone.']
};
export function furnish(k,id,p){
  const {THREE:T,box,cyl,ball,rod,mesh,block,discover}=k;
  const {brass,wood,iron,accent,light,lamp,rise}=p;
  const {cos,sin,PI}=Math;
  const polish=color=>new k.THREE.MeshPhongMaterial({color,specular:0xd4b272,shininess:19});
  const copper=polish(0xb85924),oak=0xb37235,steel=polish(0xabc4c1),cream=0xffefcb,glass=0x74bbbf;
  function object(y,x,z,w,h,d,[name,detail,photo],kind,focusY){
    block(x,z,w,d,y,y+h);
    discover({x,y:y+h/2,z,w,h,d,name,kind,detail,photo,focusY,action:'Examine'});
  }
  const samples=new Map();
  let fillHops;
  for(const [index,[model,title,text,left,right]] of collections[id].entries()){
    const y=(index-1)*rise,kind=[p.lower,p.name,p.upper][index];
    object(y,0,-3.4,4.42,3.17,2.44,[title,text],kind);
    display(model,y);
    for(const [type,x] of [[left,-3.9],[right,3.9]]){
      // The hit box includes the table legs. Frame the samples on its top.
      const focusY=['hops','fruit','ginger','peas','malt'].includes(type)?y+1.4:undefined;
      object(y,x,.36,2.42,1.92,1.73,notes[type],kind,focusY);
      study(type,x,y,.36);
    }
  }
  function bench(x,y,z,w,d,top=oak){
    box(x,y+.87,z,w,.15,d,top);
    for(const s of [-1,1]){
      box(x,y+.75,z+s*(d/2-.12),w-.18,.18,.11,wood);
      for(const t of [-1,1]){
        const a=x+s*(w/2-.18),b=z+t*(d/2-.18);
        box(a,y+.396,b,.12,.792,.12,wood);
        cyl(a,y+.096,b,.098,.096,.13,brass,8);
      }
    }
  }
  function bottle(x,y,z,c,h=.46){
    cyl(x,y+h*.31,z,h*.153,h*.16,h*.62,c);
    cyl(x,y+h*.674,z,h*.065,h*.153,h*.13,c);
    cyl(x,y+h*.87,z,h*.065,h*.065,h*.26,c);
    cyl(x,y+h*.98,z,h*.076,h*.076,h*.066,brass);
    cyl(x,y+h*.32,z,h*.166,h*.166,h*.26,cream);
  }
  function goblet(x,y,z,c){
    cyl(x,y+.018,z,.087,.097,.036,steel);
    cyl(x,y+.105,z,.012,.012,.19,steel);
    cyl(x,y+.243,z,.114,.024,.106,glass);
    cyl(x,y+.336,z,.101,.117,.088,c);
    cyl(x,y+.412,z,.121,.103,.064,glass);
    cyl(x,y+.445,z,.103,.105,.01,c);
  }
  function place(x,y,z){
    cyl(x,y+.03,z,.282,.231,.059,cream,24);
    cyl(x,y+.059,z,.193,.215,.024,brass,24);
    cyl(x,y+.074,z,.184,.19,.024,cream,24);
    box(x,y+.103,z,.153,.032,.257,accent,.37);
    for(const s of [-1,1])box(x+s*.347,y+.035,z,.039,.022,.389,steel);
    goblet(x+.303,y,z-.344,0xaf3b3f);
  }
  function shelf(x,y,z,books){
    box(x,y+1.41,z-.29,2.53,2.82,.12,wood);
    for(const s of [-1,1])box(x+1.22*s,y+1.4,z,.12,2.8,.74,wood);
    for(let i=0;i<6;i++){
      const v=y+.12+i*.523;
      box(x,v,z,2.62,.08,.77,wood);
      box(x,v,z+.391,2.62,.044,.037,brass);
      if(i===5)break;
      if(books)for(let n=0;n<13;n++){
        const a=x-1.06+n*.173,h=.297+.15*((n*7+i*3)%11)/11;
        box(a,v+.041+h/2,z+.094,.153,h,.44,[0x75332f,0x244b4a,0x85512d,0x373e65,accent][(n+i*3)%5]);
        for(const band of [.12,.23])box(a,v+band,z+.32,.155,.018,.013,brass);
      }else for(let n=-5;n<=5;n++)
        bottle(x+n*.205,v+.04,z+.166,[0x215646,0x674324,0x4e2644][(n+i+5)%3],.394);
    }
  }
  function leaves(x,y,z,r){
    for(let j=0;j<7;j++){
      const a=j*2.398;
      ball(x+r*cos(a)*.57,y+.11*(j%3),z+r*sin(a)*.57,r*.49,r*.35,r*.49,[0x447444,0x81a342,0x487233][j%3],7);
    }
  }
  // Each outline is shared across the trays on all three floors. The kit
  // instances the shapes, including the different colours of each harvest.
  function profile(name,points,sides=12,depth=1){
    if(!samples.has(name)){
      const shape=new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),sides);
      if(depth!==1)shape.scale(1,1,depth);
      shape.computeBoundingSphere();
      samples.set(name,shape);
    }
    return samples.get(name);
  }
  function orchard(a,y,z,side,citrus){
    const skin=citrus?[0xe9680e,0xf69919,0xffb619]:side<0?
      [0xb82121,0xe54426,0xcb1828]:[0xa2bb33,0xdfbb2d,0xc5ce37];
    const apple=!citrus&&profile('apple',[[0,.01],[.059,0],[.099,.027],[.135,.113],[.137,.161],
      [.118,.213],[.078,.24],[.045,.234],[0,.201]]);
    const leaf=profile('leaf',[[0,0],[.027,.033],[.034,.058],[.024,.092],[0,.14]],6,.19);
    for(let i=0;i<9;i++){
      const x=a+(i%3-1)*.283+.009*sin(i*5),b=z+(Math.floor(i/3)-1)*.283+.009*cos(i*3);
      const tint=skin[(i+Math.floor(i/3))%3],turn=i*2.4+side;
      if(citrus&&[1,5,6].includes(i)){
        // Half an orange tipped towards the viewer, with pith between segments.
        const tilt=.83+.24*sin(i),v=y+.134;
        mesh(profile('rind',[[0,-.134],[.068,-.116],[.114,-.067],[.135,-.01],[.134,0],[0,0]],20),tint,x,v,b,0,tilt);
        cyl(x,v+.002*cos(tilt),b+.002*sin(tilt),.124,.124,.006,cream,20,tilt);
        if(!samples.has('segment'))samples.set('segment',new T.RingGeometry(.015,.11,3,1,.032,PI/5-.064));
        for(let j=0;j<10;j++)
          mesh(samples.get('segment'),j%2?0xffb51c:0xf9890c,x,v+.007*cos(tilt),b+.007*sin(tilt),0,tilt-PI/2,j*PI/5);
        continue;
      }
      if(citrus)ball(x,y+.132,b,.137,.132,.137,tint,12);
      else mesh(apple,tint,x,y,b,turn);
      const h=y+(citrus?.26:.219),tip=[x+.029*cos(turn),h+.069,b-.029*sin(turn)];
      rod([x,h-.023,b],tip,.009,0x633922);
      if(i%3!==1)mesh(leaf,i%2?0x467926:0x6a9d27,...tip,turn,.32,-1.28);
    }
  }
  function rhizomes(a,y,z){
    const root=profile('ginger',[[0,-.17],[.054,-.154],[.083,-.113],[.078,-.073],[.066,-.067],
      [.083,-.059],[.092,-.008],[.069,.045],[.065,.053],[.078,.058],[.075,.101],[.053,.143],[0,.154]],10);
    // Jointed fingers branch off the central rhizome. Show the cut flesh
    // beside the skin, as it appears in the citrus lesson.
    for(const side of [-1,1]){
      const b=z-.04+.17*side,h=y+.089,x=a+.039*side;
      mesh(root,0xc58744,x-.118,h,b,.35*side,0,-1.5);
      mesh(root,0xda9e53,x+.135,h,b,-.35*side,0,-1.65);
      mesh(root,0xe5ac61,x-.161,h+.072,b+.083*side,.44,1.06*side);
      mesh(root,0xb37838,x+.11,h+.062,b-.028*side,-.64,-1.06*side);
      mesh(root,0xd99854,x+.195,h+.05,b+.066*side,1.13,.91*side);
    }
    for(let i=0;i<4;i++){
      const x=a-.06+i*.087,b=z+.347-.009*i,h=y+.035+.018*i;
      cyl(x,h,b,.088,.09,.035,0xba7735,14,.12,0,-.22);
      cyl(x+.004,h+.018,b+.002,.08,.08,.004,0xffdc76,14,.12,0,-.22);
    }
  }
  function protein(a,y,z){
    for(const side of [-1,1]){
      const x=a+.205*side,b=z-.149,h=y+.039;
      cyl(x,h-.017,b,.159,.148,.044,steel,14);
      cyl(x,h+.157,b,.151,.151,.314,side<0?0xedd79b:0xbfd6b7,14);
      cyl(x,h+.338,b,.121,.151,.052,glass,14);
      cyl(x,h+.387,b,.131,.131,.055,brass,14);
      for(let i=0;i<5;i++)box(x+.07,h+.057*i+.048,b+.136,i%2?.027:.046,.01,.012,iron);
      if(side>0)for(let i=0;i<8;i++){
        const t=i*2.4;
        ball(x+.132*sin(t),h+.151+.098*cos(t*1.5),b+.132*cos(t),.032,.026,.033,cream,7);
      }
    }
    cyl(a-.139,y+.079,z+.222,.149,.116,.157,steel,14);
    ball(a-.139,y+.15,z+.222,.143,.073,.143,0xffedb9,12);
    box(a+.162,y+.127,z+.222,.36,.033,.073,wood);
    box(a+.042,y+.129,z+.222,.083,.041,.079,brass);
  }
  function grain(a,y,z,peas,roast){
    const swatches=peas?[0xfccc48,0xf2b630,0xf2d767]:roast?
      [0x672b12,0x8b411a,0x4f2013]:[0xffcd72,0xe89a34,0xdeae53];
    const kernel=!peas&&profile('malt',[[0,-.077],[.028,-.042],[.034,.005],[.027,.047],[0,.077]],6);
    box(a,y+.041,z,.876,.082,.877,swatches[1]);
    ball(a,y+.08,z,.433,.065,.433,swatches[1],10);
    for(let i=0;i<81;i++){
      const r=i*2.4,dx=(i%9-4)*.093+.021*sin(r),dz=(Math.floor(i/9)-4)*.093+.021*cos(r);
      const x=a+dx,b=z+dz,h=y+.095+.071*cos(dx*4)*cos(dz*4)+.012*sin(i*6.9),c=swatches[(i+Math.floor(i/9))%3];
      if(peas){
        ball(x,h,b,.052,.048,.052,c,6);
        if(i%3)ball(x+.024*sin(r),h+.038,b+.024*cos(r),.012,.006,.008,0xad691e,5);
      }else{
        mesh(kernel,c,x,h,b,r,PI/2);
        const dx=.043*sin(r),dz=.043*cos(r);
        rod([x-dx,h+.031,b-dz],[x+dx,h+.031,b+dz],.005,roast?0x38170c:0x9f571f,4);
      }
    }
  }
  function study(type,x,y,z){
    if(type==='books'||type==='rack'){shelf(x,y,z,type==='books');return}
    if(type==='dining'){
      cyl(x,y+.46,z,.115,.17,.92,wood);
      cyl(x,y+.1,z,.36,.45,.2,brass);
      cyl(x,y+.905,z,.91,.956,.125,cream,24);
      cyl(x,y+.803,z,.941,.934,.079,accent,24);
      for(const s of [-1,1]){
        place(x+s*.48,y+.966,z+.169);
        box(x+s*1.08,y+.46,z,.49,.143,.54,wood);
        box(x+s*1.28,y+.71,z,.092,.891,.52,accent);
        for(const a of [-1,1])for(const b of [-1,1])box(x+s*1.08+.18*a,y+.205,z+.21*b,.054,.41,.05,wood);
      }
      cyl(x,y+1.19,z-.27,.091,.15,.46,glass);
      leaves(x,y+1.48,z-.27,.28);
      for(let n=0;n<7;n++)ball(x+.18*cos(n),y+1.61+.04*sin(n*4),z-.27+.138*sin(n),.086,.11,.087,[0xf29e2c,0xb6253f][n%2]);
      return;
    }
    bench(x,y,z,2.43,1.45,id==='energy'?steel:oak);
    const v=y+.946;
    if(type==='maps'){
      box(x,v+.02,z,1.75,.041,1.12,cream);
      for(let i=0;i<7;i++)box(x-.64+i*.21,v+.049,z+.15*sin(i),.27,.01,.061,glass,-.54*cos(i));
      for(const s of [-1,1])cyl(x+s*.899,v+.086,z,.095,.095,1.24,light,12,PI/2);
      cyl(x+.542,v+.083,z+.23,.19,.19,.064,brass,24);
      box(x+.542,v+.126,z+.23,.046,.025,.291,accent,.52);
    }else if(type==='milk'){
      for(const offset of [-.74,0,.74]){
        const a=x+offset;
        cyl(a,v+.29,z,.25,.28,.58,steel,18);
        cyl(a,v+.655,z,.156,.25,.15,steel,18);
        cyl(a,v+.74,z,.184,.184,.058,iron,18);
        cyl(a,v+.796,z,.133,.186,.064,steel,18);
        for(const s of [-1,1])box(a+s*.274,v+.552,z,.068,.17,.153,iron);
      }
    }else if(type==='wine'||type==='water'){
      for(let j=-3;j<=3;j++){
        const c=type==='water'?glass:[0x5b1536,0xbf5c50,0xf6b448,0x4c1d2e][(j+3)%4];
        bottle(x+j*.302,v,z-.29,c,.594);
        goblet(x+j*.302,v,z+.283,c);
      }
    }else{
      for(const s of [-1,1]){
        const a=x+.557*s;
        if(type==='sacks'){
          ball(a,v+.343,z,.363,.462,.323,0xcf9b62);
          cyl(a,v+.826,z,.187,.117,.14,light);
          cyl(a,v+.763,z,.145,.151,.08,wood);
          continue;
        }
        for(const q of [-1,1]){
          for(const t of [-1,1]){
            box(a+t*.405,v+.205,z+.402*q,.07,.41,.08,wood);
            for(const h of [.079,.216,.353])
              cyl(a+t*.405,v+h,z+.499*q,.012,.012,.008,brass,8,PI/2);
          }
          for(let j=0;j<3;j++){
            const h=v+.079+j*.137;
            box(a,h,z+.471*q,.987,.097,.053,[0x985529,oak,0xbe8045][j]);
            box(a+.468*q,h,z,.053,.097,.89,wood);
            box(a,h+.045,z+.496*q,.979,.008,.005,0xe0a361);
          }
        }
        box(a,v+.29,z,.921,.069,.902,wood);
        const bed=v+.3245;
        if(type==='hops'){
          fillHops??=hopCrates(k);
          fillHops(a,bed,z,s);
        }
        else if(type==='fruit')orchard(a,bed,z,s,false);
        else if(type==='ginger'&&s>0)orchard(a,bed,z,s,true);
        else if(type==='ginger')rhizomes(a,bed,z);
        else if(type==='peas'&&s>0)protein(a,bed,z);
        else grain(a,bed,z,type==='peas',s>0);
      }
    }
  }

  // One instanced wheel (rim, spokes, paddles) is animated as a unit.
  function wheel(x,y,z,r){
    const T=k.THREE,g=new T.BoxGeometry(),m=new T.MeshLambertMaterial();
    const rotor=new T.InstancedMesh(g,m,42),t=new T.Object3D();
    let j=0;
    function part(a,d,w,h,l,c){
      t.rotation.z=a;t.position.set(-sin(a)*d,cos(a)*d,0);
      t.scale.set(w,h,l);t.updateMatrix();
      rotor.setMatrixAt(j,t.matrix);rotor.setColorAt(j++,new T.Color(c));
    }
    for(let i=0;i<18;i++){
      const a=i*PI/9;
      part(a,r*.9,.328*r,.09*r,.47,wood);
      part(a,r,.084*r,.218*r,.63,oak);
      if(i%3===0)part(a,r*.455,.082*r,r*.914,.22,brass);
    }
    rotor.position.set(x,y,z);k.scene.add(rotor);
    k.tick(t=>{if(!k.state.reduced)rotor.rotation.z=-t*.37});
    cyl(x,y,z,.142,.142,.953,iron,16,PI/2);
    cyl(x,y,z+.484,.113,.113,.091,brass,12,PI/2);
  }
  function tank(x,y,z,r,c,conical=false){
    const steelBody=c===steel;
    for(const s of [-1,1])for(const q of [-1,1])cyl(x+.55*r*s,y+.21,z+.55*r*q,.058,.089,.42,iron);
    cyl(x,y+1.03,z,r,r,1.39,c,28);
    for(const h of [.386,.58,1.495,1.683])cyl(x,y+h,z,r+.035,r+.035,.063,steelBody?iron:brass,28);
    if(conical)cyl(x,y+2.015,z,.172,r,.623,c,28);
    else ball(x,y+1.715,z,r,.461,r,c,22);
    cyl(x,y+2.364,z,.16,.195,.72,c,16);
    cyl(x,y+2.693,z,.198,.192,.081,brass,16);
    for(const [rad,offset,col] of [[.236,.015,iron],[.202,.061,brass],[.157,.106,glass]])
      cyl(x,y+1.162,z+r+offset,rad,rad,.082,col,20,PI/2);
    for(let j=0;j<8;j++)ball(x+.198*cos(j*PI/4),y+1.162+.198*sin(j*PI/4),z+r+.11,.021,.021,.031,iron,6);
    cyl(x,y+.779,z+r+.032,.047,.047,.317,brass,10,PI/2);
    cyl(x,y+.74,z+r+.185,.044,.044,.136,brass,10);
    for(let j=0;j<4;j++)box(x-.437,y+.94+j*.146,z+r*.927,.129,.031,.069,steelBody?cream:light);
  }
  function display(model,y){
    const z=-3.4;
    for(const s of [-1,1]){
      if(y<0||id==='library'||id==='clocktower'){
        shelf(s*4.24,y,-7.16,!['mill','cask','culture'].includes(id));
        block(s*4.24,-7.16,2.61,.78,y,y+2.8);
      }else{
        block(s*5.22,-6.85,.92,.92,y,y+2.3);
        cyl(s*5.22,y+.369,-6.85,.438,.301,.738,accent,12);
        cyl(s*5.22,y+.722,-6.85,.463,.455,.079,brass,12);
        cyl(s*5.22,y+1.225,-6.85,.065,.09,1.2,wood,8);
        for(const h of [1.47,1.92])leaves(s*5.22,y+h,-6.85,.537);
      }
    }
    if(model==='barrels'){
      for(const h of [.18,1.33])box(0,y+h,z,4.22,.182,1.52,wood);
      for(let row=0;row<2;row++)for(let j=0;j<4-row;j++){
        const a=(j-(3-row)*.5)*1.034,v=y+.757+1.15*row;
        for(const s of [-1,1]){
          cyl(a,v,z+.355*s,s>0?.413:.495,s>0?.495:.413,.71,oak,20,PI/2);
          for(const dist of [.146,.615])cyl(a,v,z+s*dist,.516-.107*dist,.516-.107*dist,.065,iron,20,PI/2);
        }
        cyl(a,v,z+.719,.353,.353,.024,wood,20,PI/2);
        cyl(a,v-.144,z+.784,.046,.046,.142,brass,12,PI/2);
      }
    }else if(['kettle','still','blender','tanks'].includes(model)){
      const c=model==='tanks'||model==='blender'?steel:copper;
      for(const s of [-1,1])tank(s*1.032,y,z,.827,c,model==='still'||model==='blender');
      for(const s of [-1,1]){
        cyl(s*1.032,y+2.85,z,.119,.119,.323,c);
        ball(s*1.032,y+3.018,z,.149,.149,.149,brass);
      }
      rod([-1.032,y+3.018,z],[1.032,y+3.018,z],.117,c,14);
      if(model==='blender'||model==='kettle'){
        cyl(0,y+3.028,z+.195,.244,.244,.231,iron,20,PI/2);
        cyl(0,y+3.028,z+.319,.201,.201,.041,cream,20,PI/2);
        box(.051,y+3.063,z+.345,.029,.188,.021,accent,-.17,0,-.632);
      }
    }else if(model==='counter'||model==='banquet'){
      bench(0,y,z,4.31,1.724,cream);
      if(model==='counter'){
        box(0,y+.425,z+.794,4.27,.85,.133,wood);
        for(let j=-3;j<=3;j++){
          box(j*.593,y+.424,z+.881,.534,.635,.061,accent);
          goblet(j*.574,y+.951,z+.54,0xe07b2e);
          bottle(j*.559,y+.96,z-.54,j%2?0x207066:0x962e38,.593);
        }
        cyl(0,y+1.447,z,.124,.164,1,brass,20);
        rod([-1.17,y+1.89,z],[1.17,y+1.89,z],.083,brass,14);
        for(let j=-2;j<=2;j++){
          cyl(j*.546,y+1.788,z+.077,.049,.056,.242,brass);
          cyl(j*.546,y+2.057,z,.067,.041,.296,j%2?accent:iron);
        }
      }else for(const a of [-1.432,-.48,.48,1.432]){
        place(a,y+.95,z+.35);bottle(a,y+.95,z-.53,0x8c2331,.526);
      }
    }else if(model==='press'||model==='hoist'){
      for(const s of [-1,1]){
        box(1.53*s,y+1.494,z,.256,2.988,.41,wood);
        box(1.53*s,y+.184,z,.575,.368,1.9,iron);
        for(const d of [.564,2.42])box(1.53*s,y+d,z,.319,.161,.453,brass);
      }
      box(0,y+2.916,z,3.698,.289,.561,wood);
      if(model==='press'){
        cyl(0,y+.225,z,1.024,1.021,.37,iron,24);
        for(let j=0;j<20;j++){
          const a=j*PI/10;
          box(.865*sin(a),y+.964,z+.865*cos(a),.235,1.19,.128,oak,a);
        }
        for(const h of [.53,1.38])cyl(0,y+h,z,.958,.958,.108,iron,24);
        cyl(0,y+1.549,z,.806,.806,.149,oak,24);
        cyl(0,y+2.242,z,.107,.107,1.292,iron);
        for(let j=0;j<12;j++)cyl(0,y+1.701+.09*j,z,.149,.149,.031,brass);
        box(0,y+2.45,z,2.021,.089,.101,iron,.216);
      }else{
        wheel(0,y+2.215,z,.654);
        for(const s of [-1,1])cyl(s*.625,y+1.721,z,.022,.022,1.073,light);
        box(0,y+1.139,z,1.641,.167,1.452,wood);
        for(const a of [-.33,.33])ball(a,y+1.473,z,.323,.392,.318,light);
      }
    }else if(model==='wheel'||model==='grind'){
      if(model==='wheel'){
        box(0,y+.056,z,4.25,.112,2.21,0x4b98a5);
        for(const s of [-1,1])box(0,y+.123,z+1.073*s,4.27,.246,.141,wood);
        wheel(0,y+1.747,z,1.407);
        box(0,y+.881,z-.394,.29,1.762,.243,iron);
      }else{
        cyl(0,y+.235,z,1.16,1.193,.47,wood,26);
        for(const h of [.602,.926])cyl(0,y+h,z,1.054,1.054,.29,0xaa9d83,32);
        for(const s of [-1,1])box(s*1.37,y+1.213,z,.192,2.426,.191,wood);
        box(0,y+2.389,z,3.09,.226,.277,oak);
        cyl(0,y+1.512,z,.145,.137,1.09,iron,12);
        cyl(0,y+2.129,z,.773,.157,.744,oak,4,0,PI/4);
        cyl(0,y+2.529,z,.636,.636,.089,light,4,0,PI/4);
      }
    }else if(model==='tree'){
      for(let j=-1;j<=1;j++){
        const x=j*1.276;
        cyl(x,y+.428,z,.603,.427,.856,accent,14);
        cyl(x,y+.804,z,.633,.638,.132,brass,14);
        cyl(x,y+1.481,z,.069,.106,1.327,wood);
        for(const s of [-1,1]){
          rod([x,y+1.207,z],[x+s*.571,y+2.206,z],.053,wood);
          leaves(x+s*.43,y+2.206,z,.565);
          leaves(x,y+2.657,z,.567);
        }
        for(let j=0;j<8;j++)ball(x+.55*cos(j*2.52),y+2.014+.721*sin(j*1.21)**2,z+.509,.107,.108,.107,id==='source'?0xce302a:0xf0a424,9);
      }
    }else if(model==='bell'){
      for(const s of [-1,1])box(1.427*s,y+1.537,z,.264,3.074,.448,wood);
      box(0,y+3.091,z,3.45,.278,.539,wood);
      cyl(0,y+2.931,z,.109,.131,.436,iron);
      ball(0,y+2.35,z,.596,.44,.596,brass,20);
      cyl(0,y+1.92,z,.574,.796,1.022,brass,30);
      cyl(0,y+1.269,z,.792,1.146,.319,brass,30);
      cyl(0,y+1.069,z,1.176,1.177,.107,copper,30);
      ball(0,y+1.003,z,.2,.24,.202,iron);
    }else if(model==='clock'){
      box(0,y+1.639,z,2.301,3.278,.728,wood);
      box(0,y+.862,z+.375,1.91,1.288,.122,iron);
      for(const a of [-.736,0,.736]){
        cyl(a,y+.966,z+.481,.032,.032,1.011,brass,10);
        cyl(a,y+.537,z+.49,.132,.132,.388,brass,12);
      }
      for(const [r,c,d] of [[1.21,oak,.33],[1.106,brass,.47],[1.019,cream,.538]])
        cyl(0,y+2.453,z+d,r,r,.141,c,36,PI/2);
      for(let j=0;j<12;j++){
        const a=j*PI/6;
        box(.851*cos(a),y+2.453+.851*sin(a),z+.627,.158,.057,.031,iron,0,0,a);
      }
      for(const a of [.65,2.475])rod([0,y+2.453,z+.683],[.73*cos(a),y+2.453+.73*sin(a),z+.683],.042,iron);
      ball(0,y+2.453,z+.694,.089,.089,.089,brass);
    }else if(model==='relief'){
      bench(0,y,z,4.238,2.085,0x839259);
      for(let j=-6;j<=6;j++){
        const x=j*.303;
        box(x,y+.964,z+.239*sin(j*.751),.395,.035,.236,glass,-.448*cos(j*.751));
        if(j%2===0)for(const s of [-1,1])cyl(x,y+1.159,z+.61*s,.019,.299,.428+.289*sin(j)**2,0x476250,7);
      }
    }else{
      cyl(0,y+.381,z,.32,.846,.763,wood,20);
      cyl(0,y+.773,z,1.13,1.12,.178,brass,30);
      const rings=model==='orrery'?[.638,.907,1.236]:[1.056];
      ball(0,y+1.887,z,model==='globe'?.919:.281,model==='globe'?.919:.281,model==='globe'?.919:.281,model==='globe'?0x306889:lamp,28);
      for(const r of rings){
        const tilt=model==='globe'?.219:r*3;
        const point=a=>[r*cos(a),y+1.887+r*sin(a)*cos(tilt),z+r*sin(a)*sin(tilt)];
        for(let i=0;i<36;i++)rod(point(i*PI/18),point((i+1)*PI/18),.028,brass,6);
        if(model==='orrery')ball(...point(r*12),.156,.156,.156,copper,12);
      }
      if(model==='globe')for(let j=0;j<35;j++){
        const a=j*2.41,b=.76*sin(3*a);
        ball(.873*cos(a)*cos(b),y+1.887+.873*sin(b),z+.873*sin(a)*cos(b),.119,.164,.114,0xbaa05f,8);
      }
    }
  }
}
