import {seeded} from './seeded.js';
import {orchard} from './orchard.js';
import {spices} from './spice-samples.js';
import {steepCrops} from './steep-crops.js';
import {paintContext,paintedTexture} from './surface-texture.js';
// Steep guild winter garden. The footprint, aisle and stair surfaces load with
// the valley. The specimen benches and planting detail load on approach.
import {gardenGuide} from './botany.js';
const iron=0x204840, dark=0x163433, gold=0xdca744, brass=0x98642d,
      stone=0xe8c595, trim=0xf4deb3, tile=0xc9a174, terra=0xba6136, w=0x704324;
const {PI,sin,cos}=Math;
const TAU=PI*2, level=.046;
const gallery={edge:44,stair:-12.1,end:-5.8,deck:4.05};
const lab={z:-10.5,half:1.25};
const mix=(a,b,t)=>a+(b-a)*t;
// A sheet of baked colours keeps intricate tracery, leaves and mosaics cheap.
function sheet(k){
  const T=k.THREE, p=[], c=[], palette=new Map();
  function vert(a,col){
    p.push(a[0],a[1],a[2]);
    let tint=palette.get(col);
    if(!tint){tint=new T.Color(col);palette.set(col,tint)}
    c.push(tint.r,tint.g,tint.b);
  }
  function tri(a,b,d,col){vert(a,col);vert(b,col);vert(d,col)}
  function quad(a,b,e,d,col){tri(a,b,e,col);tri(e,d,a,col)}
  function finish(material){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.computeVertexNormals();
    const m=new T.Mesh(g,material||new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    m.receiveShadow=!material; m.castShadow=false;
    k.scene.add(m);
    return m;
  }
  return {tri,quad,finish,positions:p}
}

// Iron bars meet at their ends, so one open hollow section can draw the
// roof grid, decorative curls, handrails and grilles without hidden caps.
function tracery(k){
  const {THREE:T}=k, up=new T.Vector3(0,1,0);
  const fittings=[];
  function rod(a,b,r,c){
    if(r>.085)return k.rod(a,b,r,c);
    fittings.push({a,b,r,c});
  }
  function install(){
    const bars=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,4,1,true),
      new T.MeshLambertMaterial(),fittings.length);
    const point=new T.Vector3(),axis=new T.Vector3(),m=new T.Object3D(),color=new T.Color();
    for(let i=0;i<fittings.length;i++){
      const {a,b,r,c}=fittings[i];
      point.fromArray(a);axis.fromArray(b).sub(point);
      m.position.copy(point).addScaledVector(axis,.5);
      m.scale.set(r*1.08,axis.length(),r*1.08);
      m.quaternion.setFromUnitVectors(up,axis.normalize());
      m.updateMatrix();
      bars.setMatrixAt(i,m.matrix);
      bars.setColorAt(i,color.set(c));
    }
    bars.castShadow=true;bars.receiveShadow=true;k.scene.add(bars);
  }
  return {rod,install}
}

export function glass(k){
  const {THREE:T,block,box,cyl,ball}=k;
  const {mark}=gardenGuide(k);
  const ironwork=tracery(k),{rod}=ironwork;
  const rand=seeded(80), details=sheet(k), panes=sheet(k);
  const {quad,tri}=details;
  // North leads to the library, west to the river, south to the restaurant.
  // Keep a matching six-metre opening on the through paths.
  for(const s of [-1,1])for(const h of [-1,1]){
    block(34+s*9.05,h*16,11.9,.27);
  }
  // Three botanical beds and a seed nursery face the main aisle.
  const beds=[[25.6,-9.5,11,9.5],[25.8,9.5,11.35,9.6],[29.4,3.57,4.05,2.4],[29.4,-3.57,4.05,2.4],
              [24.1,14.65,8,.75],[46.6,10.5,3.25,8.4],[39.85,13.3,6.5,3.2]];
  for(const [x,z,b,d] of beds){
    block(x,z,b,d);
    mark('bed',x,.32,z,b,.54,d);
    box(x,.28,z,b,.48,d,terra);
    box(x,.12,z,b+.06,.09,d+.06,brass);
    box(x,.5,z,b+.09,.13,d+.09,stone);
    box(x,.576,z,b-.18,.04,d-.18,0x553726);
    box(x,.39,z,b+.025,.043,d+.025,brass);
  }
  // Broad step up an iron stair at the north end. Solid balustrades
  // bound the upper walk so the collision surface stays single valued.
  const low=36, {edge:high,deck}=gallery, rise=deck-level;
  const north=lab.z-lab.half,south=lab.z+lab.half;
  const stair=x=>level+Math.max(0,Math.min(1,(x-low)/(high-low)))*rise;
  const bridge=x=>level+.56*Math.max(0,sin(PI*(x-37)/7));
  k.floor((x,z)=>{
    if(x>=49&&x<=50&&z>=north&&z<=south)return deck;
    if(x<19||x>49||z< -16||z>16)return null;
    if(x>=low&&x<=high&&z>=-14.9&&z<=gallery.stair)return stair(x);
    if(x>=high&&z>=-14.9&&z<=gallery.end)return deck;
    if(x>=37&&x<=44&&Math.abs(z)<1.8)return bridge(x);
    if((x-34)**2+z*z<1.5**2)return .071;
    return level;
  });
  block(42.5,-14.9,13,.15);
  block(40,gallery.stair,8,.15);
  block(high,(gallery.stair+gallery.end)/2,.14,gallery.end-gallery.stair);
  block(46.5,gallery.end,5,.14);
  block(42,-15.5,13.8,1);
  box(46.5,deck-.16,-10.35,5,.28,9.1,iron);
  mark('gallery',46.5,deck-.15,-10.35,5,.36,9.1);
  mark('gallery',36.82,1.36,-12.083,1.97,.32,.13);
  for(const x of [44.34,48.53])for(const z of [-6.3,-11.57,-14.43])
    cyl(x,(deck-.15)/2,z,.132,.196,deck-.15,iron);
  for(let i=0;i<24;i++){
    const x=low+(i+.5)/3, y=stair(x);
    // Seat each limestone tread on the timber riser, with a brass nosing.
    box(x,y-.154,-13.5,.334,.222,2.8,w);
    box(x,y-.0225,-13.5,.34,.045,2.85,stone);
    box(x-.16,y+.002,-13.5,.028,.012,2.84,brass);
  }
  // Filigree fence following each landing and the curved crossing.
  function rail(x0,z0,x1,z1,ht){
    const n=Math.ceil(Math.hypot(x1-x0,z1-z0)*3);
    const p=(f,y)=>[mix(x0,x1,f),ht(mix(x0,x1,f))+y,mix(z0,z1,f)];
    for(let i=0;i<n;i++){
      const s=i/n,t=(i+1)/n;
      rod(p(s,0),p(s,.99),i%5?.021:.045,iron,5);
      rod(p(s,.96),p(t,.96),.045,gold,6);
      rod(p(s,.73),p(t,.73),.022,iron,5);
      rod(p(s,.13),p(t,.13),.025,iron,5);
      if(i%5===0)ball(...p(s,1.015),.074,.102,.074,gold,6);
      const mid=(s+t)*.5;
      for(const f of [s,t]){
        rod(p(f,.41),p(mid,.71),.012,brass,4);
        rod(p(f,.41),p(mid,.14),.012,brass,4);
      }
    }
    rod(p(1,0),p(1,.99),.044,iron);
  }
  for(const z of [-14.9,gallery.stair])rail(low,z,high,z,stair);
  rail(high,-14.9,49,-14.9,stair);
  rail(high,gallery.stair,high,gallery.end,stair);
  rail(high,gallery.end,48.96,gallery.end,stair);
  // A short upper crossing to the laboratory, with a matching pair of
  // rails and brass threshold. Leave the ground floor fully glazed below.
  box(49.5,deck-.16,lab.z,1,.28,lab.half*2,iron);
  box(49.5,deck-.034,lab.z,1,.068,lab.half*2,stone);
  box(49,deck+.002,lab.z,.084,.012,lab.half*2,gold);
  for(const z of [north,south]){
    rail(49.96,z,49,z,stair);
    block(49.5,z,1,.15);
    cyl(49,(deck+6.56)/2,z,.071,.071,6.56-deck,iron,8);
    for(const y of [deck+.12,deck+.96,6.46])cyl(49,y,z,.096,.096,.059,gold,8);
  }
  for(const s of [-1,1]){
    block(40.5,5.9*s,6.32,8.27);
    mark('pond',40.5,.096,5.9*s,5.98,.06,8.1);
    block(40.5,1.78*s,7,.13);
    rail(37,s*1.75,44,s*1.75,bridge);
    for(const x of [37.4,43.6])box(x,.14,5*s,.24,.37,10,stone);
    box(40.5,.14,10*s,6.4,.37,.24,stone);
    box(40.5,.103,5.03*s,5.98,.036,9.9,0x217579);
  }
  for(let i=0;i<28;i++){
    const x=37+(i+.5)/4, theta=Math.atan((bridge(x+.125)-bridge(x-.125))/.25);
    if(i%4===0)mark('bridge',x+.375,bridge(x+.375)-.09,0,1,.32,3.73);
    box(x,bridge(x)-.058,0,.255/cos(theta),.11,3.73,i%3===2?0x966334:0xa77642,0,0,theta);
    for(const s of [-1,1])box(x,bridge(x)-.103,1.73*s,.265/cos(theta),.21,.14,iron,0,0,theta);
  }
  // Limestone floor, striped borders and an eight-pointed wind rose.
  box(34,.002,0,30,.06,32,tile);
  function pave(x,z,b,d,c,y=level){
    quad([x-b,y,z-d],[x-b,y,z+d],[x+b,y,z+d],[x+b,y,z-d],c);
  }
  const colors=[0xefdabc,0xe7c9a2,0xeed3af,0xf1dcbc,0xe5c498];
  // Continue the limestone from the stairs to the new lab threshold.
  // Lay the tiles over the iron deck, leaving a thin border by the rails.
  for(let i=0;i<5;i++)for(let j=0;j<9;j++){
    pave(high+.5+i,-14.35+j,.491,.491,colors[(i*3+j*2)%5],deck);
  }
  pave(high+.043,-13.5,.026,1.39,brass,deck+.008);
  for(let i=0;i<30;i++)for(let j=0;j<32;j++){
    const x=i+19.5,z=j-15.5;
    pave(x,z,.49,.49,colors[Math.floor(rand()*colors.length)]);
    if(Math.abs(x-34)<2.5||Math.abs(z)<2.5){
      const a=x+.5,b=z+.5;
      quad([a-.073,.049,b],[a,.049,b+.073],[a+.073,.049,b],[a,.049,b-.073],iron);
    }
  }
  for(const s of [-1,1]){
    for(const [u,b,c] of [[1.98,.069,iron],[2.12,.023,brass]]){
      pave(34+s*u,0,b,16,c,.049);
      for(const x of [25.5,42.5])pave(x,s*u,6.48,b,c,.049);
    }
  }
  for(const [r,y,c] of [[1.78,.051,brass],[1.69,.056,iron],[1.62,.061,trim],[1.50,.066,0x296051]])
    cyl(34,y,0,r,r,.006,c,48);
  mark('compass',34,.059,0,3.24,.04,3.24);
  for(let i=0;i<8;i++){
    const a=i*PI/4, p=(d,t=0)=>[34+sin(a+t)*d,.071,cos(a+t)*d];
    for(const s of [-1,1])tri(p(0),p(i%2?1.03:1.52),p(.42,s*PI/4),s>0?gold:trim);
  }
  // Curved ironwork on the three barrel vaults. The tall centre spans
  // 18 m. Each flanking ridge sits above its own clerestory.
  const greenGlass=[0xafdedd,0xb6dfde,0xf2edcf,0xe6f1e0];
  const tint=()=>greenGlass[Math.floor(rand()*4)];
  const bays=[-16,-12,-8,-4,0,4,8,12,16];
  for(const [cx,r,eaves,n] of [[34,9,7.8,36],[22,3,6.4,16],[46,3,6.4,16]]){
    const point=(angle,z,offset=0)=>[cx+cos(angle)*(r+offset),eaves+sin(angle)*(r+offset),z];
    for(let i=0;i<n;i++){
      const t=i*PI/n,u=(i+1)*PI/n;
      // Leave a taller pane over the arched door. The eaves beam below
      // already spans the east wall, up to each side of the opening.
      if(cx===46&&i===1){
        rod(point(t,-16),point(t,-12),.022,iron);
        rod(point(t,-8),point(t,16),.022,iron);
      }else if(cx!==46||i!==0)rod(point(t,-16),point(t,16),i%4===0?.042:.022,iron,5);
      for(const z of bays){
        const thick=z%8===0;
        rod(point(t,z),point(u,z),thick?.114:.065,iron,6);
        if(thick)rod(point(t,z,-.21),point(u,z,-.21),.04,gold,5);
        if(z<16)panes.quad(point(t,z),point(t,z+4),point(u,z+4),point(u,z),tint());
        if(z%8===0&&i%2===0)rod(point(t,z),point(t,z,-.21),.028,brass,5);
      }
    }
  }
  // The two internal colonnades are continuous through the crossing.
  for(const x of [19,25,43,49])for(const z of bays){
    const inner=x===25||x===43;
    const top=inner?7.8:6.4;
    const clear=z===0||(x===43&&(z===-4||z===-12));
    if(!clear){
      if(inner)block(x,z,.34,.34);
      cyl(x,top/2,z,.105,.149,top,iron,9);
      box(x,.29,z,.48,.58,.48,stone);
      for(const y of [.55,.72,top-.44,top-.27,top])cyl(x,y,z,.182,.186,.102,gold,9);
      cyl(x,top-.16,z,.25,.14,.29,iron,9);
    }else if(inner)cyl(x,top-.48,z,.118,.118,.96,iron);
  }
  function wall(x0,z0,x1,z1,top,n){
    if(x0===x1)block(x0,(z0+z1)/2,.27,Math.abs(z1-z0),-100,top);
    const p=(t,y)=>[mix(x0,x1,t),y,mix(z0,z1,t)];
    for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n;
      rod(p(u,.22),p(u,top),.049,iron,6);
      panes.quad(p(u,.31),p(v,.31),p(v,top),p(u,top),tint());
    }
    for(const y of [.36,1.4,3.4,5.5,top])if(y<=top)rod(p(0,y),p(1,y),.054,iron);
    for(const y of [.42,5.58,top-.15])if(y<=top)rod(p(0,y),p(1,y),.027,gold,6);
    box((x0+x1)/2,.186,(z0+z1)/2,Math.abs(x0-x1)+.19,.372,Math.abs(z0-z1)+.19,stone);
  }
  for(const s of [-1,1])for(const m of [-1,1]){
    const x=34+15*s,z=16*m;
    if(x===49&&m<0){
      wall(x,z,x,north,6.4,4);
      wall(x,north,x,south,deck-.15,2);
      wall(x,south,x,m*3.1,6.4,5);
    }else wall(x,z,x,m*3.1,6.4,11);
    wall(x,z,34+9*s,z,6.4,5);
    wall(34+9*s,z,34+3.1*s,z,7.8,5);
    // Glazed fanlights at each gable.
    for(const [cx,r,h,n] of [[34+s*12,3,6.4,7],[34+s*4.5,4.5,7.8,9]]){
      const top=u=>h+Math.sqrt(Math.max(0,(h===6.4?9:81)-(u-(h===6.4?cx:34))**2));
      for(let i=0;i<n;i++){
        const l=cx-r+i*2*r/n,t=l+2*r/n;
        rod([l,h,z],[l,top(l)+.018,z],.037,iron,5);
        panes.quad([l,h,z],[t,h,z],[t,top(t),z],[l,top(l),z],tint());
      }
    }
  }
  // Seal the clerestory between each wing and the taller nave.
  for(const x of [25,43]){
    for(let z=-16;z<16;z+=2){
      panes.quad([x,6.4,z],[x,7.8,z],[x,7.8,z+2],[x,6.4,z+2],tint());
      rod([x,6.4,z],[x,7.8,z],.038,iron,5);
    }
  }
  // A single tinted glass shell, visible from either side. A subtle
  // specular glint preserves distant landmarks through the clear walls.
  const glaze=new T.MeshPhongMaterial({color:0xc4e8ec,specular:0xffe8c2,
    transparent:true,opacity:.122,shininess:48,side:T.DoubleSide,depthWrite:false,vertexColors:true});
  glaze.forceSinglePass=true;
  lanternDome(k,rod,panes.finish(glaze));
  mark('dome',34,18.48,0,13.3,3.3,13.3);
  for(const x of [19,25,43,49]){
    const y=x===25||x===43?7.8:6.4;
    for(const [d,r,c] of [[0,.134,iron],[.16,.048,gold],[-.18,.055,iron]]){
      if(x===49){
        rod([x,y+d,-16],[x,y+d,north],r,c);
        rod([x,y+d,south],[x,y+d,16],r,c);
      }else rod([x,y+d,-16],[x,y+d,16],r,c);
    }
    if(y>7) {
      // Beam over the lily pond. The long bay keeps the gallery lookout clear.
      const piers=x===43?[-16,-8,4,8,12,16]:[-16,-12,-8,-4,4,8,12,16];
      for(let i=1;i<piers.length;i++){
        const L=piers[i-1],R=piers[i], span=R-L;
        const point=a=>[x,6.96-(1-sin(a))*1.59,(R+L+span*cos(a))/2];
        const n=span*2;
        for(let j=0;j<n;j++){
          const a=j*PI/n,b=(j+1)*PI/n;
          const start=point(a),end=point(b);
          rod(start,end,.064,iron,6);
          if(j)rod(start,[x,7.68,start[2]],.035,j%2?iron:gold,5);
          rod([x,start[1]-.114,start[2]],[x,end[1]-.114,end[2]],.027,gold,5);
        }
      }
    }
  }
  for(const s of [-1,1]){
    portal({...k,rod},details,34,16*s,false);
    portal({...k,rod},details,34+15*s,0,true);
  }
  ironwork.install();
  details.finish();
}

// The lantern's circular drum follows the curved nave at its foot. Keeping
// the clear vault below it leaves the suspended lights and sightlines intact.
function lanternDome(k,rod,shell){
  const {THREE:T,ball,cyl}=k, panes=sheet(k), mounts=sheet(k), lamps=[];
  const R=6.78, n=48, step=TAU/n;
  const profile=[[R,16.97],[6.77,17.39],[6.45,18.02],[5.8,18.56],[4.8,19.02],
    [3.56,19.34],[2.34,19.52],[1.32,19.73],[.61,20.02]];
  const polar=(a,r,y)=>[34+r*cos(a),y,r*sin(a)];
  const seam=a=>7.8+Math.sqrt(81-(R*cos(a))**2);
  const light=(p,size)=>lamps.push(...p,size);
  const enamels=[0x97d9da,0xe2eccb,0xaddede,0xceece3];
  for(let i=0;i<n;i++){
    const a=i*step,b=a+step, main=i%2===0;
    const p=(y,r=R)=>polar(a,r,y),q=(y,r=R)=>polar(b,r,y);
    panes.quad(p(seam(a)),q(seam(b)),q(16.97),p(16.97),enamels[i%4]);
    rod(p(seam(a)),p(17),main?.084:.032,iron);
    rod(p(seam(a)),q(seam(b)),.077,gold);
    // A stepped, overhanging cornice, with gold reveals either side.
    for(const [y,r,d,c] of [[16.87,6.87,.054,gold],[16.98,6.88,.082,dark],[17.08,6.9,.044,gold]])
      rod(p(y,r),q(y,r),d,c);
    for(let j=1;j<profile.length;j++){
      const [r,y]=profile[j-1],[s,h]=profile[j];
      panes.quad(p(y,r),q(y,r),q(h,s),p(h,s),enamels[(i+j)%4]);
      rod(p(y,r),p(h,s),main?.084:.026,main?dark:brass);
      rod(p(h,s),q(h,s),j===3?.044:.024,j===3?gold:iron);
      if(main){
        // Raised brass crest on each heavier bronze bow.
        const bevel=(angle,r,y,offset)=>polar(angle+offset/r,r+.069,y+.069);
        mounts.quad(bevel(a,r,y,-.04),bevel(a,r,y,.04),bevel(a,s,h,.04),bevel(a,s,h,-.04),gold);
      }
    }
    if(!main)continue;
    // Repeated petal arches spring from the ring and interlock at the crown.
    for(const sign of [-1,1]){
      let prev=p(17.09,R+.05);
      for(let j=1;j<=4;j++){
        const [r,h]=profile[j],u=j/4;
        const next=polar(a+sign*step*(1-cos(u*PI/2)),r+.06,h+.04);
        rod(prev,next,.038,gold);prev=next;
      }
    }
    ball(...p(17.14,6.89),.106,.153,.106,gold,6);
    light(p(17.17,7.01),1.8);
    if(seam(a)<15.6){
      const arch=t=>polar(a+step*(1+cos(t)),6.792,16.08+.72*sin(t));
      for(let j=0;j<8;j++)rod(arch(j*PI/8),arch((j+1)*PI/8),.042,gold);
      rod(p(seam(a),6.85),p(16.08,6.85),.046,gold);
      light(p(16.08,6.91),2.2);
    }
  }
  // Miniature octagonal lantern with a gilded cup, pear and needle.
  for(let i=0;i<8;i++){
    const a=TAU*i/8,b=a+PI/4;
    panes.quad(polar(a,.48,20),polar(b,.48,20),polar(b,.48,20.85),polar(a,.48,20.85),trim);
    rod(polar(a,.5,20),polar(a,.5,20.91),.045,gold);
  }
  cyl(34,20,0,.7,.82,.16,brass,16);
  cyl(34,20.1,0,.64,.64,.084,gold,16);
  cyl(34,20.86,0,.62,.62,.075,gold,16);
  ball(34,20.9,0,.56,.39,.56,0x45705d,16);
  ball(34,21.37,0,.21,.26,.21,gold,12);
  cyl(34,21.98,0,.018,.119,1.04,gold);
  light([34,20.47,0],4);
  // Brass-capped ridge ends and small rows of lights on all four facades.
  for(const s of [-1,1]){
    for(const x of [22,34,46]){
      const h=x===34?16.82:9.42;
      cyl(x,h+.41,16*s,.018,.135,.93,brass);
      ball(x,h+.24,16*s,.157,.185,.157,gold);
      light([x,h+.24,16.15*s],2);
    }
    // A string of bulbs picks out the fanlight bezels and flanking rooflines.
    for(const [x,h,r,n] of [[22,6.4,3,9],[46,6.4,3,9],[34,7.8,8.47,28]]){
      const p=(a,d)=>[x+d*cos(a),h+d*sin(a),16.12*s];
      for(let i=0;i<n;i++){
        const a=i*PI/n,b=(i+1)*PI/n;
        mounts.quad(p(a,r-.038),p(a,r+.038),p(b,r+.038),p(b,r-.038),gold);
        if(i)light(p(a,r),i%2?1.4:1.18);
      }
    }
    for(const m of [-1,1]){
      for(const z of [4,8,12,16])light([34+15.11*s,5.62,z*m],3.3);
      for(const x of [4.4,9,12])light([34+x*m,x===4.4?10.3:5.62,16.14*s],3.4);
      for(const p of [[34+3.13*m,4.35,16.24*s],[34+15.24*s,2.94,3.13*m]]){
        ball(...p,.128,.155,.128,gold,8);
        light(p,3.9);
      }
    }
  }
  const trimMetal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0xffdc89,shininess:20});
  mounts.finish(trimMetal);
  const day=shell.material,dayDome=day.clone();
  dayDome.color.set(0x97ccdc);dayDome.opacity=.49;
  const dome=panes.finish(dayDome);
  eveningGlass(k,shell,dome,trimMetal,lamps);
}

// Painted light on the glass avoids a light pass for every individual lamp.
function eveningGlass(k,shell,dome,metal,lamps){
  const {THREE:T}=k, day=shell.material,dayDome=dome.material;
  const night=new T.ShaderMaterial({
    transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide,
    vertexShader:`
      varying vec3 p, n, tint;
      void main(){
        p=position-vec3(34.,0.,0.);
        n=normal;
        tint=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 p, n, tint;
      void main(){
        vec3 eye=cameraPosition-vec3(34.,0.,0.)-p;
        float edge=1.-abs(dot(normalize(eye),normalize(n)));
        float high=smoothstep(6.,16.,p.y);
        float crown=1.-smoothstep(6.8,6.92,length(p.xz));
        float axis=abs(n.z)>.99?p.x:p.z;
        float pulse=.5+.5*cos(axis*1.5708);
        float lit=exp(-.13*pow(abs(p.y-3.9),2.))*(.68+.62*pulse);
        lit+=exp(-.13*pow(abs(p.y-9.),2.))*(.48+.43*pulse);
        lit+=high*(.6+.2*pulse)+crown*(.48+smoothstep(19.,20.,p.y));
        vec3 glow=mix(vec3(.95,.31,.055),vec3(1.,.84,.43),min(lit*.72,1.));
        vec3 pane=mix(vec3(.11,.28,.38),glow,min(lit,1.));
        pane+=.18*edge*edge*vec3(.51,.81,1.);
        float opacity=.13+.26*lit+.09*high+.08*crown;
        gl_FragColor=vec4(pane*(.81+.19*tint),opacity*(1.-smoothstep(70.,158.,length(eye))));
      }`
  });
  night.forceSinglePass=true;
  const geom=new T.BufferGeometry(),buffer=new T.InterleavedBuffer(new Float32Array(lamps),4);
  geom.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0));
  geom.setAttribute('size',new T.InterleavedBufferAttribute(buffer,1,3));
  const halos=new T.Points(geom,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute float size;
      varying float strength;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        float d=max(-eye.z,.1);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(560.*size/d,2.,225.);
        strength=(1.-smoothstep(55.,144.,d))*smoothstep(.65,2.,d);
      }`,
    fragmentShader:`
      varying float strength;
      void main(){
        float r=length(gl_PointCoord-.5);
        float a=.65*pow(max(0.,1.-2.*r),3.)+1.-smoothstep(.018,.076,r);
        gl_FragColor=vec4(1.,.68,.28,a*strength);
      }`
  }));
  halos.renderOrder=2;k.scene.add(halos);
  // Feathered pools on the stone beneath the lanterns and the cupola.
  const tiles=new T.RingGeometry(0,1,24,8),falloff=[];
  const vertex=tiles.getAttribute('position');
  for(let i=0;i<vertex.count;i++){
    const power=Math.max(0,1-vertex.getX(i)**2-vertex.getY(i)**2)**5;
    falloff.push(power,power,power);
  }
  tiles.setAttribute('color',new T.Float32BufferAttribute(falloff,3));
  const pools=[[34,0,5.8],[34,6.1,4.1],[34,-6.1,4.1],[26,0,3.9]];
  for(const dir of [-1,1])pools.push([34,13*dir,3.9],[34+11.9*dir,0,3.6]);
  const pool=new T.InstancedMesh(tiles,new T.MeshBasicMaterial({
    color:0xffa237,vertexColors:true,transparent:true,opacity:.23,
    depthWrite:false,blending:T.AdditiveBlending
  }),pools.length);
  pools.forEach(([x,z,r],i)=>{
    const m=new T.Matrix4().makeRotationX(-PI/2);
    pool.setMatrixAt(i,m.scale(new T.Vector3(r,r,1)).setPosition(x,.084,z));
  });
  k.scene.add(pool);
  k.tick(()=>{
    halos.visible=pool.visible=!!k.twilight;
    shell.material=k.twilight?night:day;
    dome.material=k.twilight?night:dayDome;
    metal.emissive.set(k.twilight?0xd97b14:0);
  });
}

// Arched opening with a fan of leaves above the doors. Both facades read
// from either direction without a billboard or camera-facing sprite.
function portal(k,s,x,z,side){
  const {rod,box,cyl,ball}=k;
  const p=(u,y,f=0)=>side?[x+f,y,z+u]:[x+u,y,z+f];
  const y0=side?2.94:4.35, crown=y0+3.1;
  function arc(u,y,r,a,b,n,c,thick=.038){
    const pt=t=>p(u+r*cos(t),y+r*sin(t));
    for(let i=0;i<n;i++)rod(pt(mix(a,b,i/n)),pt(mix(a,b,(i+1)/n)),thick,c,5);
  }
  // Petal-shaped ribbons with a narrow gold inlay.
  function leaf(u,y,a,h,r){
    const point=(t,d)=>p(u+h*t*sin(a)+d*cos(a),y+h*t*cos(a)-d*sin(a),.029);
    const curve=t=>r*sin(t*PI);
    for(let i=0;i<10;i++){
      const t=i/10,b=(i+1)/10;
      for(const sign of [-1,1])s.quad(point(t,sign*curve(t)),point(t,sign*curve(t)+.057),
        point(b,sign*curve(b)+.057),point(b,sign*curve(b)),gold);
    }
  }
  for(const m of [-1,1]){
    const u=3.13*m;
    cyl(...p(u,y0/2),.153,.188,y0,iron,10);
    for(const h of [.42,.68,y0-.2,y0])cyl(...p(u,h),.231,.231,.091,gold);
    box(...p(u,.31),.52,.62,.52,stone);
    // Hinged leaves stand open on the inside face of the doorway.
    const inward=Math.sign(side?34-x:-z);
    const gate=(d,y)=>p(u+m*1.47*d,y,inward*d*.95);
    for(const d of [.17,.5,.83]){
      const [gateX,,gateZ]=gate(d,0);
      k.block(gateX,gateZ,.51,.51);
    }
    for(let i=0;i<=8;i++)rod(gate(i/8,.11),gate(i/8,2.93),i%4?.023:.067,iron,6);
    for(const y of [.12,.38,1.22,2.48,2.93])rod(gate(0,y),gate(1,y),.049,y===1.22?gold:iron);
    for(let i=0;i<4;i++)ball(...gate(.125+.25*i,2.68),.078,.129,.074,gold,6);
  }
  arc(0,y0,3.1,0,PI,24,iron,.111);
  arc(0,y0,2.95,0,PI,24,gold,.049);
  const h=side?6.4:7.8;
  rod(p(-3.2,h),p(3.2,h),.116,iron);
  for(let i=0;i<16;i++){
    const a=i*PI/16,b=(i+1)*PI/16, pt=t=>p(cos(t)*3.1,y0+sin(t)*3.1);
    if(i%2===0)rod(pt(a),p(3.1*cos(a),h),.032,gold,6);
    s.quad(pt(a),pt(b),p(cos(b)*3.1,h),p(cos(a)*3.1,h),iron);
  }
  for(const m of [-1,1]){
    arc(m*2.31,h-.69,.464,0,TAU,16,gold,.032);
    arc(m*2.67,h-1.49,.241,0,TAU,12,gold,.027);
    for(let i=0;i<3;i++)leaf(2.3*m,h-1.08,.55*m*(i-1),.78,.056);
    for(let i=0;i<2;i++)leaf(.04*m,crown-.15,m*(1.88+i*.24),1.11,.106);
  }
  ball(...p(0,crown-.02),.25,.29,.23,gold,10);
  if(!side)for(let i=-3;i<=3;i++)leaf(0,crown+.07,.41*i,2.3,.113);
  if(!side){
    for(const i of [-1,1]){
      arc(i*4.4,10.3,1.59,0,TAU,24,iron,.071);
      arc(i*4.4,10.3,1.44,0,TAU,24,gold,.041);
      for(let a=0;a<7;a++)leaf(i*4.4,10.3,a*TAU/7,1.41,.245);
      ball(...p(i*4.4,10.3),.17,.17,.17,gold);
    }
    for(let a=-3;a<=3;a++)leaf(0,11.7,.41*a,3.77,.42);
    rod(p(0,10),p(0,11.73),.05,iron);
    arc(0,11.7,.39,0,TAU,16,gold,.045);
    arc(0,7.7,8.12,0,PI,28,iron,.084);
    for(let i=0;i<27;i++){
      const a=(i+1)*PI/28;
      arc(8.47*cos(a),7.77+8.47*sin(a),.316,0,TAU,10,gold,.033);
    }
  }
}

// Close-up exhibits and botanical specimens.
export function interior(k,specimen=null){
  const {THREE:T,box,rod,ball,cyl,scene,tick}=k;
  const s=sheet(k), rand=seeded(78632), pick=a=>a[Math.floor(rand()*a.length)];
  const {mark,patch}=gardenGuide(k,s.positions);
  if(specimen!==null)return pollinators();
  const fruit=orchard(k),herbs=spices(k),crop=steepCrops(k);
  const greens=[0x286232,0x659437,0x98b63d,0x375f22,0x719a2c,0xb4c950,0x3b7731,0x82a13f];
  const foliage=[0x305c2b,0x426829,0x21552d,0x557d29,0x759121];
  const petal=[0xffb954,0xffd6ea,0xd88bbe,0xff936e,0xf8dcd5,0xab87d4,0x8559bf];
  const lemon=0xffc122;
  const lamp=new T.MeshBasicMaterial({color:0xffecb1});
  function leaf(x,y,z,t,h,l,c,w=.2*l){
    const dx=cos(t),dz=sin(t), f=l*.46;
    const a=[x,y,z], b=[x+dx*l,y+h,z+dz*l], m=[x+dx*f,y+h*.51+l*.17,z+dz*f];
    for(const v of [-1,1]){
      const d=[m[0]-v*w*dz,m[1]-w*.53,m[2]+v*w*dx];
      s.tri(a,d,m,c);s.tri(m,d,b,c);
    }
  }
  function flower(x,y,z,r,c){
    for(let i=0;i<5;i++){
      const a=i*TAU/5,b=a+.51,pt=(a,d)=>[x+r*d*cos(a),y+r*.41*d,z+r*d*sin(a)];
      s.quad([x,y,z],pt(b-.5,.74),pt(b,1.04),pt(b+.5,.74),c);
    }
    s.tri([x-r*.32,y+r*.15,z-r*.21],[x+r*.31,y+r*.15,z],[x,y+r*.15,z+r*.3],lemon);
  }
  function stem(x,y,z,u,v,w,c=0x478438,r=.014) {
    s.quad([x-r,y,z],[u-r,v,w],[u+r,v,w],[x+r,y,z],c);
    s.quad([x,y,z-r],[u,v,w-r],[u,v,w+r],[x,y,z+r],c);
  }
  function rosette(id,x,y,z,r,g=greens,flowering=false,count=17){
    const start=s.positions.length;
    // Opposite leaf pairs turn a quarter rotation at each node. Verbena
    // carries three leaves at a time. Include their span in picking bounds.
    const whorl=id==='verbena'?3:id==='mint'||id==='basil'?2:0;
    if(whorl||id==='seedling'){
      const a=rand()*TAU;
      stem(x,y,z,x,y+r,z,0x59772f,.014*r);
      if(id==='seedling'){
        for(const b of [a,a+PI]){
          leaf(x,y+.46*r,z,b,.054*r,.44*r,0x8eaf35,.144*r);
          crop('basil',x,y+r,z,.61*r,b+PI/2,0,.19);
        }
      }else{
        const tiers=whorl===3||r<.36?3:4;
        for(let i=0;i<tiers;i++)for(let j=0;j<whorl;j++){
          const f=i/(tiers-1),angle=a+TAU/whorl*(j+i*.5);
          const size=r*(.64-.31*f+.06*rand());
          crop(id,x,y+r*(.25+.75*f),z,size,angle,.27*sin(angle),.044+.46*f);
        }
      }
      mark(id,x,y+r*.61,z,r*1.36,r*1.26,r*1.36);
      return;
    }
    const leafy=id==='ginger'||id==='cardamom';
    const axis=x+z;
    if(leafy)stem(x,y,z,x,y+r,z,0x749623,.026*r);
    for(let i=0;i<count;i++){
      const a=i*2.4+rand()*.7;
      const length=1-i/count*.72;
      const h=r*(rand()*.4+.2+i/count),c=pick(g);
      if(leafy){
        // Alternate blades along a sheathing shoot. Cardamom blades are broader.
        const angle=axis+i*PI+.24*sin(a),base=y+r*(.15+.85*i/(count-1));
        const span=r*(.39+.43*length),wide=r*(id==='ginger'?.071:.125)*length;
        leaf(x,base,z,angle,h*.32,span,c,wide);
        stem(x,base,z,x+.45*span*cos(angle),base+h*.164+span*.17,z+.45*span*sin(angle),0x99b654,.007*r);
      }else if(id==='grass'){
        // Pale overlapping leaf sheaths fan out into narrow, arching blades.
        const u=x+.058*r*cos(a),Y=y+.19*r,v=z+.058*r*sin(a);
        stem(x,y,z,u,Y,v,0xd0d789,.022*r);
        leaf(u,Y,v,a,h*1.15,r*length*.77,c,.034*r);
      }else if(id==='lavender')leaf(x,y,z,a,h,r*length,c,.043*r);
      else leaf(x,y,z,a,h,r*length,c,.152*r);
      if(flowering&&i%4===0){
        const u=x+r*cos(a)*.4,v=z+r*sin(a)*.4;
        const h=y+r*(1.11+rand()*.39);
        stem(x,y,z,u,h,v);
        flower(u,h,v,r*.21,pick(petal));
      }
    }
    patch(id,start);
  }
  // Behind the pluckable shoots, paint the layer of older leaves onto
  // a single crown. Wrap the strokes at both edges of the UV seam.
  const crown=new T.SphereGeometry(1,14,10);
  const branch=crown.attributes.position;
  for(let i=0;i<branch.count;i++){
    const x=branch.getX(i),y=branch.getY(i),z=branch.getZ(i);
    const r=.98+.049*sin(8*x+y)*cos(7*z+y);
    branch.setXYZ(i,r*x,r*y*.89,r*z);
  }
  crown.computeVertexNormals();
  const canopy=new T.MeshLambertMaterial({color:0x35612a});
  if(typeof document!=='undefined'){
    const tile=document.createElement('canvas');
    tile.width=512;tile.height=256;
    const c=paintContext(tile),random=seeded(433);
    c.fillStyle='#193725';c.fillRect(0,0,512,256);
    for(let i=0;i<1080;i++){
      const h=264-i*.255,x=512*random(),angle=(random()-.5)*2.93;
      const l=15+random()*25,w=8+random()*15;
      const tone=['#193f26','#39672a','#4e722f','#27532a','#34652a','#5e8438'][Math.floor(random()*6)];
      for(const u of [x,x<48?x+512:x-512]){
        if(u< -48||u>560)continue;
        c.save();c.translate(u,h);c.rotate(angle);
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-w,l*.54,0,l);
        c.quadraticCurveTo(w,l*.54,0,0);c.fillStyle=tone;c.fill();
        c.strokeStyle='#0e281b80';c.lineWidth=1.7;c.stroke();
        c.fillStyle='#c1cd6d66';c.fillRect(-.45,1,1,l*.82);c.restore();
      }
    }
    canopy.color.setHex(0xffffff);
    canopy.map=paintedTexture(tile,2);canopy.map.colorSpace=T.SRGBColorSpace;
  }
  function citrus(id,x,z,h){
    const y=.59,b=h/3;
    const hanging=[],clearance=id==='orange'?.31:id==='lime'?.23:.29;
    cyl(x,y+b/2,z,.082,.129,b,w,7);
    mark(id,x,y+b/2,z,.26,b,.26);
    for(let i=0;i<7;i++){
      const start=s.positions.length;
      const a=i*2.4,d=h*(.13+rand()*.14);
      const u=x+cos(a)*d,v=z+sin(a)*d,Y=y+b+h*(.18+rand()*.29);
      rod([x,y+b-.2,z],[u,Y,v],.045,w,6);
      k.mesh(crown,canopy,u,Y+.23,v,TAU*rand(),0,0,.23+.49*d);
      for(let j=0;j<39;j++){
        const t=j*2.4,L=d*(.48+rand()*.3),dy=rand()-.43;
        const q=u+cos(t)*L,p=v+sin(t)*L;
        leaf(q,Y+dy+.28,p,t,rand()*.51-.19,.31+rand()*.19,pick(greens),.095);
        if(j<4){
          const X=q+.13*cos(t),Z=p+.13*sin(t);
          // Adjacent crowns can reach the same space. Keep the leaves on both.
          if(hanging.every(([fx,fy,fz])=>Math.hypot(X-fx,Y+dy-fy,Z-fz)>clearance)){
            hanging.push([X,Y+dy,Z]);
            rod([q,Y+dy+.29,p],[X,Y+dy+.08,Z],.012,iron,4);
            if(id==='orange')fruit.orange(X,Y+dy,Z,.147,t);
            else if(id==='lime')fruit.lime(X,Y+dy,Z,.102,t,j===0);
            else k.mesh(...fruit.model('lemon'),X,Y+dy,Z,t,.102*sin(a),0,.109);
          }
        }
        if(j%9===0)flower(q,Y+dy+.32,p,.103,0xfffdeb);
      }
      patch(id,start);
      // Fruit can hang below and outside the batched crown of leaves.
      const spread=2*(.78*d+.13+.147);
      mark(id,u,Y+.12,v,spread,1.49,spread);
    }
  }
  citrus('lemon',29.63,10.76,3.4);
  citrus('lemon',27.7,6.7,3.77);
  citrus('orange',22.07,9.24,4.23);
  citrus('lime',46.5,11.53,3.77);
  citrus('orange',24,-10.16,4.4);

  // Palm fronds, lavender borders and compact tea bushes.
  for(const [x,z,height] of [[24,-6.4,4.33],[21,-12.3,5.15],[41,13.73,4.78],[23.8,13.6,4.25]]){
    cyl(x,(height+.6)/2,z,.113,.189,height-.6,0x7b5728,9);
    mark('date',x,(height+.6)/2,z,.38,height-.6,.38);
    // Pendant strands hang from the crown rather than growing on the fronds.
    for(const a of [.6,3.56]){
      const u=x+.48*cos(a),v=z+.48*sin(a),Y=height-.22;
      rod([x,height-.13,z],[u,height-.04,v],.032,0xb47c2a,6);
      rod([u,height-.04,v],[u,Y,v],.026,0xb47c2a,6);
      for(let j=0;j<6;j++){
        const b=j*2.4;
        const q=u+.142*cos(b),p=v+.142*sin(b);
        stem(u,Y,v,q,Y-.53,p,0xc28a2b);
        for(let m=1;m<=4;m++){
          const t=m*.24;
          herbs.put('date',mix(u,q,t),Y-.53*t-.033*sin(b),mix(v,p,t),
            .05+.008*sin(14*m+b),b,-.33,.21);
        }
      }
      mark('date',u,Y-.28,v,.47,.76,.47);
    }
    for(let j=0;j<13;j++){
      const start=s.positions.length;
      const a=j*2.4, reach=1.2+rand()*1.4, rise=.65+rand()*1.35;
      const P=t=>[x+t*reach*cos(a),height+t*(rise*2.4-3.73*t),z+t*reach*sin(a)];
      for(let i=0;i<12;i++){
        const t=i/12,p=P(t);
        for(const v of [-1,1])leaf(...p,a+v*.88,-.32-.26*t,.16+.62*sin(PI*t),pick(greens),.086);
        if(i%3===0)rod(p,P(t+.25),.03,0x70872a,4);
      }
      patch('date',start);
    }
  }
  for(const [id,x,z,b,d,n] of [['cardamom',24.7,-9.5,8.8,8.88,94],['ginger',25.4,9.55,9,8.86,102],
    ['grass',46.6,12.42,2.67,3.8,42],['verbena',39.9,13.42,6.14,2.72,38],
    ['mint',29.4,-3.57,3.5,1.98,21],['grass',28.93,3.57,2.7,1.98,15]]){
    for(let i=0;i<n;i++){
      const u=x+(rand()-.5)*b,v=z+(rand()-.5)*d;
      rosette(i%3===0?'primrose':id,u,.584,v,.34+rand()*.65,greens,i%3===0,13);
      if(id==='cardamom'&&i%8===1&&i%3!==0){
        // Fruit stems trail out near the ground, apart from the tall leaves.
        const start=s.positions.length;
        stem(u,.6,v,u+.34,.77,v,0x83a13e);
        stem(u+.34,.77,v,u+.56,.71,v,0x83a13e);
        for(let j=0;j<5;j++){
          const X=u+.27+.068*j,Y=.80-.013*Math.abs(j-1),Z=v+(j%2?.039:-.039);
          herbs.put('cardamom',X,Y,Z,.038,0,j%2?.75:-.72,-.33);
        }
        flower(u+.56,.72,v,.045,0xfff4e9);
        patch('cardamom',start);
      }
    }
  }
  for(let i=0;i<27;i++){
    const x=28.47+rand()*2.38,z=-13.67+rand()*5.13;
    const h=.78+rand()*.53;
    rosette('lavender',x,.57,z,.6,foliage,false,9);
    const start=s.positions.length;
    for(let j=0;j<4;j++){
      const a=j*2.4,p=[x+.21*cos(a),.51+h+rand()*.29,z+.21*sin(a)];
      stem(x,.58,z,p[0],p[1]+.178,p[2],0x517326);
      // Paired ranks of small tubular flowers narrow towards the spike tip.
      for(let v=0;v<5;v++){
        const y=p[1]+v*.044;
        const hue=pick([0xb888d7,0x937ed5,0xbca6ea]);
        for(let n=0;n<4;n++){
          const angle=n*PI/2+v*.78+j;
          const point=(len,w,h)=>[p[0]+len*cos(angle)-w*sin(angle),y+h,p[2]+len*sin(angle)+w*cos(angle)];
          const r=.051-.006*v,tip=point(r,0,.067),base=point(0,0,0);
          const left=point(r,-.019,.042),right=point(r,.019,.042);
          s.tri(base,left,right,0x5e398d);
          s.tri(base,tip,left,0x8054ad);s.tri(base,right,tip,hue);
          s.tri(left,tip,point(r+.017,0,.046),0xd2afec);
          s.tri(right,tip,point(r+.017,0,.046),hue);
        }
      }
    }
    patch('lavender',start);
  }
  // Water lilies orient along the banks of the east channel.
  for(let i=0;i<83;i++){
    const x=37.93+rand()*5.12,z=(i%2?1:-1)*(2.43+rand()*6.87),r=.14+rand()*.3;
    mark('lily',x,.149,z,r*2,.041,r*2);
    const c=pick([0x539644,0x9eb94a,0x4c9c52,0x366d36]);
    for(let j=0;j<10;j++){
      const p=t=>[x+r*cos(t),.139+i*.0002,z+r*sin(t)];
      s.tri([x,.145+i*.0002,z],p(i+j*.59),p(i+(j+1)*.59),c);
    }
    if(i%3===0){
      const c=pick([0xffd1e3,0xff869e,0xfff3ee]);
      for(let j=0;j<12;j++)leaf(x,.152,z,j*2.4,.16+j*.011,.24-j*.011,c,.064);
      ball(x,.307,z,.085,.065,.085,gold,6);
      mark('lily',x,.295,z,.48,.3,.48);
    }
  }
  for(let i=0;i<203;i++){
    const x=37.6+rand()*5.5,z=(i%2?-1:1)*(2.36+rand()*7.48),d=.07+rand()*.24;
    s.tri([x,.127,z],[x+d,.127,z-.019],[x+d*.61,.127,z+.03],pick([0x6ebeb5,0x8acfc1,0x409591]));
  }


  // The same visible break and catch grate remain after service. A coupling
  // replaces the muddy stream once the groundskeeper has patched the line.
  box(31.13,.613,5,.65,.037,1.01,brass);
  box(31.13,.638,5,.57,.025,.938,0x332f24);
  for(let i=-5;i<=5;i++)box(31.13,.652,5+i*.082,.57,.018,.029,iron);
  for(const d of [-.19,.19])box(31.13+d,.657,5,.032,.028,.93,iron);
  for(const m of [-1,1]){
    rod([30.715,.57,5+m*.94],[30.715,1.27,5+m*.94],.061,dark);
    rod([30.715,1.27,5+m*.94],[30.715,1.27,5+m*.091],.064,iron,9);
    for(const h of [.14,.94])cyl(30.715,1.27,5+m*h,.09,.09,.081,brass,9,PI/2);
    for(const y of [.632,.94,1.24])cyl(30.715,y,5+m*.94,.085,.085,.048,gold,9);
  }
  const broken=new T.Group(), fixed=new T.Group();
  scene.add(broken,fixed);
  function fitting(parent,geo,color,x,y,z,rx=0,rz=0){
    const obj=new T.Mesh(geo,new T.MeshLambertMaterial({color}));
    obj.position.set(x,y,z);obj.rotation.set(rx,0,rz);
    parent.add(obj);return obj;
  }
  fitting(fixed,new T.CylinderGeometry(.124,.124,.39,12),0xb67539,30.715,1.27,5,PI/2);
  for(const z of [4.84,5.16]){
    fitting(fixed,new T.CylinderGeometry(.145,.145,.045,12),gold,30.715,1.27,z,PI/2);
  }
  if(typeof document!=='undefined'){
    const sign=document.createElement('canvas');
    sign.width=512;sign.height=144;
    const ctx=paintContext(sign);
    ctx.fillStyle='#ffecb0';ctx.fillRect(0,0,512,144);
    ctx.fillStyle=ctx.strokeStyle='#174236';
    ctx.lineWidth=4;ctx.strokeRect(6,6,500,132);
    ctx.textAlign='center';ctx.font='bold 46px Georgia,serif';
    ctx.fillText('Pipe repaired',256,62);
    ctx.font='bold 35px Georgia,serif';ctx.fillText('Water test pending',256,110);
    const map=paintedTexture(sign);map.colorSpace=T.SRGBColorSpace;
    const label=new T.Mesh(new T.PlaneGeometry(1.14,.32),new T.MeshLambertMaterial({map}));
    label.position.set(30.81,.938,5);label.rotation.y=PI/2;fixed.add(label);
    for(const d of [-.37,.37]){
      fitting(fixed,new T.BoxGeometry(.02,.113,.016),brass,30.81,1.147,5+d);
    }
  }
  const dropGeo=new T.SphereGeometry(.027,6,4);
  const drops=new T.InstancedMesh(dropGeo,new T.MeshLambertMaterial(),38);
  const pose=new T.Object3D();
  broken.add(drops);
  for(let i=0;i<25;i++){
    drops.setColorAt(i,new T.Color(i%4===0?0x975929:i%2?0xd79950:0x75d9e3));
  }
  for(let i=0;i<13;i++){
    const x=30.75+rand()*.32, z=4.93+rand()*.22;
    pose.position.set(x,.624,z);pose.scale.set(3.3,1.23,2.2);pose.updateMatrix();
    drops.setMatrixAt(i+25,pose.matrix);
    drops.setColorAt(i+25,new T.Color(0x864d26));
  }
  function repair(t){
    fixed.visible=Boolean(k.state.quest?.served);
    broken.visible=!fixed.visible;
    if(!broken.visible)return;
    for(let i=0;i<25;i++){
      const f=(i/25+(k.state.reduced?0:t)*1.64)%1;
      pose.position.set(30.715+.478*f,1.267+.33*f-.912*f*f,5+.016*sin(i*11)+f*.062*sin(i*43));
      pose.scale.set(1-f*.32,1.26+f*.59,.87);
      pose.updateMatrix();drops.setMatrixAt(i,pose.matrix);
    }
    drops.instanceMatrix.needsUpdate=true;
  }
  repair(0);
  tick(repair);
  // Narrow trays at the bed edge keep all three specimens at eye level.
  const porcelain=[
    [.287,-.024,0xb89c6e],[.304,-.018,0xffedc1],[.314,.024,0xffefc7],
    [.314,.031,0x286358],[.312,.036,0x184741],[.307,.039,0xe9bb56],[.301,.036,0xfff6dc],
    [.284,.012,0xf1ddbb],[.269,0,0xffecc4],[.215,0,0xd3af83],[.107,0,0x745438],[0,0,0x65472c]
  ];
  const dish=new T.LatheGeometry(porcelain.map(([r,h])=>new T.Vector2(r,h)),32);
  const glazes=[];
  for(let i=0;i<dish.attributes.position.count;i++){
    const tone=new T.Color(porcelain[i%porcelain.length][2]);
    glazes.push(tone.r,tone.g,tone.b);
  }
  dish.setAttribute('color',new T.Float32BufferAttribute(glazes,3));
  dish.computeBoundingSphere();
  const glaze=new T.MeshPhongMaterial({vertexColors:true,shininess:52,specular:0x735f43});
  function bench(z,samples){
    box(30.98,.83,z,.57,.5,2.5,w);
    box(30.98,1.1,z,.85,.1,2.67,0xa46a3b);
    box(31.411,1.11,z,.023,.04,2.67,gold);
    for(const n of [-1,0,1]){
      const p=z+.812*n;
      cyl(30.95,1.188,p,.326,.287,.078,brass);
      k.mesh(dish,glaze,30.95,1.244,p);
      box(31.265,.87,p,.03,.215,.715,brass);
      const sample=samples[n+1],top=sample==='zest'?1.72:1.45;
      mark(sample,30.99,(top+.76)/2,p,.84,top-.76,.72);
    }
  }
  bench(-7,['angelica','coriander','juniper']);
  // Facing west, labels read juniper, coriander, angelica.
  herbs.tray('juniper',30.95,1.244,-6.188);
  herbs.tray('coriander',30.95,1.244,-7);
  herbs.tray('angelica',30.95,1.244,-7.812);
  // Blossom, peel and juice beside the ripening tree.
  bench(10.5,['juice','zest','blossom']);
  for(let j=0;j<6;j++){
    const angle=j*PI/3;
    const x=30.95+.167*cos(angle),z=11.32+.167*sin(angle),y=1.266;
    k.mesh(...fruit.model('leaf'),30.95,1.249,11.32,-angle-.25,0,.011,.283);
    // Waxy, incurved citrus petals surround a ring of pollen-bearing stamens.
    for(let n=0;n<5;n++){
      const a=n*TAU/5+angle;
      const petal=(d,w,h)=>[x+d*cos(a)-w*sin(a),y+h,z+d*sin(a)+w*cos(a)];
      for(const side of [-1,1]){
        const mid=petal(.061,0,.008),edge=petal(.061,side*.024,.019);
        s.quad(petal(0,0,0),petal(.022,.014*side,.005),edge,mid,0xfff3cf);
        s.quad(mid,edge,petal(.086,.015*side,.027),petal(.094,0,.021),0xfffdf4);
        const p=petal(.018,.006*side,.041);
        stem(x,y,z,...p,0xffcd44,.0021);
        ball(...p,.004,.005,.004,0xf49c17,4);
      }
    }
  }
  // The highest lemon is the monarch's perch.
  for(let j=0;j<4;j++){
    const x=30.955+(j===3?0:.124*cos(TAU/3*j)),z=10.5+(j===3?0:.124*sin(TAU/3*j));
    const y=j===3?1.566:1.371;
    k.mesh(...fruit.model('lemon'),x,y,z,j*.65,0,0,j===3?.105:.097);
    for(let i=0;i<5;i++)leaf(x,y+.123,z,i*TAU/5,-.017,.036,0x759028,.01);
  }
  for(let i=0;i<3;i++)k.mesh(...fruit.model('leaf'),30.955,1.655,10.5,1.3+1.71*i,0,-.31,.246);
  for(let j=0;j<2;j++){
    const z=9.688+(j?.132:-.132);
    k.mesh(...fruit.model('lemonHalf'),30.994,1.379,z,PI/2+(j?.19:-.21),.65,0,.118);
  }
  // The shade-house runs along the south side. Planters and the plant
  // collection stop short of the east aisle to keep the lab doorway clear.
  for(let i=0;i<12;i++){
    const x=45.65+(i%3)*.92,z=6.84+Math.floor(i/3)*.956;
    k.mesh(crown,canopy,x,1.003,z,TAU*rand(),0,0,.497);
    mark('tea',x,1.15,z,1.4,1.16,1.33);
    for(let j=0;j<4;j++){
      const a=2.4*j+i,u=x+.23*sin(a),v=z+.23*cos(a);
      stem(u,1.25,v,u,1.537,v,0x639735,.007);
      crop('leaf',u,1.419,v,.239,a,0,.23);
      crop('tip',u,1.483,v,.191,a+2.72,0,.47);
      crop('tip',u,1.527,v,.119,a+.31,0,1.23);
    }
    for(let j=0;j<27;j++){
      const t=j*2.4,h=1.08+rand()*.26;
      crop('leaf',x+.37*cos(t),h,z+.37*sin(t),.26+.082*rand(),-t,.36*sin(t),.31+rand()*.7);
    }
  }
  // Lamp globes and gold rails establish the axis toward the bridge.
  const lanterns=[];
  function lantern(x,y,z,height){
    lanterns.push([x,y,z]);
    mark('lamp',x,y-.04,z,.62,.97,.62);
    rod([x,height,z],[x,y+.34,z],.024,iron);
    cyl(x,y+.32,z,.077,.289,.207,brass,8);
    cyl(x,y+.222,z,.31,.31,.055,gold,8);
    cyl(x,y-.021,z,.234,.154,.445,lamp,8);
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      rod([x+.255*cos(a),y+.22,z+.255*sin(a)],[x+.168*cos(a),y-.28,z+.168*sin(a)],.016,iron,4);
    }
    cyl(x,y-.284,z,.192,.108,.116,brass,8);
    ball(x,y-.41,z,.081,.111,.081,gold,6);
  }
  for(const z of [-12,-4,4,12]){
    for(const x of [29,39])lantern(x,5.46,z,15.7);
  }
  for(const x of [22,46])for(const z of [-4,4,12]) lantern(x,4.04,z,9.4);

  // Cascades at the columns and around the open end screens.
  function trailing(id,x,y,z,n,span,depth=1){
    const start=s.positions.length;
    for(let i=0;i<n;i++){
      const a=rand()*TAU,d=.24+rand()*.3,h=span*(.29+.7*rand());
      let end=[x+.36*depth*cos(a),y,z+.36*sin(a)];
      for(let j=0;j<11;j++){
        const t=j/11,th=a+sin(t*2.7);
        const u=x+depth*d*cos(th),v=z+d*sin(th),Y=y-t*h;
        stem(...end,u,Y,v,0x46672f,.016);
        end=[u,Y,v];
        leaf(u,Y,v,th+cos(j*PI),-.13,.32,pick(foliage),.131);
        if(j>4&&i%2===0){
          const c=pick(petal);
          flower(u,Y,v,.175*(1.54-t),id==='jasmine'?0xfffbea:id==='jasmineVine'?0xed7296:c);
        }
      }
    }
    patch(id,start);
  }
  for(const x of [25,43])for(const z of [-16,-8,-4,4,8,16]){
    if(x===43&&z===-4)continue;
    trailing('petunia',x,6.37,z,15,3.28);
    mark('petunia',x,6.43,z,.96,.32,.96);
    cyl(x,6.43,z,.461,.396,.32,terra,10);
    cyl(x,6.55,z,.48,.48,.08,gold,10);
  }
  for(const z of [16,-16])for(const m of [-1,1]){
    trailing('jasmine',34+3.18*m,4.13,z,17,1.79);
  }
  // Hang the jasmine on the outside of the rail. Leave enough room for
  // the full reach of the leaves (.54 + .32 m) at both corner posts.
  const pots=6, inset=.93, pitch=(gallery.end-gallery.stair-2*inset)/(pots-1);
  for(let i=0;i<pots;i++){
    const x=gallery.edge-.25, y=gallery.deck, z=gallery.end-inset-i*pitch;
    box(x,y+.22,z,.37,.28,pitch-.12,terra);
    box(x,y+.36,z,.41,.061,pitch-.07,0xd58150);
    box(x,y+.39,z,.325,.02,pitch-.14,0x513926);
    for(const side of [-1,1]){
      const v=z+side*.25;
      box(x+.03,y+.06,v,.50,.046,.049,brass);
      box(gallery.edge-.015,y+.125,v,.047,.158,.051,brass);
    }
    trailing('jasmineVine',x,y+.42,z,7,1.66,.34);
  }
  // Mounded alpine herbs and new growth surround the repaired pipe.
  for(const [id,x0,z0,n,span] of [['basil',30.22,4.03,22,3.11],['basil',30.72,8.13,20,1.49],['mint',30.1,-6.57,21,3.46]]){
    for(let i=0;i<n;i++){
      const v=z0+span*(rand()-.5);
      // Leave the inspection trays and the leaking pipe visible from the aisle.
      const u=x0+.46*cos(i*2.4)-(Math.abs(v-5)<1.04?.76:Math.abs(v+7)<1.64?.53:0);
      const h=.58+rand()*.28;
      rosette(i%2===0?'primrose':id,u,.588,v,h,greens,i%2===0,11);
    }
  }
  for(let i=0;i<54;i++){
    const x=31.24-.61*rand(),z=3.01+rand()*4.28;
    if(Math.abs(z-5)<1.02)continue;
    rosette(i%3===0?'primrose':'basil',x,.59,z,.11+rand()*.21,greens,i%3===0,8);
  }
  box(31.31,.61,4.70,.247,.023,1.568,0x533621);
  for(let i=0;i<52;i++){
    const x=31.287+.132*rand(),z=4.04+rand()*1.94,h=.07+rand()*.09;
    if(Math.abs(z-5)<.52)continue;
    rosette('seedling',x,.591,z,h,greens,false,7);
  }

  // The two banks share the same geometry batch for inexpensive close-ups.
  const detail=s.finish();
  if(k.camera)tick(()=>{
    const {x,z}=k.camera.position;
    detail.visible=(x-34)**2+z*z<48**2;
  });
  if(typeof document!=='undefined')labels(k);

  // Wings are paired meshes hinged at the thorax. Each painted half has a
  // forewing and a hindwing, veins and the two rows of pale marginal spots.
  function paintedWing(kind){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const ctx=paintContext(canvas);
    function paint(d,c){
      ctx.fillStyle=c;ctx.fill(new Path2D(d));
    }
    function dot(x,y,r,color,ratio=1,turn=0){
      ctx.beginPath();ctx.ellipse(x,y,r,r*ratio,turn,0,TAU);
      ctx.fillStyle=color;ctx.fill();
    }
    const ink='#1e161a', swallow=kind===1;
    if(kind===2){
      paint('M0 131Q101 51 198 95C256 122 220 141 152 154Q215 193 149 202Q70 192 0 138Z','#edfbfd');
      paint('M0 128Q100 53 199 96Q100 65 0 135M0 132L157 151L218 133L157 156ZM23 144L86 150L150 197L83 154Z','#867848');
    }else{
      const colour=ctx.createLinearGradient(6,128,184,73);
      colour.addColorStop(0,'#fff486');
      colour.addColorStop(.48,swallow?'#ffe394':'#ff9d18');
      colour.addColorStop(1,swallow?'#ffdf66':'#fb540e');
      paint('M3 93Q138 38 168 132Q186 166 150 176Q155 202 124 202Q113 228 84 220Q53 243 29 213Q5 176 3 93',ink);
      if(swallow)paint('M48 187L51 238Q61 271 62 236L80 185Z',ink);
      paint('M4 111Q154 71 145 136L133 158L116 170L96 180L79 192L58 187L48 196Q18 192 4 111',colour);
      ctx.globalCompositeOperation='source-atop';
      for(let i=0;i<6;i++){
        const a=i*.29+.2;
        dot(15+139*cos(a),113+95*sin(a),4,swallow?'#5cc6ec':'#fff3dc',1.5,a);
        dot(16+144*cos(a+.11),114+102*sin(a+.11),2,'#fff7bf');
      }
      dot(37,205,7,swallow?'#ff553b':'#fff8cd');
      ctx.globalCompositeOperation='source-over';
      paint('M2 100C60 22 216 -16 242 9Q262 35 231 64Q237 91 209 96Q184 127 153 129Q96 145 4 118Z',ink);
      ctx.globalCompositeOperation='source-atop';
      paint('M7 104Q85 29 159 32L178 96Q105 130 7 115Z',colour);
      paint('M119 49L191 16L206 21L157 52ZM171 59L222 44L217 61L181 71ZM177 78L207 78L195 90L165 98Z',colour);
      ctx.lineWidth=swallow?6:3;
      ctx.strokeStyle=ink;
      ctx.stroke(new Path2D('M7 112Q102 55 174 54M81 74L119 24M114 62L171 120M8 114Q93 95 147 137M70 103L142 80M20 121L58 195M29 123L94 187M39 123L126 170M68 122L152 151'));
      for(let i=0;i<10;i++){
        dot(232-i*12,32+13*i-.44*i*i,3.2,'#fffced',1.45,.65);
        dot(217-i*13,21+11*i-.28*i*i,1.7,'#fff4ad');
      }
      if(swallow)paint('M42 66L71 96L62 61ZM92 43L116 80L117 31Z',ink);
    }
    const tex=paintedTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
    return new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,alphaTest:.22,
      transparent:kind===2,depthWrite:kind!==2,opacity:kind===2?.58:1});
  }

  function pollinators(){
    const group=new T.Group();scene.add(group);
    const random=seeded(800);
    // Place narrow circuits over the lemon and lavender beds, loose flights
    // above the lilies and short foraging loops on the small flowers.
    const lanes=[
      [30.955,10.5,0,1.718],[30.8,7.41,1],[31.05,3.28,0],[30.73,-6.65,1],[30.46,-9.19,0],
      [28.3,-3.57,1],[25.1,5.95,0],[22.38,-9,1],[39.84,13.19,0],
      [40.54,3.95,1],[39.25,-4.13,0],[46.4,8.22,1],[46.6,12,0],
      [32.22,6.51,1],[35.64,-5.07,0],[43.36,-6.8,1],[43.12,-6.5,0],
      [30.5,-7.85,2],[30.83,11.29,2,1.31],[30.57,8.47,2],[30.55,3.51,2],
      [28.2,-4,2],[37.95,13.81,2],[29.65,-9.81,2]
    ];
    if(specimen!==null)lanes.splice(0,lanes.length,[34,0,specimen]);
    const flyers=lanes.map(([x,z,kind,perch],i)=>{
      const pond=x>37&&x<43&&z<10;
      const bee=kind===2;
      const gallery=x>43&&z< -6;
      const h=perch??(gallery?4.9:pond?.48:bee?1.57:1.83);
      const width=bee?.36:.91+random()*.42;
      const reach=bee?.61:1.11+random();
      const path=new T.CatmullRomCurve3([
        [0,0,0],[.6,.31,-.37],[.77,.49,-1],[.17,.61,-.73],[-.14,.51,0],
        [.23,.41,.69],[.74,.69,.88],[1,.75,.42],[.73,.53,-.12],[.16,.22,.22]
      ].map(([a,b,d])=>new T.Vector3(x+(gallery?-a:a)*width,h+b*(bee?.46:1.27),z+d*reach)),true);
      const span=bee?.145:.29;
      const study=mark(['monarch','swallowtail','bee'][kind],x,h,z,span,span*.82,span);
      return {path,kind,bee,study,perch,phase:perch?0:(i*.618)%1,period:bee?4+random()*2:8+random()*4,
        size:(bee?.041:.111)*(.86+random()*.24)};
    });
    function instances(geo,mat,n){
      const m=new T.InstancedMesh(geo,mat,n);
      m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      group.add(m);return m;
    }
    const wing=new T.PlaneGeometry(1,1).translate(.5,0,0).rotateX(-PI/2);
    const wings=[0,1,2].map(i=>instances(wing,paintedWing(i),2*lanes.filter(a=>a[2]===i).length));
    const bodies=instances(new T.SphereGeometry(1,5,4),new T.MeshLambertMaterial(),flyers.length*13);
    const body=new T.Object3D(), piece=new T.Object3D(), dir=new T.Vector3();
    const mat=new T.Matrix4(), col=new T.Color();
    const legs=new T.BufferGeometry();
    const lines=new T.BufferAttribute(new Float32Array(flyers.length*6*4*3),3);
    legs.setAttribute('position',lines);
    const limb=new T.LineSegments(legs,new T.LineBasicMaterial({color:0x30201b}));
    limb.frustumCulled=false;group.add(limb);
    const knee=new T.Vector3(),foot=new T.Vector3(),hip=new T.Vector3();
    let n=0;
    function part(x,y,z,rx,ry,rz,c,angle=0){
      piece.position.set(x,y,z);piece.rotation.set(0,angle,0);piece.scale.set(rx,ry,rz);
      piece.updateMatrix();
      bodies.setMatrixAt(n,mat.multiplyMatrices(body.matrix,piece.matrix));
      if(!painted)bodies.setColorAt(n,col.set(c));
      n++;
    }
    let painted=false, frozen=false;
    function flight(time){
      const {x,z}=k.camera.position;
      group.visible=specimen!==null||(x-34)**2+z*z<31**2;
      if(!group.visible||(frozen&&k.state.reduced))return;
      frozen=k.state.reduced;
      const now=frozen?0:time, counters=[0,0,0];
      n=0;let joints=0;
      for(const {path,bee,kind,study,perch,phase,period,size} of flyers){
        const cycle=(phase+now/period)%1;
        const t=perch?Math.max(0,(cycle-.115)/.885):cycle;
        const u=t-(perch?1:.49)*sin(TAU*t)/TAU;
        const air=perch?Math.min(1,sin(PI*t)*4):1;
        const wave=TAU*(phase+now*(bee?12.67:3.38+phase*1.41));
        path.getPoint(u,body.position);
        path.getTangent(u,dir);
        body.position.y+=air*(bee?.025:.081)*sin(wave*.55);
        body.position.x+=air*.071*sin(2.7*now+phase*TAU);
        if(study){
          study.x=body.position.x;study.y=body.position.y;study.z=body.position.z;
        }
        const yaw=Math.atan2(-dir.x,-dir.z);
        body.rotation.set(air*(dir.y*.49+sin(wave)*.09),yaw,air*.46*sin(TAU*u*3),'YXZ');
        if(specimen!==null){
          body.position.set(0,0,0);
          body.rotation.y=PI;
        }
        body.scale.setScalar(size);body.updateMatrix();
        const ink=0x211b23,honey=0xffac26;
        part(0,0,-.095,.089,.087,.14,bee?honey:ink);
        part(0,.02,-.231,.076,.086,.079,ink);
        part(0,0,.12,bee?.118:.055,bee?.118:.063,.213,ink);
        if(bee)for(const z of [.04,.148,.234])part(0,0,z,.124-z*z*.19,.125-z*z*.22,.039,honey);
        const flap=air*(.34+.86*sin(wave)+.11*cos(2*wave))+(1-air)*(.66+.19*sin(now*2));
        const nearby=frozen||body.position.distanceToSquared(k.camera.position)<(bee?6:22);
        for(const side of [-1,1]){
          if(nearby)for(let j=-1;j<=1;j++){
            hip.set(.024*side,0,-.06+j*.069).applyMatrix4(body.matrix);
            knee.set(.12*side,-.056,-.068+j*.183).applyMatrix4(body.matrix);
            foot.set(.137*side,-.224,-.084+j*.238+.13*air).applyMatrix4(body.matrix);
            hip.toArray(lines.array,joints); knee.toArray(lines.array,joints+3);
            knee.toArray(lines.array,joints+6);foot.toArray(lines.array,joints+9);
            joints+=12;
          }
          part(.087*side,.056,-.354,.012,.012,.15,ink,-side*.49);
          part(.154*side,.058,-.484,.021,.021,.028,ink);
          if(bee)part(.093*side,-.094,.102,.066,.069,.074,0xffd112);
          const lift=flap+side*.065*sin(wave+.7);
          piece.rotation.set(0,0,side===1?lift:PI-lift);
          piece.scale.set(1,1,bee?.71:1);piece.position.set(0,.021,.031);piece.updateMatrix();
          wings[kind].setMatrixAt(counters[kind]++,mat.multiplyMatrices(body.matrix,piece.matrix));
        }
      }
      bodies.count=n;
      if(!painted){bodies.instanceColor.needsUpdate=true;painted=true}
      legs.setDrawRange(0,joints/3);lines.needsUpdate=true;
      bodies.instanceMatrix.needsUpdate=true;
      for(const m of wings)m.instanceMatrix.needsUpdate=true;
    }
    tick(flight);
  }


  // Light passes through the roof at the same angle as the campus sun.
  // Feathered streaks, mullion gaps and leaf shadows share a baked texture.
  function lightThroughGlass(){
    const group=new T.Group();scene.add(group);
    const random=seeded(4985),positions=[],uv=[];
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=512;
    const ctx=paintContext(canvas);
    const fade=ctx.createLinearGradient(0,0,0,256);
    for(const [at,a] of [[0,0],[.22,.8],[.56,.44],[1,0]])fade.addColorStop(at,'rgba(255,220,146,'+a+')');
    ctx.fillStyle=fade;ctx.fillRect(0,0,512,256);
    ctx.globalCompositeOperation='destination-in';
    const edge=ctx.createLinearGradient(0,0,512,0);
    for(const [at,a] of [[0,0],[.14,.4],[.23,.78],[.31,.36],[.42,.96],[.57,.57],[.64,.89],[.8,.42],[1,0]])
      edge.addColorStop(at,'rgba(255,255,255,'+a+')');
    ctx.fillStyle=edge;ctx.fillRect(0,0,512,256);
    ctx.globalCompositeOperation='source-over';
    const spot=ctx.createRadialGradient(256,384,0,256,384,125);
    spot.addColorStop(0,'rgba(255,214,117,.95)');spot.addColorStop(.75,'rgba(255,202,100,.35)');
    spot.addColorStop(1,'rgba(255,181,78,0)');
    ctx.fillStyle=spot;ctx.fillRect(0,256,512,256);
    ctx.globalCompositeOperation='destination-out';
    for(let j=0;j<4;j++){
      ctx.fillStyle='rgba(0,0,0,.72)';
      ctx.fillRect(53+j*126,0,9,512);
      ctx.fillRect(0,271+j*71,512,4);
    }
    for(let i=0;i<74;i++){
      const x=random()*512;
      ctx.fillStyle='rgba(0,0,0,'+(.38*random())+')';
      ctx.fillRect(x,0,random()*11,256);
      ctx.beginPath();ctx.ellipse(x,268+random()*225,4+random()*17,3+random()*5,random()*3,0,TAU);ctx.fill();
    }
    const map=paintedTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const shafts=[[34.6,10.9,7.6,1.9],[32.93,6.07,8.3,1.56],[33.93,-4.3,9.8,2.55],
      [34.4,-11.12,10.94,1.59],[39.14,-.58,13,1.86],[26.48,.655,8.34,1.88]];
    const corners=[[-1,0],[1,0],[-1,1],[-1,1],[1,0],[1,1]];
    for(const [x,z,h,r] of shafts){
      for(const [u,v] of corners){
        const d=u*r*(1.3-.31*v);
        positions.push(x-.8*v*h+.456*d,v*h,z+.412*v*h+.89*d);
        uv.push(.5+.5*u,.5+.5*v);
      }
      for(const [u,v] of corners){
        positions.push(x+u*r*1.6,.076,z+(2*v-1)*r*.48+.27*u*r);
        uv.push(.5+.243*u,.5*v);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,
      blending:T.AdditiveBlending,depthWrite:false});
    mat.forceSinglePass=true;
    const sunbeams=new T.Mesh(geo,mat);
    group.add(sunbeams);

    const dustGeo=new T.BufferGeometry(), seeds=[],sources=[];
    for(const [x,z,h,r] of shafts)for(let i=0;i<41;i++){
      const y=.48+random()*(h-.96);
      seeds.push(x-.8*y+(random()-.5)*r*1.61,y,z+.412*y+(random()-.5)*r*1.43);
      sources.push(0);
    }
    for(const point of lanterns){seeds.push(...point);sources.push(1)}
    dustGeo.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
    dustGeo.setAttribute('source',new T.Float32BufferAttribute(sources,1));
    const dust=new T.ShaderMaterial({
      uniforms:{time:{value:0},intensity:{value:.33}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      vertexShader:`
        uniform float time, intensity;
        attribute float source;
        varying float glow, halo;
        void main(){
          halo=source;
          float seed=dot(position,vec3(11.7,1.51,6.22));
          float a=seed+time*.54;
          vec3 p=position+(1.-source)*.23*vec3(sin(a),cos(.9*a),sin(a*.63));
          vec4 view=modelViewMatrix*vec4(p,1.);
          float depth=max(-view.z,.01);
          gl_Position=projectionMatrix*view;
          gl_PointSize=mix(clamp((11.+4.*sin(seed))/depth,1.,5.3),clamp(850./depth,15.,208.),source);
          glow=mix((.55+.37*sin(a*2.4))*smoothstep(.3,1.4,depth)*(1.-smoothstep(7.,19.,depth)),intensity,source);
        }`,
      fragmentShader:`
        varying float glow, halo;
        void main(){
          float d=length(gl_PointCoord-.5);
          float bloom=1.-smoothstep(.08,.5,d);
          gl_FragColor=vec4(1.,.85-.26*halo,.49-.37*halo,glow*mix(bloom,bloom*bloom,halo));
        }`
    });
    group.add(new T.Points(dustGeo,dust));
    tick(t=>{
      const {x,z}=k.camera.position;
      group.visible=(x-34)**2+z*z<33**2;
      if(!group.visible)return;
      dust.uniforms.time.value=k.state.reduced?0:t;
      dust.uniforms.intensity.value=k.twilight?.69:.33;
      sunbeams.visible=!k.twilight;
      mat.opacity=k.state.quality==='light'?.14:.238;
    });
  }
  if(typeof document!=='undefined' && k.camera){
    pollinators();
    lightThroughGlass();
  }


}


// Botanical labels and the Steep insignia are drawn onto one canvas atlas.
// All are applied to the fixed collection furniture, never to the screen.
function labels(k){
  const {THREE:T,scene,box,rod}=k;
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=1024;
  const c=paintContext(canvas);
  c.textAlign='center';c.textBaseline='middle';
  const green='#123b33',cream='#ffeaaf',edge='#e3ae54';
  function plate(x,y,w,h,title,size){
    c.fillStyle=green;c.fillRect(x,y,w,h);
    c.strokeStyle=edge;c.lineWidth=3;c.strokeRect(x+6,y+6,w-12,h-12);
    c.font='bold '+size+'px Georgia,serif';
    c.fillStyle=cream;c.fillText(title,x+w/2,y+h*.51,w*.86);
    for(const d of [x+21,x+w-21]){
      c.fillStyle=edge;c.beginPath();c.arc(d,y+h/2,3,0,TAU);c.fill();
    }
  }
  const names=['Juniper berries','Coriander seeds','Angelica root','Blossom','Lemon','Juice'];
  names.forEach((n,i)=>plate((i%2)*512,Math.floor(i/2)*128,512,128,n,49));
  plate(0,384,1024,144,'THE UPPER WALK',81);
  plate(0,528,1024,144,'STEEP   ·   CONSERVATORY',72);
  const palette=['#8c3a48','#276650','#a16517','#235369'];
  for(let i=0;i<4;i++){
    const X=i*256;
    function pennant(t,color){
      c.fillStyle=color;c.beginPath();c.moveTo(X+t,672+t);c.lineTo(X+256-t,672+t);
      c.lineTo(X+256-t,886-t*.2);c.lineTo(X+128,1020-t);
      c.lineTo(X+t,886-t*.2);c.closePath();c.fill();
    }
    pennant(2,edge);pennant(11,palette[i]);
    c.save();c.translate(X+128,885);
    c.strokeStyle=cream;c.fillStyle=cream;c.lineWidth=7;
    for(const sign of [-1,1]){
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(0,-56,sign*14,-89,sign*74,-124);
      c.bezierCurveTo(sign*79,-23,sign*28,-47,0,0);c.fill();
      c.strokeStyle=palette[i];c.beginPath();c.moveTo(0,1);c.lineTo(sign*62,-100);c.stroke();
    }
    c.beginPath();c.ellipse(0,-118,14,48,0,0,TAU);c.fill();
    c.strokeStyle=cream;c.beginPath();c.moveTo(0,-7);c.lineTo(0,35);c.stroke();c.restore();
  }
  const texture=paintedTexture(canvas,4);
  texture.colorSpace=T.SRGBColorSpace;
  const geometry=new T.BufferGeometry(),positions=[],uv=[];
  function panel(x,y,z,span,h,angle,l,t,w,d){
    const u=span*.5*cos(angle),v=-span*.5*sin(angle);
    for(const [a,b] of [[1,1],[-1,1],[-1,-1],[-1,-1],[1,-1],[1,1]]){
      positions.push(x+u*a,y+b*h/2,z+v*a);
      uv.push((l+2+(w-4)*(a+1)/2)/1024,1-(t+2+(d-4)*(1-b)/2)/1024);
    }
  }
  for(const [i,z] of [-6.188,-7,-7.812,11.312,10.5,9.688].entries())
    panel(31.282,.87,z,.687,.179,PI/2,(i%2)*512,Math.floor(i/2)*128,512,128);
  // North stair newel bears the gallery name, facing the bright central aisle.
  box(36.82,1.36,-12.083,1.965,.32,.11,brass);
  panel(36.82,1.36,-12.024,1.912,.277,0,0,384,1024,144);
  // Each pennant is suspended at the side of a column.
  for(const x of [25,43])for(const z of [-8,8]){
    const a=x===25?1:-1;
    rod([x,5.06,z],[x+a*1.78,5.06,z],.044,0xc1903e);
    panel(x+a*1.08,4.19,z,1.269,1.747,0,256*((a===1?0:2)+(z<0?1:0)),672,256,352);
  }
  for(const dir of [-1,1]){
    panel(34,8.29,dir*16.16,6.32,.9,dir===1?0:PI,0,528,1024,144);
    panel(34,8.29,dir*15.84,6.32,.9,dir===1?PI:0,0,528,1024,144);
    box(34,8.29,dir*16,6.46,1.026,.288,brass);
    const x=34+15*dir;
    panel(x+dir*.15,6.139,0,3.941,.552,dir*PI/2,0,528,1024,144);
    panel(x-dir*.15,6.139,0,3.941,.552,-dir*PI/2,0,528,1024,144);
    box(x,6.139,0,.272,.586,4.03,brass);
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({map:texture,emissiveMap:texture,side:T.DoubleSide,alphaTest:.46});
  k.tick(()=>mat.emissive.set(k.twilight?0xe0be83:0));
  const mesh=new T.Mesh(geometry,mat);
  scene.add(mesh);
}
