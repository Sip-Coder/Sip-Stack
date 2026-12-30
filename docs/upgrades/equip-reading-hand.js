// Readers slide over a flat sheet. Build the open hand in millimetres,
// with +X towards the thumb, +Y from wrist to fingertips, +Z on the back.
// These stations follow the knuckle arc, independent of the curled tool
// grips, whose encoded roots lie in a different joint frame.
import * as T from 'three';

const {sin,cos,PI,max,min}=Math;
const {lerp,smoothstep}=T.MathUtils;
const fingers=[
  // centre, base web, PIP, DIP, tip, half breadth, relaxed spread
  [-27,86,102,119,137,7.55,-5.2],
  [ -9,94,116,140,161,8.55,-2.5],
  [  9,97,121,148,169,8.85, 1.6],
  [ 27,94,116,139,160,8.56, 5.4]
];
const radii=[1.15,1.00,.99,1.025,.97,.902,.92,.843,.834,.747,.482,0];
const thumb=[
  // centre across, reach, height, width, thickness, angle towards index
  [40,52,-2,14,11.5,.14], [44,60,-4,14,11.5,.45],
  [49,67,-5,12.5,10.7,.74], [51.8,74,-5.5,11.3,10.1,1.02],
  [54.8,81,-6,10.55,9.7,1.24], [56.4,88,-7,10.35,9.4,1.38],
  [57.3,92,-7.3,9.65,8.94,1.46], [57.7,99,-7.6,9.41,8.55,1.53],
  [57.8,104,-7.7,8.64,7.8,1.58], [57.5,109.2,-7.7,4.8,5.0,1.67],
  [57.2,110.2,-7.7,0,0,1.67]
];
const sections=12;
const ring=(f,i,j)=>144*f+sections*i+(j+sections)%sections;
const periphery=[];
for(let f=0;f<4;f++)for(let j=f? -1:-3;j<=(f===3?3:2);j++)periphery.push(ring(f,0,j));
for(let f=3;f>=0;f--)for(let j=f===3?4:5;j<=8;j++)periphery.push(ring(f,0,j));

// Reserve the same digit bands used by nailStudy, the finish and contact
// probes. A shared web joins adjacent digits and one thumb rim opens in
// the side of the palm. There are no buried or separately capped fingers.
export function readingHand({hand,sign,skin,colors,faces,updates,start}) {
  const points=[],weld=[],mapping=[];
  let palm;
  const at=i=>i<720?start+i:palm+i-720;
  function vertex(i,x,y,z,tone=1) {
    points[i]=new T.Vector3(x,y,z);
    colors[3*at(i)]=skin.r*tone;
    colors[3*at(i)+1]=skin.g*tone;
    colors[3*at(i)+2]=skin.b*tone;
  }
  for(const [f,[x,web,pip,dip,tip,r,spread]] of fingers.entries()){
    const stops=[web,lerp(web,pip,.35),pip-4,pip,pip+5,lerp(pip,dip,.67),
      dip,dip+4,tip-10,tip-6,tip-.68,tip];
    for(let i=0;i<12;i++){
      const y=stops[i], u=(y-web)/(tip-web);
      const radius=r*radii[i];
      const height=[.12,.076,.081,.115,.118,.056,0,-.022,-.042,-.079,-.13,-.12][i]*r;
      const rise=(f===0?-1:0)+[2,2.4,2.8,2.6,2.1,1.23,.65,.18,-.33,-.63,-.72,-.48][i];
      for(let j=0;j<sections;j++){
        const a=j*PI/6, top=cos(a), side=sin(a);
        const width=i===0?min(9/Math.sqrt(.75),radius+1.3):radius;
        const bend=sin(PI*u)*[-.32,.12,-.13,.86][f];
        const lateral=x+u*spread+bend+width*side;
        const settle=[5.45,2,1.05,2.1][f]*smoothstep(i,2,8);
        const depth=rise+height-settle+top*radius*(top>0?.92:.97);
        vertex(ring(f,i,j),lateral,y-(i===10?.62*side*side:0),depth,1-.065*(1-u)*side**2);
      }
    }
  }
  for(let f=0;f<3;f++)for(let j=2;j<=4;j++){
    const a=ring(f,0,j), b=ring(f+1,0,12-j);
    points[a].set(18*(f-1),[89,95,95][f]+(j===3?2:0),[10,2,-7][j-2]);
    points[b].copy(points[a]);
    weld.push([a,b]);
  }
  for(const [i,[x,y,z,w,h,theta]] of thumb.entries())for(let j=0;j<sections;j++){
    const angle=j*PI/6+.76*smoothstep(i,1,6);
    vertex(ring(4,i+1,j),x+w*sin(angle)*sin(theta),y-w*sin(angle)*cos(theta),
      z+h*cos(angle)-smoothstep(i,3,7)*1.35);
  }
  // The thumb root is filled from the palm at assembly time.
  return shell=>{
    palm=colors.length/3;
    const first=faces.length;
    const tri=(a,b,c)=>sign>0?faces.push(a,b,c):faces.push(a,c,b);
    const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d);};
    for(let f=0;f<5;f++)for(let i=0;i<11;i++)for(let j=0;j<sections;j++){
      const a=at(ring(f,i,j)),b=at(ring(f,i,j+1));
      tri(a,b,b+12);
      if(i<10)tri(b+12,a+12,a);
    }
    // Blend the elliptical wrist into a flatter back. At the knuckles,
    // follow the finger fan and let the web dip between adjacent joints.
    // A 4 by 2 opening in the thumb mound leaves three unused internal
    // grid points. Omit them from the animated geometry.
    const loop=(i,j)=>{
      const col=j%36,k=36*i+col;
      if(i===5)return periphery[col];
      return 720+k-(k>=56?3:0);
    };
    for(let i=0;i<5;i++)for(let j=0;j<36;j++) {
      if(i===1 && j>16 && j<20)continue;
      const a=PI*(j/18-.5),top=cos(a),side=sin(a);
      const edge=points[periphery[j]],blend=[.04,.25,.6,.9,1][i];
      const x=lerp(34*side,edge.x,blend)+[2,3,1,.6,.1][i]*max(0,side)**4;
      const y=lerp([33,48,64,68,70][i],edge.y,[0,0,.19,.51,.76][i]);
      const ridge=(1-cos(PI*x/9))*.5;
      const pad=max(0,-top)*max(0,side);
      const depth=top*(19.3+3.7*side**2)+max(0,top)*ridge*1.25-pad*6;
      const knuckle=Math.exp(-(((y-81-.18*x+.01*x*x)/10)**2));
      const z=lerp(depth,edge.z,[0,.03,.23,.55,.80][i])+max(0,top)*ridge*(blend+2.45*knuckle);
      const k=loop(i,j);
      vertex(k,x,y,z,1+.027*ridge);
      mapping.push([at(k),x*.001,y*.001,-2,top]);
      if(i<2 && j>=16 && j<20)continue;
      quad(at(k),at(loop(i,j+1)),at(loop(i+1,j+1)),at(loop(i+1,j)));
    }
    const rim=[loop(1,16)];
    for(let j=16;j<=20;j++)rim.push(loop(0,j));
    rim.push(loop(1,20));
    for(let j=20;j>=16;j--)rim.push(loop(2,j));
    for(const [j,which] of rim.entries()){
      const k=ring(4,0,j),v=points[which];
      vertex(k,v.x,v.y,v.z);
      weld.push([k,which]);
    }
    // Connect 28 wrist samples to 36 samples round the palm.
    const wrist=i=>shell.end-28+((21+sign*i)%28+28)%28;
    let m=0,n=0;
    while(m<28||n<36){
      if((m+1)*36<=(n+1)*28){tri(wrist(m),wrist(m+1),palm+n%36);m++;}
      else {tri(wrist(m),palm+(n+1)%36,palm+n%36);n++;}
    }
    const last=faces.length;
    const v=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3();
    const map=shell.mapPalm;
    shell.end=colors.length/3;
    shell.mapPalm=attr=>{map(attr);for(const row of mapping)attr.setXYZW(...row);};
    const vertices=points.map((_,i)=>3*at(i));
    // As the tracking hand draws in, the two outside fingers arch
    // first. Shorten their projected reach as the joints rise, keeping
    // the segment lengths and the supporting pads on the page.
    const flex=points.map(()=>new T.Vector3());
    for(let f=0;f<4;f++){
      const high=[4.2,3.6,2.5,1.1][f];
      const center=i=>points[ring(f,i,0)].clone().lerp(points[ring(f,i,6)],.5);
      let retreat=0;
      for(const [lo,hi,z0,z1] of [[0,3,0,high],[3,6,high,.36*high],[6,8,.36*high,0],[8,11,0,0]]){
        const from=center(lo),span=center(hi).sub(from);
        const dz=z1-z0;
        const loss=span.y-Math.sqrt(span.y**2+span.z**2-(span.z+dz)**2);
        for(let i=lo+1;i<=hi;i++){
          const t=(center(i).y-from.y)/span.y;
          const tuck=smoothstep(i,0,10)*[4.35,1.8,-.72,-2.62][f];
          for(let j=0;j<sections;j++)flex[ring(f,i,j)].set(tuck,-retreat-loss*t,lerp(z0,z1,t));
        }
        retreat+=loss;
      }
    }
    updates.push((buffer,normals)=>{
      const curl=1-smoothstep(Math.abs(hand.position.x)/hand.scale.y,.099,.148);
      const scale=.001*hand.scale.y;
      for(let i=0;i<points.length;i++){
        const {x,y,z}=u.copy(points[i]).addScaledVector(flex[i],curl),offset=vertices[i];
        v.set(sign*z,56-y,x).multiplyScalar(scale)
          .applyQuaternion(hand.quaternion).add(hand.position);
        v.y=max(.80578,v.y);
        v.toArray(buffer,offset);
        normals.fill(0,offset,offset+3);
      }
      for(let k=first;k<last;k+=3){
        const a=3*faces[k],b=3*faces[k+1],c=3*faces[k+2];
        u.fromArray(buffer,a);
        v.fromArray(buffer,b).sub(u).cross(w.fromArray(buffer,c).sub(u));
        for(let j=k;j<k+3;j++){
          const h=3*faces[j];
          if(h<3*start||h>=3*(start+720)&&h<3*palm)continue;
          normals[h]+=v.x;normals[h+1]+=v.y;normals[h+2]+=v.z;
        }
      }
      for(const [a,b] of weld) {
        v.fromArray(normals,vertices[a]).add(w.fromArray(normals,vertices[b]));
        v.toArray(normals,vertices[a]);v.toArray(normals,vertices[b]);
      }
      // All twelve sectors meet at a single rounded tip.
      for(let f=0;f<5;f++){
        const tip=vertices[ring(f,11,0)];
        v.setScalar(0);
        for(let j=0;j<36;j+=3)v.add(w.fromArray(normals,tip+j));
        for(let j=0;j<36;j+=3)v.toArray(normals,tip+j);
      }
      for(const k of vertices)v.fromArray(normals,k).normalize().toArray(normals,k);
    });
  };
}
