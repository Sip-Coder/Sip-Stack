// Form a continuous hand around the printed part of the bottle. In
// this local frame Y is the bottle axis and Z points past the knuckles.
import {Vector3,MathUtils} from 'three';
import {workHand,workPhase} from './campus-work-hand.js';
import {cuticles} from './campus-hands.js';
const {sin,cos,PI,hypot,max}=Math;
const {smoothstep:ease,lerp}=MathUtils;

export function shelfGrip(mesh,actor,item) {
  cuticles(actor);
  const hand=mesh.groups.find(g=>g.name==='Hand R');
  const fore=mesh.groups.find(g=>g.name==='Forearm R');
  const {at,ring,web,height,paint,rows,rim,edge,fitReach}=workHand(actor,hand,fore,9);
  const width=mesh.man?1.1:1;
  const r=item.getObjectByName('Bottle label').geometry.parameters.radiusTop*1000;
  const drop=14*width;
  const root=.126;
  // Spread the fingers around the label. The thumb crosses the heel
  // of the hand and opposes them from the other side of the bottle.
  const ray=(i,distance,h,angle)=>at[i].set(distance*cos(angle),h,distance*sin(angle));
  for(let f=0;f<5;f++){
    const thumb=f===4,y=26.4-17.6*f,breadth=[8.43,8.55,8.1,7.3,10.65][f]*width;
    const sweep=[71.8,76.7,70.4,53.7,-58.5][f]*width/(r+breadth);
    for(let k=thumb?1:0;k<16;k++){
      const t=workPhase(f,k,(height[k]-86)/74);
      const theta=(thumb?-.91:root)+sweep*t;
      const mound=thumb?lerp(1.6,1,ease(k,2,8)):1;
      const size=breadth*mound*[1.07,1.02,.994,.975,.99,1.035,.975,.94,.91,.965,.92,.89,.876,.817,.63,.32][k];
      const h=thumb?width*(35.5+14*(1-ease(t,.37,.91))-4.5*ease(t,.42,1)):
        width*(y+[1.6,.57,-.9,-2][f]*sin(PI*t)-2.7*t);
      const rad=r+breadth*(1.09-.34*t+.075*ease(t,.9,1));
      for(const [j,i] of ring(f,k).entries()){
        const a=2*PI*j/9,d=cos(a),u=sin(a);
        ray(i,rad+size*d,h-drop+u*size*(thumb?-1:1),theta);
        paint(i,(thumb?53:y)+u*8.4*size/breadth,height[k],d,k===5||k===9?1:0);
      }
    }
  }
  for(const {i,f,j} of web) {
    ray(i,r+(17-7*(j-1))*width,17.6*(1-f)*width-drop,root+(j===2?.033:0));
    paint(i,(at[i].y+drop)/width,86,2-j);
  }

  // The larger bottle requires a tangential approach from the wrist.
  for(let k=0;k<17;k++)for(const [j,i] of rows[k].entries()){
    const t=(k-2)/15,a=2*PI*(j/rows[k].length-.25),u=sin(a),d=cos(a);
    const blend=ease(t,.53,1),spread=ease(t,0,.69);
    const x=(22+16*spread)*u;
    const webBack=.16*ease(k,3,9)*(1-ease(k,9,13))*max(u,0);
    const angle=lerp(-PI/2,root,t+.28*t*(1-t))-webBack;
    const w=ease(t,.0,.4);
    const centre=r+14*width+(75*width-r-14*width)*(1-w);
    const broad=(21-7*spread)*width*d;
    const height=width*x-drop*spread;
    const tip=at[edge[Math.round(j*24/rows[k].length)]];
    const endAngle=Math.atan2(tip.z,tip.x);
    const h=lerp(height,tip.y,blend);
    const theta=angle+(endAngle-root)*blend;
    const radial=lerp(centre+broad,hypot(tip.x,tip.z),blend);
    ray(i,radial,h,theta);
    const wrist=ease(k,0,2);
    const tangent=ease(k,2,8);
    const z=(-75+6.3*(k-2))*width;
    at[i].x=lerp(17.3*d*(.6+.4*wrist)+max(k-2,0)*5.8,at[i].x,tangent);
    at[i].z=lerp(z,at[i].z,tangent);
    at[i].y*=.59+.41*wrist;
    paint(i,x,86*t,d);
  }

  fitReach();
  // Blend the wider thumb mound into the web once in the bind pose.
  // Leave the distal pad and its opposing fingers on their fitted arc.
  const {indices}=actor.rig;
  const webbing=rim.slice();
  for(let k=1;k<=7;k++)webbing.push(...ring(4,k));
  const nodes=new Map(webbing.map(i=>[i,[]]));
  for(let j=hand.start;j<hand.end;j+=3)for(let k=0;k<3;k++)
    nodes.get(indices[j+k]-hand.vert)?.push(at[indices[j+(k+1)%3]-hand.vert]);
  for(let pass=0;pass<6;pass++){
    const next=[];
    for(const [i,adj] of nodes){
      const v=new Vector3();
      for(const other of adj)v.add(other);
      next.push(v.divideScalar(adj.length).lerp(at[i],.43));
    }
    let n=0;
    for(const i of nodes.keys())at[i].copy(next[n++]);
  }

  // Compress pads against the glass. Leave enough space for the
  // straight edges between vertices on the convex parts of the label.
  // The campus rig uses cm with the bottle axis along local Z.
  const [cx,cy,cz]=hand.center,{V}=mesh;
  for(const [i,p] of at.entries()){
    const j=hand.from+3*i;
    const rho=hypot(p.x,p.z);
    const x=-p.x/rho,y=-p.z/rho;
    const finger=i<437?-1:Math.floor((i-437)/144);
    const k=Math.floor((i-437)%144/9);
    const pad=finger<0?.31:k>=11?.151:.204;
    const dist=max(r+pad,rho-.84*(1-ease(rho,r+1,r+6)));
    V[j]=cx+.1*x*dist;
    V[j+1]=cy+.1*y*dist;
    V[j+2]=cz+.1*p.y;
    p.x*=dist/rho;p.z*=dist/rho;
  }
  // Open from the middle and end joints only once the bottle is
  // supported. Move the last joint with the middle one so the skin
  // follows both hinges without changing the lengths of the fingers.
  const hinges=[];
  for(let f=0;f<5;f++){
    const mid=f===4?8:5,tip=f===4?11:9;
    const centre=k=>ring(f,k).reduce((p,i)=>p.add(at[i]),new Vector3()).divideScalar(9);
    const a=centre(mid),b=centre(tip),segments=[];
    for(let k=mid;k<16;k++)for(const i of ring(f,k)){
      const pivot=k<tip?a:b;
      segments.push({j:hand.from+3*i,x:at[i].x-pivot.x,z:at[i].z-pivot.z,tip:k>=tip});
    }
    const bend=f===4?.094:-.079-.006*f;
    hinges.push({a,b,segments,bend,lag:[.03,0,.055,.11,.074][f]});
  }
  return hold=>{
    for(const {a,b,segments,bend,lag} of hinges){
      const angle=bend*ease(1-hold,lag,1);
      const c=cos(angle),s=sin(angle),cs=cos(2*angle),sn=sin(2*angle);
      const x0=a.x+c*(b.x-a.x)-s*(b.z-a.z);
      const z0=a.z+s*(b.x-a.x)+c*(b.z-a.z);
      for(const {j,x,z,tip} of segments){
        const dx=tip?x0+x*cs-z*sn:a.x+x*c-z*s;
        const dz=tip?z0+x*sn+z*cs:a.z+x*s+z*c;
        V[j]=cx-.1*dx;
        V[j+1]=cy-.1*dz;
      }
    }
  };
}
