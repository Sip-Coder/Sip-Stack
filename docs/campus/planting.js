import {paintContext,paintedTexture} from './surface-texture.js';
import {farmPlots} from './farm.js';
import {atLanding} from './river-steps.js';
import {court,radius,ground,crossings,railZ,boreDepth,railEdge} from './world.js';
const {sin,cos,PI,hypot,abs}=Math;
const palette=[0x8baf49,0xa0b548,0x63874b,0x92a336,0x93b751,0xbabb47];
const florets=[0xff7b80,0xffcf4b,0xb381dc,0xfff2d6,0xff6278,0x9285ea];
let seed=58817;
const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const pick=a=>a[Math.floor(rnd()*a.length)];

// The tiny leaves in a spray share a cutout texture. Branches, bouquets,
// cypresses, hedges and vines are separate forms with volume at all angles.
function leaves(type){
  const map=document.createElement('canvas');map.width=map.height=256;
  const c=paintContext(map);
  function leaf(x,y,r,l,a,shade){
    c.save();c.translate(x,y);c.rotate(a);
    const col=b=>'rgb('+b+','+b+','+b+')';
    c.fillStyle=col(shade);c.beginPath();c.moveTo(0,0);
    c.quadraticCurveTo(-r,-l*.53,0,-l);c.quadraticCurveTo(r,-l*.49,0,0);c.fill();
    c.fillStyle=col(shade*.78);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-r,-l*.5,0,-l);c.fill();
    c.restore();
  }
  if(type==='blossom'){
    for(let i=0;i<65;i++){
      const a=rnd()*PI*2,r=95*Math.sqrt(rnd()),x=127+r*cos(a),y=128+r*sin(a);
      const w=5+rnd()*7;
      for(let j=0;j<5;j++)leaf(x,y,w,w*1.56,j*1.257+a,184+rnd()*71);
      c.fillStyle='#fff4c9';c.beginPath();c.arc(x,y,w*.37,0,2*PI);c.fill();
    }
  }else if(type==='spray'){
    for(let i=0;i<14;i++){
      const a=PI*(rnd()-.5)*.81,h=93+rnd()*75,x=128+sin(a)*h*.54,y=200-cos(a)*h;
      c.strokeStyle='#696969';c.lineWidth=1.5;c.beginPath();c.moveTo(128,249);c.lineTo(x,y);c.stroke();
      for(let j=0;j<7;j++){
        const f=(j+.5)/7;
        leaf(128+(x-128)*f,249+(y-249)*f,13+rnd()*9,38+rnd()*24,a*.66+(j%2?.88:-.88),115+f*105+21*rnd());
      }
    }
  }else{
    for(let i=0;i<570;i++){
      const a=rnd()*PI*2,r=Math.sqrt(rnd()),x=128+cos(a)*r*108,y=128+sin(a)*r*105;
      leaf(x,y,7+rnd()*11,10+rnd()*14,a+PI*.5+rnd(),102+rnd()*90+64*(1-y/256));
    }
  }
  const tex=paintedTexture(map);tex.colorSpace=THREE.SRGBColorSpace;
  return new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide,alphaTest:.41});
}

export function planting(k,{shade,finishMask,isPath}){
  const T=THREE, {box,cyl,block,rod,ball}=k;
  const mats=['canopy','spray','blossom'].map(leaves);
  const batches=new Map(), temp=new T.Object3D();
  const quad=new T.PlaneGeometry(1,1);
  function spray(type,x,y,z,w,h,turn,lean,color,tilt=0){
    const key=[type,Math.floor((x+10)/40),Math.floor(z/42)].join('/');
    if(!batches.has(key))batches.set(key,{type,items:[]});
    temp.position.set(x,y,z);temp.scale.set(w,h,1);
    temp.rotation.set(lean,turn,tilt,'YXZ');temp.updateMatrix();
    batches.get(key).items.push([temp.matrix.clone(),color]);
  }
  function bush(x,y,z,r,flower,wide=1){
    for(let a=0;a<5;a++)spray(1,x,y+r*.46,z,wide*r*1.55,r*1.4,a*1.257,.28+rnd()*.64,pick(palette));
    if(flower)for(let i=0;i<4;i++)spray(2,x+cos(i*1.571)*r*.23*wide,y+r*(.85+rnd()*.24),z+sin(i*1.571)*r*.34,
      r*.82,r*.68,i*1.571,-.58,flower);
  }
  function cypress(x,z,h){
    const y=ground(x,z);
    cyl(x,y+h*.26,z,h*.014,h*.026,h*.56,0x60402a,7);
    cyl(x,y+h*.61,z,0,h*.119,h*.87,0x24482b,7);
    for(let i=0;i<4;i++){
      const cy=y+h*(.24+i*.19),w=h*(.27-.052*i);
      for(let j=0;j<4;j++)spray(0,x,cy,z,w,h*.43,j*.83+.2*i,0,i>1?0x538034:0x3f622b);
    }
    shade(x,z,1.4,1.4);block(x,z,.44,.44);
  }
  const trees=[];
  function tree(x,z,h,blossom){
    // Keep the canopies low along the northern approach.
    if(abs(z+28)<3 && abs(x)<69)h=Math.min(h,7);
    const y=ground(x,z),bark=0x61412f,base=[x,y+h*.24,z],r=h*.29;
    trees.push([x,z]);shade(x,z,r*1.3,r*1.3,.53);block(x,z,h*.08,h*.08);
    cyl(x,y+h*.16,z,h*.018,h*.038,h*.36,bark,7);
    const color=pick(palette);
    for(let i=0;i<6;i++){
      const angle=i*2.4+x,dist=i===0?.01:r*(.54+.35*rnd());
      const tx=x+cos(angle)*dist,tz=z+sin(angle)*dist,ty=y+h*(i===0?.85:.55+rnd()*.2);
      rod(base,[tx,ty,tz],h*.015,bark,5);
      const size=h*(.35+rnd()*.15);
      for(let a=0;a<5;a++)spray(0,tx,ty,tz,size,size*.96,a*1.31,1.71*rnd()-.85,
        i===0?0xc0c54c:color,angle);
      if(blossom) for(let a=0;a<3;a++)spray(2,tx,ty+.06*h,tz,size*.87,size*.86,a*1.26,-rnd(),blossom,angle);
    }
  }
  function clear(x,z,pad){
    if(radius(x,z)<court.basin+pad+1.5)return false;
    if(x< -57.25&&z< -39&&z> -62||abs(x)<15.6||isPath(x,z)||x>=16&&x<=51&&abs(z)<18||hypot(x-23,z+46)<12)return false;
    if(trees.some(([u,v])=>hypot(u-x,v-z)<pad+1.7))return false;
    return !k.boxes.some(b=>abs(x-b.x)<b.w+pad&&abs(z-b.z)<b.d+pad);
  }
  for(const [x,z,h] of [[-16,9,6],[-19,-17,9],[17.3,8,6],[17,13,5.1],[17,-11,6],[18,-20,8],[-23,33,9],[-20,40,7],[-18,42,9],[16,44,9],[-16,-43,7],[-24,-43,7],[65,-29,7],[50,-29,8]]){
    if(radius(x,z)>20)cypress(x,z,h);
  }
  for(const [x,z,h] of [[-18,17.32,4.68],[-19,-9,6.6],[17.5,-5.7,5.4],[16.8,4.6,5.5],[-23,29.59,3.7],[18,39.8,6.5],[-17.9,-26.3,6.5],[-45.5,27.9,5.6],[-48.1,22.5,9],[48,23,7],[57,21,6.5],[-23,-26.1,7]]){
    if(radius(x,z)>20)tree(x,z,h,z===17.32||z===4.6?0xffbfc5:null);
  }
  // Matched rows of cypresses mark approaches to the quad and the farm.
  for(let i=0;i<6;i++){
    cypress(38+i*6,-33.6,6+rnd()*2);
    // Keep the crowns clear of the water and juice transfer lines.
    const height=5+rnd()*2;
    if(i>=3)cypress(-25-i*5,-30.81,height);
  }
  // The first nine metres beyond each stone portal are a planted roof.
  // Keep roots out of it and allow the full crown to clear a curving track.
  function nearRail(x,z,r){
    const crossing=z<0?-35:23;
    if(abs(x)-r>railEdge(x,crossing)+boreDepth)return false;
    const a=railZ(x-r,crossing),b=railZ(x+r,crossing);
    return z+r>Math.min(a,b)-2.9&&z-r<Math.max(a,b)+2.9;
  }
  // Keep both gates and the lanes between crop rows open to walkers.
  const inFields=(x,z)=>x< -48&&z<25&&z> -38||x< -53&&z> -46&&z<=-38;
  for(let i=0;i<240;i++){
    const x=(rnd()>.48?-1:1)*(16+rnd()*63),z=-70+rnd()*136;
    if(inFields(x,z)||!clear(x,z,2))continue;
    const h=4+rnd()*6;
    if(!nearRail(x,z,h*.61))tree(x,z,h,rnd()<.14?0xf4a9be:null);
  }
  farmPlots(k,{isPath,shade},clear,spray);
  // Herbs, wildflower drifts and shade patches just off the paved paths.
  for(let i=0;i<1070;i++){
    const x=(rnd()<.5?-1:1)*(15.4+rnd()*55),z=58-rnd()*123;
    if(inFields(x,z)||isPath(x,z)||x>18&&x<50&&abs(z)<17||hypot(x-23,z+46)<10.9)continue;
    if(!clear(x,z,.29))continue;
    const r=.38+rnd()*.81;
    if(nearRail(x,z,r*1.1))continue;
    shade(x,z,r,r,.57);bush(x,ground(x,z)-.07,z,r,rnd()<.55?pick(florets):null);
  }
  for(const s of [-1,1]){
    for(let i=-61;i<56;i++){
      if(atLanding(s,i)||crossings.some(z=>abs(z-i)<3)||radius(9,i)<court.basin+.5)continue;
      const x=9.25*s;
      if(i%6!==0) bush(x,.43,i,.56+rnd()*.39,florets[Math.floor((i+63)/3)%6],1.35);
      if(i%6===0){
        for(let j=0;j<3;j++)bush(x+s*.32,.07,i+(j-1)*.49,.52,pick(florets));
      }
    }
    for(const z of crossings){
      for(let i=-18;i<=18;i++){
        const x=i*.56,y=ground(x,z);
        if(s===-1&&z===16&&x>0&&x<4.2)continue;
        bush(x,y+.59,z+s*2.22,.43,florets[Math.floor((i+18)/3)%6]);
        if(i%3===0)for(let j=0;j<4;j++)bush(x+.11*sin(j),y+.2-j*.19,z+s*2.4,.33,j%3?null:pick(florets));
      }
    }
  }
  // Glazed terracotta planters on either side of the arcade.
  for(const [x,z] of [[-14.65,26.77],[-14.75,32.1],[-16,17.8],[-15.6,7],[-24,2.1],[-39.8,1.4],[16.4,12.1],[15,-4.1],[21,-34.7],[25,-34.7],[19,17.56],[47,16.9],[50,2.65],[37.7,18.4]]){
    if(radius(x,z)<20)continue;
    const y=ground(x,z);
    cyl(x,y+.39,z,.43,.28,.76,0xa34f30,14);
    for(const d of [.08,.56,.69])cyl(x,y+d,z,.35+d*.17,.35+d*.17,.073,0xe49c67);
    block(x,z,.81,.81);shade(x,z,.94,.94);
    for(let a=0;a<7;a++)bush(x+.31*sin(a),y+.69,z+.31*cos(a),.39+rnd()*.35,a%2?0xa596fc:0xef73a6);
  }
  // Clipped garden borders and alternating white and purple cascades.
  for(const {x,y,z,phase} of k.flowerBoxes||[]){
    for(let j=0;j<3;j++){
      const a=phase+(j-1)*.033;
      bush(x+.37*(j-1)*cos(a),y,z+.37*(j-1)*sin(a),.42,florets[(Math.round(Math.abs(x)*10)+j)%6]);
    }
    for(let i=0;i<4;i++)bush(x+.31*sin(phase),y-.20-i*.143,z-.31*cos(phase),.23,i%2?0xc598ff:null);
  }
  // Small parterres mark the stretches between the bridge landings.
  // Keep the river road, main entrances and viewing lanes open.
  function parterre(x,z,h,angle,colour){
    if(!k.valid(x,z)||k.boxes.some(b=>abs(x-b.x)<b.w+.57&&abs(z-b.z)<b.d+.57))return;
    const y=ground(x,z),w=.71;
    for(const [v,r,t,col] of [[.08,.78,.31,0xbb9169],[.305,.69,.21,0xf1d399],[.442,.76,.08,0xf7dfa9],[.485,.65,.03,0x4d3625]]){
      cyl(x,y+v,z,r,r,t,col,12);
    }
    k.block(x,z,1.3,1.3);
    if(h)cypress(x,z,h);
    shade(x,z,1.4,1.3);
    for(let i=0;i<9;i++){
      const a=i*PI*2/9+angle,r=i===0?0:w*.74;
      bush(x+r*sin(a),y+.41,z+r*cos(a),.52+rnd()*.22,i%3?colour:0xffeec9);
    }
    k.pool(x,z,2.75,2.75,.42);
  }
  for(const side of [-1,1]){
    for(const [deg,h] of [[54,4.9],[62,0],[83,5.6],[96,0],[127,4.2]]){
      const a=deg*PI/180, r=court.basin+1;
      parterre(side*r*sin(a),court.z-r*cos(a),h,a,deg%2?0xe473a2:0xb491f7);
    }
  }
  for(const [x,z,h] of [[-31,3.94,5],[-25,3.94,3.9],[-43,3.94,4],[-36.5,3.94,0],
    [22.5,15.7,5.3],[27,15.7,0],[17.3,18.68,4.3],[-15.52,38,5.5],[-15.3,51.7,4.3],
    [-9.55,51.7,4.3],[-15.3,55,0],[-21,19.11,0],[-15.5,12.3,0]]){
    parterre(x,z,h,0,0xb780ff);
  }
  for(const {type,items} of batches.values()){
    const mesh=new T.InstancedMesh(quad,mats[type],items.length);
    for(let i=0;i<items.length;i++){
      mesh.setMatrixAt(i,items[i][0]); mesh.setColorAt(i,new T.Color(items[i][1]));
    }
    mesh.castShadow=type!==2;mesh.receiveShadow=true;
    mesh.computeBoundingSphere();
    sceneAdd(mesh,type);
  }
  function sceneAdd(mesh,type){
    k.scene.add(mesh);
    if(type)k.tick(()=>{mesh.visible=k.camera.position.distanceTo(mesh.boundingSphere.center)<mesh.boundingSphere.radius+67});
  }
  finishMask();
}
