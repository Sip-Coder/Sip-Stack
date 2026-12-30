// Tailor the studio's walking clothes to the planted leg frames. The source
// rig works in cm. Only the posed garment buffers use metres.
import {Vector3,Matrix4,MathUtils} from 'three';
const {smoothstep:ease,lerp:mix}=MathUtils;
const {abs,max,min,cos,sin,PI}=Math;
const fall=x=>Math.exp(-x*x);
const vec=()=>new Vector3();

// Both campus editions keep a separate grid for each continuous panel,
// including the open trouser inseam and the turned facing of a sleeve.
function pieces(mesh,g) {
  const I=mesh.indices, result=[];
  for(let i=g.start;i<g.end;) {
    const first=I[i],width=max(I[i+1],I[i+2])-first;
    const wrap=I[i+6*(width-1)]===first+width-1;
    const step=6*(wrap?width:width-1);
    if(!step)throw Error('Invalid clothing panel');
    let rows=1;
    do {i+=step;rows++;} while(i<g.end&&I[i]===first+width*(rows-1));
    result.push({from:3*first,width,rows,wrap});
  }
  return result;
}

// A sharper fold in the fabric than the limb is a lighting cue, but a
// crease straight across the elbow is not. Recover the actual normal
// after posing, using the neighbours along the yarn and across the panel.
function lighting(panel,rig) {
  const {from,width,wrap,rows}=panel,{positions:p,normals:n}=rig;
  const u=vec(),v=vec(),old=vec();
  const step=3*width;
  return ()=>{
    for(let j=1;j<rows-1;j++)for(let i=0;i<width;i++){
      const k=from+j*step+3*i;
      const low=i?k-3:wrap?k+step-3:k;
      const high=i<width-1?k+3:wrap?k-step+3:k;
      u.fromArray(p,high).sub(old.fromArray(p,low));
      v.fromArray(p,k+step).sub(old.fromArray(p,k-step));
      u.cross(v).normalize();
      old.fromArray(n,k);
      if(u.dot(old)<0)u.negate();
      old.lerp(u,.87).normalize().toArray(n,k);
    }
  };
}

function sleeves(m,rig) {
  const {V,groups,man}=m;
  const elbow=man?113.3:107.3;
  const outer=man?25.48:22.76;
  const fronts=[],lights=[];
  for(const g of groups) {
    if(!g.name.startsWith('Sleeve')||g.held) continue;
    const side=g.side,panels=pieces(m,g);
    const rolled=!m.spec.museum;
    lights.push(lighting(panels[0],rig));
    if(rolled) {
      // Place the turn-up on the upper arm and continue the flesh beneath
      // the lining. Keep the actual elbow centre and wrist where they are.
      const arm=groups.find(a=>a.name.startsWith('Forearm')&&a.side===side);
      const fore=pieces(m,arm)[0];
      lights.push(lighting(panels[4],rig),lighting(fore,rig));
      for(let j=0;j<fore.rows;j++) for(let i=0;i<fore.width;i++) {
        const k=fore.from+3*(j*fore.width+i),dy=V[k+1]-elbow;
        const u=side*V[k]-outer,v=V[k+2]+1.39;
        const bone=fall(dy/2.62)*ease(-v,1.1,3.7);
        const fold=fall((dy+.6-.19*u)/1.3)*ease(v,1.54,4.05);
        const tuck=ease(dy,.02,3.5);
        V[k+1]+=2.38*tuck;
        V[k]-=side*(.36*tuck+.087*fold);
        V[k+2]-=.456*bone+.19*fold;
        arm.weights[k-arm.from]=ease(V[k+1]-elbow,-6,5.6);
      }
    }
    for(let i=g.from;i<g.to;i+=3) {
      const y=V[i+1]-elbow,x=V[i]*side-outer,z=V[i+2]+1.39;
      if(rolled) {
        const pull=(m.spec.apron?1.73:2.17)*(1-ease(y,2.78,14.62));
        V[i+1]+=pull;
        V[i]-=.17*side*pull;
      }
      g.weights[i-g.from]=ease(V[i+1]-elbow,rolled?-6:-8,rolled?5.6:8);
      // A small trail along the outside of the deltoid, followed by the
      // crease on the inside as the loaded sleeve changes direction.
      const cap=fall((y-22.21)/6.71)*ease(x,-6.12,.8);
      const pleat=fall((y-(rolled?8:0))/6.21)*ease(z,-2.7,4.81);
      if(cap+pleat>.005) fronts.push({i,side,cap,pleat,slope:sin(1.13*y+.46*x)});
    }
  }
  return (phase,weight)=>{
    for(const {i,side,cap,pleat,slope} of fronts){
      const sweep=side*cos(phase-.54);
      rig.positions[i+1]+=.0032*weight*cap*sin(phase-.9)*side;
      rig.positions[i+2]+=weight*(.0057*cap*sweep+.0027*pleat*slope*(1-.58*sweep));
    }
    for(const update of lights)update();
  };
}

// Retain the original leg section, smoothing the angular front ridge on
// denim. The outside seam and its two courses of stitches share the fit.
function trouser(m,rig,g) {
  const {V}=m,{positions:p}=rig;
  const panel=pieces(m,g).find(piece=>piece.width>20&&piece.rows>30);
  const {from,width,rows}=panel;
  const lightingPass=lighting(panel,rig);
  const side=g.side,mainEnd=from+3*width*rows;
  const points=[],weft=[];
  for(let i=g.from;i<g.to;i+=3) {
    const x=V[i],y=V[i+1],z=V[i+2];
    if(y<23||y>84)continue;
    const inner=ease(side*x,.3,7.86);
    const near=i>=from&&i<mainEnd;
    const knee=fall((y-46)/8);
    const radius=x-g.weights[i-g.from+2];
    const depth=z-(m.staff?0:side*5)*min(1,max(0,(84-y)/72));
    const u=radius;
    let v=depth;
    if(near&&knee>.012) {
      // Suppress only the sawtooth in the front of the original knee.
      // The trailing half retains the transverse compression folds.
      const front=ease(depth,-2,6);
      const blend=.83*knee*front;
      v=mix(depth,depth*.31+.345*(V[i-width*3+2]+V[i+width*3+2])- .69*(z-depth),blend);
    }
    if(near&&y>55&&y<84) {
      // Spread diagonal tension into neighbouring courses on the thigh.
      // Preserve the authored spacing of the unequal rows. Keep the
      // inseam, side stitching and the opening of each pocket fixed.
      const weight=ease(y,55,65)*(1-ease(y,81,85))*ease(abs(depth),2.4,7.5)*inner;
      const step=width*3;
      const fraction=(y-V[i+1-step])/(V[i+1+step]-V[i+1-step]);
      if(weight>.001)weft.push({i,step,fraction,weight});
    }
    const support=ease(y,23,33);
    const turn=ease(y,59+4*inner,78.7+4.67*inner);
    const settle=ease(y,81.84,84);
    const pad=fall((y-46.34)/4.85)*fall(radius/5.25)*ease(v,1.54,6);
    const crease=.314*g.weights[i-g.from];
    const medial=ease(-side*radius,2.45,7.08)*ease(y,30,61);
    points.push({i,y,u,v,support,turn,settle,pad,crease,medial});
  }
  // Blend bone directions around the knee with a quadratic arc. Its
  // tangents match shin and thigh, even at the largest toe clearance.
  const shin=vec(),thigh=vec(),up=vec(),out=vec(),forward=vec();
  const axis=vec(),delta=vec();
  // Measure the posed seat plane just below the belt. Blending back
  // into an already bent panel at mid-thigh would bend the cloth twice.
  const pivot=from+3*width*(width===27?33:28);
  const front=vec(),rear=vec(),outer=vec(),vertical=vec().set(0,1,0),seat=vec();
  function frame(matrix,array,scale) {
    front.fromArray(array,pivot).multiplyScalar(scale);
    rear.fromArray(array,pivot+3*(width-1)).multiplyScalar(scale).sub(front);
    outer.fromArray(array,pivot+3*(width-1)/2).multiplyScalar(scale).sub(front);
    return matrix.makeBasis(outer,vertical,rear).setPosition(front);
  }
  const bind=frame(new Matrix4(),V,1).invert(),waist=new Matrix4();
  const buffer=new Float32Array(weft.length*3);
  function fit(feet) {
    frame(waist,p,100).multiply(bind);
    const leg=feet[side],other=feet[-side];
    shin.set(leg.kx-leg.x,leg.ky-leg.ay,leg.kz-leg.az).multiplyScalar(1/38);
    thigh.set(leg.hx-leg.kx,leg.hy-leg.ky,leg.hz-leg.kz).multiplyScalar(1/38);
    const span=10.7;
    const bend=leg.bend;
    for(const {i,y,u,v,support,turn,settle,pad,crease,medial} of points) {
      const d=y-46,t=min(1,max(0,(d+span)/(2*span)));
      const before=d < -span ? d : -span*(1-t)*(1-t);
      const after=d-before;
      axis.set(leg.kx,leg.ky,leg.kz).addScaledVector(shin,before).addScaledVector(thigh,after);
      up.lerpVectors(shin,thigh,t).normalize();
      forward.set(0,-up.z,up.y).normalize();
      out.crossVectors(up,forward);
      axis.z+=.68*bend*fall(d/8.11);
      delta.copy(axis).addScaledVector(out,u)
        .addScaledVector(forward,v+.58*pad+bend*(crease+.087*pad));
      if(turn) {
        seat.fromArray(V,i).applyMatrix4(waist);
        if(settle)seat.lerp(axis.fromArray(p,i).multiplyScalar(100),settle);
        delta.lerp(seat,turn);
      }
      p[i]=mix(p[i],delta.x*.01,support);
      p[i+1]=mix(p[i+1],delta.y*.01,support);
      p[i+2]=mix(p[i+2],delta.z*.01,support);
      if(medial) {
        const center=.005*((leg.kx+other.kx)+(y-46)*(leg.hx+other.hx-leg.kx-other.kx)/38);
        const r=side*(p[i]-center);
        const amount=medial*(1-ease(y,68,78.2));
        if(r<.015)p[i]+=side*amount*(Math.sqrt(r*r+.000004)-r)*.5;
      }
    }
    for(let pass=0;pass<2;pass++) {
      let k=0;
      for(const {i,step,fraction,weight} of weft) {
        for(let j=i;j<i+3;j++) {
          const target=mix(p[j-step],p[j+step],fraction);
          buffer[k++]=mix(p[j],target,.61*weight);
        }
      }
      k=0;
      for(const {i} of weft)for(let j=i;j<i+3;j++)p[j]=buffer[k++];
    }
  }
  return {...panel,fit,lightingPass};
}

export function walkingFit(m,actor) {
  const {rig}=actor,{positions:p,normals:n}=rig;
  const arms=sleeves(m,rig);
  const [a,b]=m.groups.filter(g=>g.trouser).map(g=>trouser(m,rig,g));
  const seam=a.width===27?29:25;
  const n1=vec(),n2=vec(),v=vec();
  function join(i,j) {
    v.fromArray(p,i).lerp(n2.fromArray(p,j),.5);
    v.toArray(p,i);v.toArray(p,j);
  }
  return feet=>{
    if(!feet)return;
    a.fit(feet);b.fit(feet);
    // Below the fork each leg closes around itself. Above it the front
    // and rear seams meet the opposite panel instead. Never join across
    // the two moving thighs or re-pose footwear, hands or held paper.
    const offset=3*(a.width-1),pitch=3*a.width;
    for(let r=0;r<a.rows;r++) {
      const x=a.from+r*pitch,y=b.from+r*pitch;
      if(r<seam) {
        join(x,x+offset);join(y,y+offset);
        if(r===seam-1) {join(x,y);join(x+offset,y+offset);}
      }
      else {join(x,y);join(x+offset,y+offset);}
    }
    a.lightingPass();b.lightingPass();
    for(let r=seam+1;r<a.rows;r++)for(const d of [0,offset]) {
      const x=a.from+r*pitch+d,y=b.from+r*pitch+d;
      n1.fromArray(n,x).add(n2.fromArray(n,y)).normalize();
      n1.toArray(n,x);n1.toArray(n,y);
    }
    arms(2*PI*actor.cycle,actor.walk);
  };
}
