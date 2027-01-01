import * as T from 'three';
import {castGlove} from './servo-casting.js';
import {fitCasting,fieldCasting} from '../characters/hummin-shell-fit.js';

const {smoothstep}=T.MathUtils;
const pulse=(t,a,b,c,d)=>smoothstep(t,a,b)*(1-smoothstep(t,c,d));

// Run the hinge centres through the same two shell fits as the plates.
// Rotate the merged pieces about those pins, without scaling them or
// splitting the hand into a draw call per knuckle.
function hinges(rig,side) {
  castGlove(rig,side);
  const hand=rig['hand'+side],sign=side==='L'?1:-1;
  const joints=Array.from({length:10},()=>({matrix:new T.Matrix4()}));
  const parts=[];
  const p=new T.Vector3(),n=new T.Vector3();
  for(const mesh of rig.garments.surfaces['hand'+side]) {
    if(!mesh.userData.digits)continue;
    const {position,normal}=mesh.geometry.attributes;
    const ranges=mesh.userData.digits.map(({finger,joint,pivot,offset,count})=>{
      const hinge=joints[2*finger+joint];
      if(!hinge.center) {
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(pivot,3));
        g.setAttribute('normal',new T.Float32BufferAttribute([0,0,1],3));
        fitCasting(g,hand);
        fieldCasting(g,hand);
        hinge.center=new T.Vector3().fromBufferAttribute(g.attributes.position,0);
        g.dispose();
      }
      return {start:offset,end:offset+count,matrix:hinge.matrix};
    });
    parts.push({position,normal,ranges,rest:position.clone(),directions:normal.clone()});
    position.setUsage(T.DynamicDrawUsage);
    normal.setUsage(T.DynamicDrawUsage);
  }
  const angles=new T.Euler(),offset=new T.Matrix4();
  function pivot(id,x,y,z) {
    const {center:c,matrix:m}=joints[id];
    m.makeRotationFromEuler(angles.set(x,y,z)).setPosition(c);
    m.multiply(offset.makeTranslation(-c.x,-c.y,-c.z));
    if(id%2)m.premultiply(joints[id-1].matrix);
  }
  return frame=>{
    const u=frame.emote;
    const left=side==='L';
    // Let the palm open into the tuck and close as the hips come upright.
    // Switching straight to zero curl at the edge of Roll snaps the tips.
    const tuck=frame.state==='roll'?smoothstep(rig.chest.rotation.x,0,.46):0;
    // The controller starts a standing roll with an instant 2.65 m/s push.
    // Feed that velocity into the grip only as the legs come back under it.
    const pace=frame.state==='roll'?smoothstep(rig.hips.rotation.x,1,5.9):1;
    const walk=pace*smoothstep(frame.speed,.1,3.6);
    const release=left?pulse(u,.048,.204,.32,.512):pulse(u,.241,.388,.746,.927);
    const bow=left?0:pulse(u,.353,.437,.693,.795);
    for(let k=0;k<4;k++) {
      const order=left?k:3-k;
      const lag=order*.015;
      const open=left ? pulse(u,.073+lag,.175+lag,.357-lag,.525-lag) : release;
      // Let the distal motor finish after the proximal one. Dampen
      // the oscillation as the palm passes into the service bow.
      const follow=left ? pulse(u,.089+lag,.191+lag,.37-lag,.54-lag) : open;
      const settle=left ? Math.sin(29*u-.55*order)*open*(1-smoothstep(u,.29,.49)) : 0;
      const idle=(1-tuck)*(.095+.042*order+.12*walk)*(1-open);
      const spread=(k-1.5)*(.014+.092*open);
      pivot(2*k,-idle+.085*open+.031*settle-.025*bow,0,spread);
      pivot(2*k+1,-1.45*idle+.23*follow+.07*settle,0,0);
    }
    // Keep the pad facing the fingers as the socket opens. Ease the
    // supporting thumb back towards the palm as it meets the bib.
    pivot(8,(left?.029:.186)*release,sign*.062*release,-sign*.16*release);
    const unfold=left?pulse(u,.082,.231,.315,.47):release;
    pivot(9,.044*unfold,0,-sign*.147*unfold);
    for(const {position,normal,ranges,rest,directions} of parts) {
      for(const {start,end,matrix} of ranges)for(let i=start;i<end;i++) {
        p.fromBufferAttribute(rest,i).applyMatrix4(matrix);
        n.fromBufferAttribute(directions,i).transformDirection(matrix);
        position.setXYZ(i,p.x,p.y,p.z);
        normal.setXYZ(i,n.x,n.y,n.z);
      }
      normal.needsUpdate=position.needsUpdate=true;
    }
  };
}

export function servoHands(rig) {
  const wave=hinges(rig,'L'),touch=hinges(rig,'R');
  // Ease the stitched pocket into its padding without moving its sewn rim.
  // The badge and cloth move together. Never integrate from the last pose.
  const surfaces=rig.garments.surfaces;
  const bib=surfaces.bib[0].parent;
  const emblem=bib.getObjectByName('Embroidered grape bib');
  const z=emblem.position.z;
  const pocket=surfaces.badgePocket[0].geometry;
  const pos=pocket.attributes.position,rest=pos.clone();
  const weight=Float32Array.from({length:pos.count},(_,i)=>
    (1-smoothstep(Math.abs(pos.getX(i)),.031,.037))*
    (1-smoothstep(Math.abs(pos.getY(i)-.061),.025,.033)));
  let last=0;
  return frame=>{
    wave(frame);
    touch(frame);
    // The apron bows outward as the hips hinge. Share that travel between
    // the soft pocket and the glove rotating about a fixed wrist socket.
    const rise=frame.emote>=0 ? bib.position.z : 0;
    const sink=.0012*smoothstep(rise,.027,.038);
    if(rise>.0248){
      const lift=rise<.0285 ? (rise-.0248)**2/.0074 : rise-.02665;
      rig.handR.rotateX((lift-sink)/.060);
    }
    if(last!==sink){
      emblem.position.z=z-sink;
      for(let i=0;i<pos.count;i++)pos.setZ(i,rest.getZ(i)-weight[i]*sink);
      pos.needsUpdate=true;
      pocket.computeVertexNormals();
      last=sink;
    }
  };
}
