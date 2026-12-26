import {paintContext,paintedTexture} from './surface-texture.js';
import {steepCrops} from './steep-crops.js';
import {vineyard} from './vineyard.js';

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
        if(o.material.map)assets.add(o.material.map);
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
    const m=place(new T.Mesh(g,c?.isMaterial?c:paint(c)),p,x,y,z);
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
  // A hopper or kettle of ingredients takes one draw per moving group.
  function seeds(p,n,recipe,geometry=sphere,material=paint(0xffffff)){
    const m=new T.InstancedMesh(geometry,material,n),o=new T.Object3D();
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

function sorting({T,root,group,box,cyl,base,mesh}){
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
  const vines=vineyard({THREE:T});
  function bunch(x,y,z,a){
    const p=group(x,y,z);p.rotation.y=a;
    // The stalk lies across the table. Offset the wider shoulder to the
    // left so that the bunch balances on the same point as the animation.
    const berries=mesh(vines.fruit,vines.mat,-.067,-.015,0,p);
    berries.rotation.z=tau/4-.091;
    berries.scale.setScalar(1.07);
    return p;
  }
  function leaf(x,y,z,a){
    const p=group(x,y,z);p.rotation.y=a;
    const blade=mesh(vines.blade,vines.mat,0,0,0,p);
    blade.scale.setScalar(.092);blade.rotation.x=tau/4;
    cyl(0,.003,.018,.0025,.042,0x9eaa54,p).rotation.x=tau/4;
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
      1.331-.225*infeed+.246*sin(reject*Math.PI)+.148*sin(infeed*Math.PI)+.01*reject,.097);
    loose.rotation.y=.24+reject*2.71;
    loose.rotation.x=.18+.827*sin(reject*Math.PI);
  }};
}

// Unbranded kraft pouch. The seal, valve and printed panel each occupy a
// different area so that the jaws never crush the valve when they close.
function coffeePanel(T){
  const material=new T.MeshStandardMaterial({color:0xfff0cf,roughness:.8});
  if(typeof document==='undefined')return material;
  const card=document.createElement('canvas');
  card.width=384;card.height=256;
  const c=paintContext(card);
  c.fillStyle='#124039';c.fillRect(0,0,384,256);
  c.lineWidth=4;c.strokeStyle='#eac380';c.strokeRect(9,9,366,238);
  c.fillStyle='#f4bd70';
  for(const s of [-1,1]){
    c.fillRect(47+(s+1)*93,58,105,3);
    c.beginPath();c.ellipse(193+7*s,58,13,27,.43,0,tau);c.fill();
  }
  c.strokeStyle='#124039';c.beginPath();c.moveTo(207,29);c.bezierCurveTo(179,45,213,68,178,86);c.stroke();
  c.textAlign='center';c.fillStyle='#fff6dc';
  c.font='bold 68px Georgia,serif';c.fillText('COFFEE',192,157,325);
  c.fillStyle='#f4bd70';c.font='bold 27px sans-serif';c.fillText('W H O L E   B E A N',192,212);
  material.map=paintedTexture(card,2);material.map.colorSpace=T.SRGBColorSpace;
  return material;
}

// Join both walls through an inward pleat. Morph the entire opening as the
// jaws close so that even from the side the beans fall into a continuous bag.
function pouchMouth(T){
  function profile(z,x){
    return [[-.155,z],[.155,z],[x,0],[.155,-z],[-.155,-z],[-x,0]];
  }
  function fold(shut){
    const base=profile(.095,.144),rim=shut?profile(.008,.087):profile(.089,.136);
    const pos=[],indices=[];
    for(let i=0;i<6;i++){
      const j=(i+1)%6;
      for(const [ring,y] of [[base,.248],[rim,.421]]){
        for(const n of [i,j])pos.push(ring[n][0],y,ring[n][1]);
      }
      const n=i*4;
      indices.push(n,n+1,n+3,n,n+3,n+2);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setIndex(indices);g.computeVertexNormals();
    return g;
  }
  const open=fold(false),shut=fold(true);
  for(const key of ['position','normal'])open.morphAttributes[key]=[shut.attributes[key]];
  return open;
}

function packer({T,root,box,cyl,ring,profile,base,seeds,group,dial,mesh}){
  base(2.48,.94,.552);
  box(0,.601,0,2.403,.048,.523,iron);
  for(let i=-13;i<=13;i++)cyl(i*.088,.639,0,.033,.519,steel).rotation.x=tau/4;
  for(const x of [-.704,.629])box(x,1.106,-.363,.101,1.061,.1,green);
  box(0,1.589,-.34,1.537,.154,.135,green);
  const u=-.35;
  profile([[.072,1.187],[.072,1.398],[.321,1.719],[.321,1.967],[.296,1.967],[.296,1.817],[0,1.817]],copper,u,0,0);
  for(const [r,y] of [[.325,1.957],[.319,1.718],[.08,1.392]])ring(u,y,0,r,.018,gold);
  cyl(u,1.862,0,.30,.065,coffee);
  const bean=steepCrops({THREE:T}).model('roast');
  seeds(root,110,i=>{
    const a=i*2.4,r=.276*Math.sqrt(i/110);
    const w=.031+.004*cos(i*3);
    return [u+r*cos(a),1.949-.043*r/.28,r*sin(a),w,w,w,i%3?0xffffff:0xe7c3af,i*.59,.43*sin(i),.18*cos(i)];
  },...bean);
  const needle=dial(u,1.654,.348,.128);
  box(u,1.346,0,.256,.076,.204,green);
  const slide=box(u,1.301,0,.221,.017,.187,gold);
  const beans=[];
  for(let i=0;i<13;i++){
    const drop=mesh(...bean,u+.046*sin(i*7),1.14,.036*cos(i));
    drop.scale.setScalar(.022);drop.rotation.x=i;
    beans.push(drop);
  }
  const jaws=[-1,1].map(s=>{
    const p=group(.35,1.063,s*.18);
    box(0,0,0,.45,.069,.086,copper,p);
    for(const x of [-.127,.127])box(x,.196,0,.034,.377,.036,steel,p);
    return p;
  });
  box(.35,1.47,0,.54,.276,.629,green);
  for(const [x,c] of [[.262,gold],[.37,ivory],[.478,red]])cyl(x,1.468,.321,.025,.032,c).rotation.x=tau/4;
  const bags=[],mouth=pouchMouth(T);
  const panel=new T.PlaneGeometry(.219,.146),print=coffeePanel(T);
  // A recessed pleat along each side gives the filled bag its depth.
  const outline=new T.Shape([[-.15,-.09],[.15,-.09],[.156,-.061],[.139,0],[.156,.061],
    [.15,.09],[-.15,.09],[-.156,.061],[-.139,0],[-.156,-.061]].map(([x,z])=>new T.Vector2(x,z)));
  const body=new T.ExtrudeGeometry(outline,{depth:.24,bevelSize:.006,bevelThickness:.008,bevelSegments:2});
  body.rotateX(-tau/4);
  for(let j=0;j<5;j++){
    const p=group(0,.674,0);
    mesh(body,honey,0,.008,0,p);
    mesh(panel,print,0,.116,.097,p);
    cyl(0,.232,.1,.03,.013,iron,p).rotation.x=tau/4;
    cyl(0,.232,.109,.022,.006,gold,p).rotation.x=tau/4;
    cyl(0,.232,.112,.007,.003,iron,p).rotation.x=tau/4;
    const folds=mesh(mouth,honey,0,0,0,p);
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
      folds.morphTargetInfluences[0]=shut;
      seam.visible=shut>.92;
    });
  }};
}

// A roselle calyx is a cup of five joined sepals, with narrow free tips.
// Ribs, ruffles and the dark opening remain visible as the cups turn.
function roselle(T){
  const xyz=[],tints=[],faces=[];
  for(let j=0;j<=7;j++)for(let i=0;i<=40;i++){
    const a=i*tau/40,t=j/7,lobe=.5+.5*cos(a*5),fold=.04*sin(a*15+8*t);
    const r=[.019,.51,.72,.8,.84,.87,.9,1][j]*(.83+.18*lobe+fold);
    const y=[-.63,-.57,-.37,-.16,.05,.17,.29,.37][j]+lobe*t**5*(.64+.19*sin(3*a));
    xyz.push(sin(a)*r,y,cos(a)*r);
    const tint=new T.Color(0x570927).lerp(new T.Color(0xeb264d),t*(.48+.47*lobe)+fold);
    tints.push(tint.r,tint.g,tint.b);
    const n=j*41+i;
    if(i&&j)faces.push(n-42,n-41,n,n-42,n,n-1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  g.setIndex(faces);g.computeVertexNormals();
  return [g,new T.MeshStandardMaterial({vertexColors:true,roughness:.51,side:T.DoubleSide})];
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
  seeds(cups,22,i=>{
    const a=2.39*i,r=i%2?.339+.028*cos(3*i):.454+.013*sin(2*i);
    const w=.045+.006*sin(i*7);
    return [r*cos(a),.003+.01*cos(3*i),r*sin(a),w,w,w,i%2?0xffddde:0xffffff,a,.74*sin(a),.75*cos(i)];
  },...roselle(T));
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
