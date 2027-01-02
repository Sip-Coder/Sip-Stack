import {campusGripPass} from './grip-campus.js';
// Oppose round handles and sample vessels with the thumb pad. Use the
// hand's own bind frame (mm), where +Y is along the shaft, +X is toward
// the back of the hand and +Z travels from the wrist to the knuckles.
import {Vector3,MathUtils,Quaternion} from 'three';
import {workHand,workPhase} from './campus-work-hand.js';
import {cuticles} from './campus-hands.js';

const {PI,cos,sin,max,hypot}=Math;
const {smoothstep:ease}=MathUtils;

export function toolPalms(mesh,actor,radius,update) {
  return bindPalms(mesh,actor,10*radius,undefined,update);
}

export function bindPalms(mesh,actor,r,custom,update) {
  cuticles(actor);
  const anchors=[];
  const fits=mesh.groups.filter(g=>g.center&&mesh.spec.grips[g.side<0?0:1]).map(hand=>{
    const fore=mesh.groups.find(g=>g.name==='Forearm '+(hand.side<0?'R':'L'));
    return wrap(actor,mesh,hand,fore,r,anchors,custom);
  });
  if(update)turnSamples(actor,anchors,update);
  return (load,shift)=>{for(const fit of fits)fit(load,shift)};
}

// Register visible labels and scale markings to the palm. Axial rotation
// is read from a full palm ring clear of the opening for the thumb.
// Re-level the contents after rotating to preserve a flat free surface.
function turnSamples(actor,anchors,fill) {
  const vessels=actor.glasses||actor.samples;
  const v=new Vector3(),mid=new Vector3(),inv=new Quaternion();
  const pose=actor.afterPose;
  actor.afterPose=()=>{
    pose();
    vessels.forEach((glass,i)=>{
      mid.set(0,0,0);
      for(const offset of anchors[i])mid.add(v.fromArray(actor.rig.positions,offset));
      mid.divideScalar(anchors[i].length).sub(glass.position).applyQuaternion(inv.copy(glass.quaternion).invert());
      glass.rotateY(Math.atan2(mid.x,mid.z)-(i?1:-1)*PI/2);
      fill(i,inv.copy(glass.quaternion).invert());
    });
  };
}

// The four arc lengths are measured along the fingers from knuckle
// to tip. The spoon and paddle retain their existing wrap and pressure.
function profile(actor,r,width) {
  const wide=width>1;
  if(actor.studioGrip)return campusGripPass(actor.studioGrip,width);
  if(!actor.samples&&!actor.glasses)return {
    drop:0,under:1.27,pad:.259,thumb:.139,
    angle:[2.69,2.82,2.64,2.16].map(a=>a+(18-r)*.088),arch:[0,0,0,0]
  };
  if(r<10)return {
    drop:wide?6.2:2,under:2.75,pad:.329,thumb:.19,
    angle:[3.03,3.14,3.06,2.46],arch:[15.3,16.4,14.9,12.7].map(h=>h*(wide?1.14:1))
  };
  // Leave the sample code clear. Zuri's graduated band sits lower.
  return {
    drop:actor.samples?11.8:wide?6.2:2,under:1.27,pad:.298,thumb:.139,
    angle:[71.8,76.7,70.4,53.7].map(l=>l*width/(r+8*width)),
    arch:[.7,.5,1.4,2.5].map(h=>h*width)
  };
}

function wrap(actor,mesh,hand,fore,r,anchors,custom) {
  const {at,ring,web,height,paint,rows,rim,edge,fitReach}=workHand(actor,hand,fore,14);
  const width=mesh.man?1.1:1;
  const length=75*width;
  const fit=custom||profile(actor,r,width),{drop}=fit;
  anchors[hand.side<0?0:1]=rows[13].map(i=>3*(hand.vert+i));
  for(let f=0;f<5;f++) {
    const thumb=f===4, y=(26.4-17.6*f)*width;
    const breadth=[8.43,8.55,8.1,7.3,10.65][f]*width;
    const sweep=thumb?(fit.thumbSweep??-1.79):fit.angle[f], lift=thumb?0:fit.arch[f];
    for(let k=thumb?1:0;k<16;k++) {
      const t=(height[k]-86)/74;
      const size=breadth*[1.07,1.02,.994,.975,.99,1.035,.975,.94,.91,.965,.92,.89,.876,.817,.63,.32][k];
      // Turn the guide finger around the shaft first, then run its
      // distal link along the handle. Rotate the cross section with it.
      const guide=fit.guide && f===0;
      const phase=guide?t*(2-t):t;
      const theta=(thumb?-1.54:0)+sweep*phase;
      const offset=sweep*(workPhase(f,k,t)-t);
      const slide=fit.travel?.[f]??0;
      const h=thumb?width*(23.2+(fit.guide?30:21.8)*ease(t,0,.91)):
        y+width*([1.6,.57,-.9,-2][f]*sin(PI*t)-2.7*t+slide*t*t);
      // On a narrow stem the middle joints arch away from the
      // shaft. The fingertip can return to the glass without making
      // the finger shorter or rolling it through the palm.
      const arch=lift*sin(PI*t)**2*(1-ease(t,.76,.92));
      const ray=r+breadth*(1.09-.34*t+.075*ease(t,.9,1))+arch;
      const slope=guide?Math.atan2(2*t*slide,2*(1-t)*sweep*ray):0;
      for(const [j,i] of ring(f,k).entries()){
        const a=2*PI*j/9,d=cos(a),u=sin(a);
        const dist=ray+size*d;
        // Arc the dorsal knuckle while preserving the palmar support.
        const angle=theta+offset*ease(d,0,1)-u*size*sin(slope)/ray;
        at[i].set(dist*cos(angle),h-drop+u*size*(thumb?-1:cos(slope)),dist*sin(angle));
        paint(i,(thumb?53:y/width)+u*8.4*size/breadth,height[k],d,k===5||k===9?1:0);
      }
    }
  }
  // A common wall between each pair of digits, just beyond the knuckles.
  for(const {i,f,j} of web){
    at[i].set(r+(17-7*(j-1))*width,17.6*(1-f)*width-drop,j===2?2:0);
    paint(i,(at[i].y+drop)/width,86,2-j);
  }
  for(let k=0;k<17;k++)for(const [j,i] of rows[k].entries()){
    const t=(k-2)/15,a=PI*(2*j/rows[k].length-.5),u=sin(a),d=cos(a);
    const to=at[edge[Math.round(j*24/rows[k].length)]];
    const spread=ease(t,0,.72),blend=ease(t,.39,1);
    const back=(r+9.6*width)*sin(t*PI/2);
    const h=(20.7-6*spread+2.5*u*u*spread)*width*d;
    const x=(22+16.5*spread)*u;
    const wrist=ease(k,0,2);
    at[i].set(back*wrist+h*(.59+.41*wrist),x*width*(.63+.37*wrist),-length*(1-t));
    at[i].x+=(to.x-r-9.6*width-h)*blend;
    at[i].y+=(to.y-x*width)*blend;
    at[i].z+=to.z*blend;
    // Sweep the inside a little farther under the first knuckle so
    // its two flat facets follow the round handle.
    if(k===16)at[i].z-=fit.under*Math.min(d,0);
    paint(i,x,86*t,d);
  }

  // Relax only the web where the thumb emerges from the heel of the hand.
  const {indices}=actor.rig;
  const nodes=new Map([...rim,...ring(4,1),...ring(4,2)].map(i=>[i,[]]));
  for(let j=hand.start;j<hand.end;j+=3)for(let k=0;k<3;k++)
    nodes.get(indices[j+k]-hand.vert)?.push(at[indices[j+(k+1)%3]-hand.vert]);
  for(let pass=0;pass<4;pass++) {
    const next=[];
    for(const [i,neighbours] of nodes) {
      const mean=new Vector3();
      for(const p of neighbours)mean.add(p);
      next.push(mean.divideScalar(neighbours.length).lerp(at[i],.43));
    }
    let n=0;
    for(const i of nodes.keys())at[i].copy(next[n++]);
  }

  fitReach();
  const [cx,cy,cz]=hand.center;
  const side=hand.side, pads=[];
  const {V}=mesh;
  // The straight edges between sampled rings cut inward on a cylinder.
  // Retain a small radial allowance even under full pressure, smaller
  // on the thumb because its arc is shorter over the same ring count.
  for(const [i,p] of at.entries()){
    const j=hand.from+3*i;
    const rho=hypot(p.x,p.z);
    const ux=side*p.x/rho,uz=-p.z/rho;
    V[j]=cx+.1*side*p.x;
    V[j+1]=cy-.1*p.z;
    V[j+2]=cz+.1*p.y;
    if(rho<r+6)pads.push({j,ux,uz,rho,limit:r+(i>=1013?fit.thumb:fit.pad)});
  }
  if(fit.squeeze)return fit.squeeze(mesh,hand,pads);
  return load=>{
    const force=.54*(side<0?load:1-load);
    for(const {j,ux,uz,rho,limit} of pads){
      const distance=.1*max(limit,rho-(.67+force)*(1-ease(rho,r+1,r+6)));
      V[j]=cx+ux*distance;
      V[j+1]=cy+uz*distance;
    }
  };
}
