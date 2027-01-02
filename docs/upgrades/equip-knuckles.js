import {setback} from './hand-proportions.js';
import * as T from 'three';

// Carry the actual skin from the palm to the flexing digits. Each pair
// shares three vertices at the web. Keep the original grip and nail rings
// distal to the web, including independently hinged tea-service fingers.
export function knuckleWeb({shell,hand,sign,start,faces,updates,colors,skin,carrying,fitGrip}) {
  const ring=(f,j)=>start+144*f+(12+sign*j)%12;
  const rim=[],web=[],points=[];
  // Millimetres in the wrist frame. Increasing Z points toward the
  // thumb, dorsal X and the sweep direction reverse on the far hand.
  for(let f=0;f<4;f++){
    for(let j=f?-1:-3;j<=(f===3?3:2);j++)rim.push(ring(f,j));
    for(let j=-3;j<9;j++){
      const k=ring(f,j),a=j*Math.PI/6,x=Math.cos(a),z=Math.sin(a);
      const seam=(j>=2 && j<=4 && f<3) || ((j===8 || j<=-2) && f>0);
      const width=seam ? 8.5*Math.sign(z) : 9.6*z;
      const middle=Math.abs(j)===3;
      const lift=seam ? (middle ? 0 : 8.9*Math.sign(x)) : x*(x<0?12.5:13);
      // Carry the arc across both coincident sides of each web.
      const digit=3-f;
      const arc=seam?(setback[digit]+setback[digit-Math.sign(z)])*.5:setback[digit];
      const reach=(carrying?85.5:83)-(fitGrip?158:125)*arc-1.55*x+(carrying?2.1*(1-x):0);
      const p=new T.Vector3((lift+1)*sign,56-reach,17*(f-1.5)+width).multiplyScalar(.001);
      // Round the surface at the root, easing into the moving strip.
      const guide=new T.Vector3(sign*x,-.22,seam?0:.57*z).normalize();
      points.push([3*k,p,guide]);
      const shade=seam ? .92 : 1;
      colors[3*k]=skin.r*shade;colors[3*k+1]=skin.g*shade;colors[3*k+2]=skin.b*shade;
    }
    if(f<3)for(let j=2;j<=4;j++)web.push([3*ring(f,j),3*ring(f+1,-j)]);
  }
  for(let f=3;f>=0;f--)for(let j=f===3?4:5;j<=8;j++)rim.push(ring(f,j));

  // Triangulate 28 wrist samples onto the 36 points round the web.
  const base=shell.end-28;
  const wrist=i=>base+(21+sign*i+28)%28;
  const tri=(a,b,c)=>sign>0?faces.push(a,b,c):faces.push(a,c,b);
  const first=faces.length;
  let m=0,n=0;
  while(m<28||n<36){
    if((m+1)*36<=(n+1)*28){tri(wrist(m),wrist(m+1),rim[n%36]);m++;}
    else {tri(wrist(m),rim[(n+1)%36],rim[n%36]);n++;}
  }
  // Include both sides of the boundary in the normal calculation.
  const fan=faces.slice(first);
  for(let f=0;f<4;f++)for(let j=0;j<12;j++){
    const a=start+144*f+j,b=start+144*f+(j+1)%12;
    fan.push(a,b,b+12,b+12,a+12,a);
  }
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  updates.push((buffer,normals)=>{
    for(const [k,p] of points){
      a.copy(p).multiplyScalar(hand.scale.y).applyQuaternion(hand.quaternion).add(hand.position).toArray(buffer,k);
      normals.fill(0,k,k+3);
    }
    for(let i=0;i<fan.length;i+=3){
      a.fromArray(buffer,3*fan[i]);
      b.fromArray(buffer,3*fan[i+1]).sub(a).cross(c.fromArray(buffer,3*fan[i+2]).sub(a));
      for(let j=i;j<i+3;j++){
        const k=fan[j];
        if(k<start||k>=start+576||(k-start)%144>=12)continue;
        normals[3*k]+=b.x;normals[3*k+1]+=b.y;normals[3*k+2]+=b.z;
      }
    }
    for(const [i,j] of web){
      a.fromArray(normals,i).add(b.fromArray(normals,j));
      a.toArray(normals,i);a.toArray(normals,j);
    }
    for(const [k,,guide] of points){
      b.copy(guide).applyQuaternion(hand.quaternion);
      a.fromArray(normals,k).normalize().lerp(b,.46).normalize().toArray(normals,k);
    }
  });
}
