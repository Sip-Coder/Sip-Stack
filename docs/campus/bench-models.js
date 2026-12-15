// Campus demonstrations for the three benches without a matching gallery
// model. All motion is seekable so the same pose works in the paused view.
const part=(name,note,...position)=>({name,note,position});
const models={
  'wine-sort':{
    academy:'wine',build:sorting,title:'Hand sorting table',
    description:'Follow a harvested bunch from the picking crate to the clean fruit waiting for the crusher.',
    demoSteps:[
      'The sorter lifts a bunch from the shallow field crate and spreads it on the table.',
      'A loose vine leaf goes into the reject tray, away from the grapes.',
      'The sound bunch joins the fruit ready for destemming.'
    ],
    parts:[
      part('Picking crate','A shallow layer keeps the weight of the upper grapes from crushing the fruit below. The crew checks one crate at a time.',-.93,1.13,0),
      part('Inspection surface','Under the lamp, the sorter can see loose leaves, damaged berries and other debris between the clusters. This is a hand inspection.',0,.935,.24),
      part('Reject tray','Leaves and damaged fruit stay apart from the selected bunches. The sound fruit still has stems, which the next machine removes.',.99,1.01,.13)
    ]
  },
  'leaf-bag':{
    academy:'coffee',build:packer,title:'Whole-bean hopper & valve bag sealer',
    description:'A measured portion of roasted coffee drops into an open bag. A separate pair of jaws closes the top above the valve.',
    demoSteps:[
      'The weighing hopper releases a portion into the open bag beneath the spout.',
      'After the gate closes, the conveyor indexes the filled bag to the sealing jaws.',
      'The jaws press the top seam together. The small round valve stays clear of the seal.'
    ],
    parts:[
      part('Weigh hopper','A gate holds the roasted beans while the packer measures a portion. The short drop helps keep the opening of the bag clean.',-.35,1.69,.24),
      part('Sealing jaws','Two heated faces come together above the beans. A clear strip of packaging material lets the layers meet across the full width.',.35,1.06,.18),
      part('One-way valve','Roasted beans continue to release carbon dioxide. The valve lets gas escape from the sealed bag while limiting the entry of outside air.',1.05,.942,.122)
    ]
  },
  'trade-steep':{
    academy:'regional',build:kettle,title:'Hibiscus kettle & paddle',
    description:'Watch dried hibiscus calyces circulate in hot water as their colour spreads through an agua de jamaica infusion.',
    demoSteps:[
      'The red calyces float in the hot water. Their cup-shaped folds open as they soften.',
      'The paddle moves the submerged pieces through the water, spreading the ruby colour.',
      'The infusion and softened calyces are ready for straining. The next station removes the solids.'
    ],
    parts:[
      part('Hibiscus calyces','The red cup that surrounds the developing seed pod supplies the drink’s colour and tartness. The maker uses the dried cups.',-.29,1.051,.206),
      part('Stirring paddle','The broad blade sweeps through the liquid below the surface, circulating the infusion and wetting floating pieces.',.085,1.36,0),
      part('Kettle and liner','A bright metal liner separates the tart drink from the copper exterior. The gauge on the front helps the maker follow the temperature.',0,.694,.605)
    ]
  }
};
export function benchModel(stop,academy){
  const entry=models[stop?.id??stop];
  if(!entry?.build||entry.academy!==(academy?.id??academy))return null;
  return {...entry,build(){
    const {root,update}=entry.build(workbench(THREE));
    function dispose(){
      const assets=new Set();
      root.traverse(o=>{
        if(!o.isMesh)return;
        assets.add(o.geometry);
        assets.add(o.material);
        if(o.isInstancedMesh)assets.add(o);
      });
      root.removeFromParent();
      root.clear();
      for(const asset of assets)asset.dispose();
    }
    return {root,update,dispose};
  }};
}

const tau=Math.PI*2,{sin,cos}=Math;
const copper=0xc06c39,gold=0xe2aa55,steel=0xb9cecc,iron=0x263a40,green=0x165349,
  wood=0x95512b,honey=0xc28a4d,ivory=0xffe7b6,red=0x992643,coffee=0x482419;
function ramp(f,start,end){
  const t=Math.max(0,Math.min(1,(f-start)/(end-start)));
  return t*t*(3-2*t);
}

function workbench(T){
  const root=new T.Group(),materials=new Map();
  const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,16,10);
  function paint(color){
    if(!materials.has(color)){
      const metal=[gold,copper,steel,iron].includes(color);
      materials.set(color,new T.MeshStandardMaterial({color,roughness:metal?.31:.6,metalness:metal?.66:.04,side:T.DoubleSide}));
    }
    return materials.get(color);
  }
  function place(obj,p,x,y,z){
    obj.position.set(x,y,z);p.add(obj);return obj;
  }
  const group=(x=0,y=0,z=0,p=root)=>place(new T.Group(),p,x,y,z);
  function mesh(g,c,x,y,z,p=root){
    const m=place(new T.Mesh(g,paint(c)),p,x,y,z);
    m.castShadow=m.receiveShadow=true;return m;
  }
  function box(x,y,z,w,h,d,c,p){
    const m=mesh(cube,c,x,y,z,p);m.scale.set(w,h,d);return m;
  }
  function cyl(x,y,z,r,h,c,p,rb=r){
    return mesh(new T.CylinderGeometry(r,rb,h,36),c,x,y,z,p);
  }
  function ring(x,y,z,r,b,c,p){
    const m=mesh(new T.TorusGeometry(r,b,8,56),c,x,y,z,p);m.rotation.x=tau/4;return m;
  }
  function profile(points,c,x,y,z,p){
    return mesh(new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),64),c,x,y,z,p);
  }
  // A full tray of fruit or beans takes one draw per moving group.
  function seeds(p,n,recipe){
    const m=new T.InstancedMesh(sphere,paint(0xffffff),n),o=new T.Object3D();
    for(let i=0;i<n;i++){
      const [x,y,z,w,h,d,c,ry=0,rx=0,rz=0]=recipe(i);
      o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);
      o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(c));
    }
    m.castShadow=m.receiveShadow=true;p.add(m);return m;
  }
  function dial(x,y,z,r){
    const p=group(x,y,z);p.scale.setScalar(r);
    for(const [d,s,c] of [[0,1,gold],[.09,.87,ivory],[.224,.1,iron]])
      cyl(0,0,d,s,.155,c,p).rotation.x=tau/4;
    for(let i=-6;i<=6;i++){
      const a=i*.386;
      box(.72*sin(a),.72*cos(a),.186,.037,i%3?.127:.226,.023,i>4?red:iron,p).rotation.z=-a;
    }
    const needle=group(0,0,.214,p);
    box(0,.259,0,.071,.81,.045,red,needle);
    return needle;
  }
  function base(w,d,y){
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        const x=s*(w/2-.109),z=t*(d/2-.101);
        box(x,y/2,z,.089,y,.089,green);
        cyl(x,.039,z,.075,.078,iron);
        cyl(x,.09,z,.068,.029,gold);
      }
      box(0,.216,s*(d/2-.101),w-.183,.07,.072,green);
      box(0,y-.081,s*(d/2-.052),w-.07,.147,.088,green);
      box(0,y-.118,s*(d/2-.01),w-.051,.016,.014,gold);
    }
    box(0,y,0,w,.055,d,steel);
  }
  return {T,root,group,box,cyl,ring,profile,seeds,dial,base,mesh};
}

function sorting({T,root,group,box,cyl,seeds,base,mesh}){
  base(2.57,.94,.872);
  for(const s of [-1,1]){
    const x=.954*s;
    box(x,.924,0,.559,.044,.797,wood);
    for(const t of [-1,1]){
      box(x+t*.266,1.026,0,.034,.203,.805,honey);
      for(const h of [.978,1.078])box(x,h,t*.392,.573,.077,.03,wood);
      for(const a of [-1,1])cyl(x+a*.228,1.078,t*.41,.012,.017,gold).rotation.x=tau/4;
    }
    box(s*.632,1.238,-.405,.042,.694,.055,green);
    box(0,.93,s*.417,1.276,.067,.034,iron);
  }
  box(0,1.605,-.351,1.421,.096,.193,green);
  box(0,1.553,-.336,1.292,.021,.151,ivory);
  box(0,1.595,-.25,1.402,.019,.018,gold);
  function bunch(x,y,z,a){
    const p=group(x,y,z);p.rotation.y=a;
    seeds(p,34,i=>{
      const u=i/34,r=.03+.061*(1-u),b=i*2.4;
      return [(u-.5)*.235,r*cos(b),r*sin(b),.039,.038,.04,
        [0x4f2656,0x703562,0x381d3e,0x622958][i%4]];
    });
    cyl(-.136,.017,0,.01,.193,0x5a672e,p).rotation.z=1.2;
    return p;
  }
  const shape=new T.Shape();
  [[0,0],[-.8,.28],[-.52,.49],[-.88,.96],[-.31,.82],[0,1.49],[.31,.82],[.88,.96],[.52,.49],[.8,.28],[0,0]]
    .forEach(([x,y],i)=>shape[i?'lineTo':'moveTo'](x*.087,y*.1));
  const blade=new T.ShapeGeometry(shape);
  function leaf(x,y,z,a){
    const p=group(x,y,z);p.rotation.y=a;
    mesh(blade,0x63833a,0,0,0,p).rotation.x=-tau/4;
    box(0,.004,-.051,.005,.006,.139,0x9eaa54,p);
    return p;
  }
  for(let i=0;i<4;i++)bunch(-1.063+(i%2)*.219,1.051,Math.floor(i/2)*.314-.145,1.56);
  for(let i=0;i<12;i++){
    const sprig=leaf(.854+.202*(i%2),.957+i*.014,.207-.104*Math.floor((i%8)/2),i*2.52);
    sprig.rotation.order='YXZ';
    sprig.rotation.x=.28+(i%3)*.19;
  }
  bunch(-.317,1.026,-.206,.19);
  bunch(.407,1.021,-.182,.39);bunch(.385,1.021,.18,-.32);
  const fruit=bunch(-.94,1.244,0,.15),loose=leaf(-.848,1.349,.082,.28);
  return {root,update(f){
    const infeed=ramp(f,.024,.33),out=ramp(f,.67,.935),reject=ramp(f,.364,.66);
    const a=infeed+out;
    fruit.position.set(-.957+.778*infeed+.25*out,1.249-.229*infeed+.157*sin(a*Math.PI*1.08)**2,.049);
    fruit.rotation.y=.25-.53*infeed+.58*out;
    loose.position.set(fruit.position.x+.083+.99*reject-.25*out,
      1.352-.225*infeed+.246*sin(reject*Math.PI)+.148*sin(infeed*Math.PI)+.01*reject,.097);
    loose.rotation.y=.24+reject*2.71;
    loose.rotation.x=.18+.827*sin(reject*Math.PI);
  }};
}

function packer({root,box,cyl,ring,profile,base,seeds,group,dial}){
  base(2.48,.94,.552);
  box(0,.601,0,2.403,.048,.523,iron);
  for(let i=-13;i<=13;i++)cyl(i*.088,.639,0,.033,.519,steel).rotation.x=tau/4;
  for(const x of [-.704,.629])box(x,1.106,-.363,.101,1.061,.1,green);
  box(0,1.589,-.34,1.537,.154,.135,green);
  const u=-.35;
  profile([[.072,1.187],[.072,1.398],[.321,1.719],[.321,1.967],[.296,1.967],[.296,1.817],[0,1.817]],copper,u,0,0);
  for(const [r,y] of [[.325,1.957],[.319,1.718],[.08,1.392]])ring(u,y,0,r,.018,gold);
  cyl(u,1.862,0,.30,.065,coffee);
  seeds(root,110,i=>{
    const a=i*2.4,r=.276*Math.sqrt(i/110);
    return [u+r*cos(a),1.948-.043*r/.28,r*sin(a),.031,.019,.021,i%3?coffee:0x693b21,i*.59];
  });
  const needle=dial(u,1.654,.303,.128);
  box(u,1.346,0,.256,.076,.204,green);
  const slide=box(u,1.301,0,.221,.017,.187,gold);
  const beans=[];
  for(let i=0;i<13;i++)beans.push(cyl(u+.046*sin(i*7),1.14,.036*cos(i),.012,.036,coffee));
  const jaws=[-1,1].map(s=>{
    const p=group(.35,1.063,s*.18);
    box(0,0,0,.45,.069,.086,copper,p);
    for(const x of [-.127,.127])box(x,.196,0,.034,.377,.036,steel,p);
    return p;
  });
  box(.35,1.47,0,.54,.276,.629,green);
  for(const [x,c] of [[.262,gold],[.37,ivory],[.478,red]])cyl(x,1.468,.321,.025,.032,c).rotation.x=tau/4;
  const bags=[];
  for(let j=0;j<5;j++){
    const p=group(0,.674,0);
    box(0,.129,0,.31,.256,.18,honey,p);
    box(0,.12,.094,.214,.126,.011,ivory,p);
    for(let i=0;i<3;i++)box(0,.087+i*.029,.101,i===2?.147:.08,.009,.006,green,p);
    cyl(0,.263,.1,.033,.021,iron,p).rotation.x=tau/4;
    cyl(0,.263,.114,.021,.009,gold,p).rotation.x=tau/4;
    const folds=[-1,1].map(s=>box(0,.34,s*.085,.312,.169,.014,honey,p));
    const seam=box(0,.42,0,.322,.027,.038,green,p);
    bags.push({p,folds,seam});
  }
  return {root,update(f){
    const release=ramp(f,.028,.095)-ramp(f,.25,.313),shift=ramp(f,.356,.639);
    const seal=ramp(f,.681,.803),close=seal-ramp(f,.909,.993);
    needle.rotation.z=.91-1.754*(ramp(f,.06,.316)-ramp(f,.57,.94));
    slide.position.x=u-.164*release;
    beans.forEach((m,i)=>{
      m.visible=f>.047&&f<.326;
      m.position.y=1.188-.256*((f*9+i/13)%1)**2;
      m.rotation.z=i*.285+tau*f;
    });
    jaws.forEach((m,i)=>m.position.z=(i?1:-1)*(.202-.142*close));
    bags.forEach(({p,folds,seam},i)=>{
      const x=u+(i-2+shift)*.7;
      p.position.x=x;p.visible=x>=-1.201&&x<1.201;
      p.scale.x=Math.max(.001,Math.min(1,(1.201-Math.abs(x))/.144));
      const shut=i>2?1:i===2?seal:0;
      folds.forEach((m,j)=>{
        const s=j?1:-1;
        m.position.z=s*(.086-.04*shut);m.rotation.x=-s*.47*shut;
      });
      seam.visible=shut>.92;
    });
  }};
}

function kettle({T,root,box,cyl,ring,profile,seeds,group,dial,mesh}){
  cyl(0,.091,0,.484,.182,green,root,.536);
  ring(0,.081,0,.523,.016,gold);
  for(let i=0;i<20;i++){
    const a=i*tau/20;
    box(.407*sin(a),.211,.407*cos(a),.046,.094,.097,iron).rotation.y=a;
  }
  profile([[0,.232],[.36,.234],[.48,.281],[.545,.371],[.569,.528],[.569,1.103],[.533,1.111]],copper,0,0,0);
  profile([[.555,1.11],[.531,1.11],[.531,.973],[0,.973]],steel,0,0,0);
  for(const [r,y,b] of [[.557,1.114,.027],[.573,.932,.012],[.573,.482,.012],[.498,.312,.019]])ring(0,y,0,r,b,gold);
  for(const s of [-1,1]){
    for(const z of [-.141,.141]){
      box(s*.647,.859,z,.22,.039,.047,gold);
      cyl(s*.548,.859,z,.062,.063,copper).rotation.z=tau/4;
    }
    cyl(s*.735,.859,0,.048,.376,wood).rotation.x=tau/4;
    for(const z of [-.184,.184])cyl(s*.735,.859,z,.051,.048,gold).rotation.x=tau/4;
  }
  const needle=dial(0,.69,.58,.134);
  const infusion=mesh(new T.CylinderGeometry(.528,.528,.048,72),red,0,1.01,0);
  infusion.material=infusion.material.clone();infusion.material.roughness=.17;
  const pale=new T.Color(0xb1392d),deep=new T.Color(0x74112d);
  const paddle=group(),wooden=group(0,.868,0,paddle);
  cyl(0,.5,0,.026,.921,honey,wooden);
  box(0,.043,0,.178,.258,.029,wood,wooden);
  for(const h of [.176,.844,.887])cyl(0,h,0,.028,.018,gold,wooden);
  cyl(0,.964,0,.039,.15,wood,wooden);
  const cups=group();
  // Overlapping red sepals form each calyx. Their centres remain dark as
  // they turn, unlike the little pale bubbles near the rim.
  seeds(cups,22*6,i=>{
    const k=Math.floor(i/6),j=i%6,a=2.39*k,b=j*tau/5+k;
    const r=k%2?.339+.028*cos(3*k):.454+.013*sin(2*k);
    const w=j===5?0:.023;
    return [r*cos(a)+w*sin(b),.005+.01*cos(3*k),r*sin(a)+w*cos(b),
      .016,.029,.015,j===5?0x590824:j%2?0xc93557:0x8b192e,b,.551];
  });
  seeds(cups,48,i=>[.505*sin(i*.179),.002,.505*cos(i*.179),.009,.006,.01,0xf6b69d]);
  const waves=[.128,.231,.294].map(r=>ring(0,1.036,0,r,.0028,0xc34c5e));
  return {root,update(f){
    const a=f*tau*2;
    needle.rotation.z=.208-.782*ramp(f,0,.7);
    infusion.material.color.copy(pale).lerp(deep,ramp(f,.02,.911));
    cups.position.y=1.041+.003*sin(3*a);
    cups.rotation.y=a*.5;
    cups.scale.y=.61+.39*ramp(f,.04,.627);
    paddle.rotation.y=a;
    wooden.position.x=.16;
    wooden.rotation.z=.232+.061*sin(a*2);
    waves.forEach((w,i)=>w.scale.setScalar(1+.051*sin(a*2+.51*i)));
  }};
}
