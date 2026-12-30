// The three riverside roles share the campus rig, but use different grips,
// targets and clocks. Absolute times keep both sides seekable in the studio.
import * as T from 'three';
import {toolPalms} from './campus-tool-palms.js';

const {sin,cos,exp,PI,max,min,hypot} = Math;
const up=new T.Vector3(0,1,0);
const clamp=(v,a,b)=>max(a,min(b,v));
function ease(x) {
  x=clamp(x,0,1);
  return x*x*(3-2*x);
}
function add(parent,name,geometry,color,roughness=.46,metalness=0) {
  const object=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness,metalness}));
  object.name=name;
  parent.add(object);
  return object;
}
function turn(points,n=40) {
  return new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),n);
}
function trim(parent,name,y,r,w,color) {
  const m=add(parent,name,new T.TorusGeometry(r,w,8,42),color,.33,.44);
  m.rotation.x=PI/2;
  m.position.y=y;
  return m;
}
function wood(tool,name,shape) {
  tool.name=name;
  tool.geometry.dispose();
  tool.geometry=shape;
  // Long fibres follow the length of the utensil and turn across its end.
  const p=shape.attributes.position, color=new T.Color(0xd99555), tones=[];
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
    const u=760*x+335*z+2*sin(27*y+91*x);
    const f=(.79+.077*sin(u)+.048*cos(3*u)+.093*sin(224*x+1.6*cos(y*23)))*(.86+.24*ease(7*y));
    tones.push(color.r*f,color.g*f,color.b*f);
  }
  shape.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  tool.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.44});
}

// Work grips in the wardrobe are built on a cylindrical axis through the
// hand centre (bind space cm). Let the pads flatten onto the actual handle,
// with a small pressure change on the loaded side. Keep the wrist fixed.
function pressure(m,radius) {
  const {V}=m, fits=[];
  for(const g of m.groups) {
    if(!g.center || !m.spec.grips[g.side<0?0:1]) continue;
    const [x,y]=g.center, vertices=[];
    for(let i=g.from;i<g.to;i+=3) {
      const a=V[i]-x,b=V[i+1]-y,r=hypot(a,b);
      if(r>radius+1.5 || !r) continue;
      const contact=ease((radius+1.5-r)/1.15);
      const rest=max(radius+.008,r-.082*contact);
      vertices.push([i,a/r,b/r,rest,contact]);
    }
    fits.push(load=>{
      const force=.09*(g.side<0?load:1-load);
      for(const [i,a,b,rest,contact] of vertices) {
        const d=max(radius+.008,rest-force*contact);
        V[i]=x+d*a;
        V[i+1]=y+d*b;
      }
    });
  }
  return load=>{for(const apply of fits) apply(load);};
}

// Move between targets by sight angle. A straight interpolation in world
// space spends most of the time at the far end, then snaps to the tool.
// Delay the head a fraction behind the eyes, keeping both seekable.
function refocus(near,p,height,eyes,head) {
  const visitor=new T.Vector3(0,1.66,1.68);
  const origin=new T.Vector3(p.sway,height-.106*p.bend,.07+.53*p.bend);
  const ratio=origin.distanceTo(near)/origin.distanceTo(visitor);
  const move=t=>near.clone().lerp(visitor,ratio*t/(1-t+ratio*t));
  return {point:move(eyes),heading:move(head)};
}

function greeting({spoon}) {
  wood(spoon,'Beech spoon',turn([[0,-.103],[.012,-.103],[.015,-.099],[.015,.065],
    [.013,.079],[.011,.097],[.012,.111],[0,.112]]));
  // Continuous concave scoop, with a rounded rim and a thicker heel.
  const scoop=turn([[0,-.016],[.36,-.015],[.71,-.011],[.93,-.004],[1,.003],[.99,.005],
    [.93,.006],[.8,.001],[.6,-.005],[.3,-.009],[0,-.010]]);
  scoop.rotateX(PI/2);
  const p=scoop.attributes.position;
  for(let i=0;i<p.count;i++) {
    const v=p.getY(i);
    p.setXYZ(i,p.getX(i)*.034*(1+.19*v),.141+.055*v,p.getZ(i));
  }
  scoop.computeVertexNormals();
  const bowl=add(spoon,'Spoon cup',scoop,0xe2a664);
  bowl.geometry.computeBoundingSphere();
  trim(spoon,'Collar',.068,.014,.0016,0xb47634);
  trim(spoon,'Heel',-.089,.015,.0015,0xc98643);
  return (p,t)=>{
    const phase=t%6.9;
    const beat=(a,b,s)=>ease((phase-a)/s)*ease((b-phase)/s);
    const hello=beat(.38,3.72,.94), show=beat(3.4,6.59,.94);
    const nod=beat(.62,1.46,.37), welcome=beat(.14,3.93,.63);
    const rock=sin(7.76*(phase-1.18))*beat(1,3.16,.56);
    const offered=beat(3.77,6.12,.93);
    p.sway=.024*hello-.018*show+.006*sin(t*1.66);
    p.bend=.034+.044*nod+.091*show+.009*sin(t*1.47);
    p.left={free:true,lift:-.073+.846*hello+.48*offered+.028*sin(2*t),
      spread:.185+.257*hello+.084*offered,bend:.44+1.585*hello+1.08*offered,
      drift:-.037-.233*offered+.117*rock,roll:.27+1.127*hello+.964*offered,
      wave:.029*sin(1.91*t)+.148*rock,open:.12+.83*hello+.522*show};
    p.pole={right:[-1.09-.755*show,-1,-.625]};
    p.right=[-.18+.045*show,1.153+.041*hello+.143*show+.008*sin(t*2),.339+.059*show+.019*hello];
    spoon.position.fromArray(p.right);
    spoon.rotation.set(-.077-.27*show+.048*sin(t*1.31),-.44+.54*show,.087-.27*show);
    p.grip.right.axis=up.clone().applyQuaternion(spoon.quaternion).toArray();
    const check=beat(3.38,5.53,.78);
    const scoop=new T.Vector3(0,.141,-.01).applyQuaternion(spoon.quaternion).add(spoon.position);
    const gaze=refocus(scoop,p,1.65,1-check,1-beat(3.46,5.61,.78));
    return {...gaze,load:.42+.49*show,voice:.9*beat(.72,2.9,.37)+.62*beat(5.22,6.54,.4),
      shoulder:.126*show-.139*hello+.035*sin(1.24*t),bank:.02*sin(1.41*t)-.026*hello,
      tilt:-.043*hello+.061*show,nod:.113*nod,grin:.27+.46*welcome+.23*offered,
      focus:.056*check,accent:.24*welcome+.096*show};
  };
}

function sample(glass,i) {
  const liquid=i?0xbf651a:0x339bc4;
  glass.name=i?'Amber sample':'Blue sample';
  glass.geometry.dispose();
  glass.geometry=turn([[0,-.08],[.014,-.08],[.018,-.076],[.018,.085],[.013,.094],[.013,.102],[0,.102]]);
  glass.material=new T.MeshStandardMaterial({color:0xd2fffa,transparent:true,opacity:.32,
    roughness:.118,depthWrite:false});
  const color=turn([[0,-.077],[.012,-.077],[.0166,-.073],[.0166,.062],[.0163,.064],[.014,.063],[0,.063]]);
  add(glass,'Sample liquid',color,liquid,.22);
  const cap=add(glass,'Screw top',new T.CylinderGeometry(.015,.015,.019,56),0x333732,.6);
  cap.position.y=.107;
  add(glass,'Shoulder',turn([[.0181,.084],[.0178,.087],[.013,.094],[.013,.098]]),0xb6d5ce,.19);
  trim(glass,'Seal',.098,.014,.0009,0xc3ba9e);
  trim(glass,'Scale rim',.079,.018,.00056,0xe3fffd);
  trim(glass,'Foot',-.077,.0154,.0016,0xc3ebe6);
  const tag=add(glass,'Sample band',new T.CylinderGeometry(.0182,.0182,.008,32,1,true),0xffefca);
  tag.position.y=.049;
  const ticks=new T.InstancedMesh(new T.BoxGeometry(.003,.001,.00065),
    new T.MeshStandardMaterial({color:0x493c28}),8);
  glass.add(ticks);
  for(let j=0;j<8;j++) ticks.setMatrixAt(j,new T.Matrix4().makeScale(j%3?1:2,1,1).setPosition(0,.045+.005*j,.0182));
  // Keep the free surface level in the sealed tube when the wrist tilts.
  const pos=color.attributes.position,rest=pos.array.slice(),normal=new T.Vector3();
  return ()=>{
    normal.copy(up).applyQuaternion(glass.quaternion.clone().invert());
    for(let j=0;j<pos.count;j++) if(rest[3*j+1]>.05) {
      pos.setY(j,rest[3*j+1]-(pos.getX(j)*normal.x+pos.getZ(j)*normal.z)/normal.y);
    }
    pos.needsUpdate=true;
    color.computeVertexNormals();
  };
}
function compare({samples}) {
  const fill=samples.map(sample);
  return (p,t)=>{
    const phase=t*.946+.24*sin(.946*t);
    const side=cos(phase);
    // Look to the next vial while the raised sample is being lowered.
    const read=ease((cos(phase+.097)+.436)/.872);
    const follow=ease((cos(phase)+.503)/1.006);
    const both=1-side*side;
    p.sway=-.023*side;
    p.bend=.058+.043*both+.012*sin(1.65*t);
    p.pole={};
    const points=samples.map((glass,i)=>{
      const dir=i?1:-1;
      const rise=ease((.72-dir*side)/1.58);
      const key=i?'left':'right';
      p.pole[key]=[dir*(1.21+1.16*rise),-1,-1.02];
      p[key]=[dir*(.183-.072*rise-.043*both),1.144+.234*rise+.092*both,.353+.073*rise+.038*both];
      glass.position.fromArray(p[key]);
      glass.rotation.set(.018-.327*rise,.14*dir+.48*sin(phase+.32),-dir*(.038+.077*rise),'ZXY');
      p.grip[key].axis=up.clone().applyQuaternion(glass.quaternion).toArray();
      fill[i]();
      return new T.Vector3(0,.063,0).applyQuaternion(glass.quaternion).add(glass.position);
    });
    const heading=points[1].clone().lerp(points[0],follow);
    return {heading,point:points[1].lerp(points[0],read),shoulder:.132*side,bank:-.031*side,
      tilt:.091*sin(phase-.33),load:.5+.4*side,grin:.103+.239*both,
      focus:.113-.04*both,accent:.17*both,breath:.045+.043*sin(t*1.8)};
  };
}

const bowlZ=.58, fillY=1.082;
function crock(parent) {
  const pot=add(parent,'Copper pot',turn([[0,.842],[.154,.842],[.166,.85],[.18,.91],[.212,1.05],
    [.222,1.105],[.223,1.12],[.221,1.123],[.216,1.121],[.214,1.105],[.204,1.05],[.17,.91],
    [.154,.858],[0,.858]],72),0xaf6037,.34,.43);
  pot.position.z=bowlZ;
  trim(pot,'Rolled lip',1.12,.219,.006,0xe3b16e);
  trim(pot,'Foot',.88,.173,.004,0x7b4628);
  trim(pot,'Binding',1.099,.222,.0027,0xb88253);
  // Interior rings let the liquid meet the moving blade, climb the working
  // face and leave a smooth depression behind it without lifting the rim.
  const pool=new T.RingGeometry(0,.212,84,26);
  pool.rotateX(-PI/2);
  const soup=add(pot,'Stirred surface',pool,0xb76323,.22);
  soup.position.y=fillY;
  const flecks=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({roughness:.34}),63);
  pot.add(flecks);
  const seed=new T.Object3D();
  const fleckColor=new T.Color();
  for(let i=0;i<flecks.count;i++) flecks.setColorAt(i,fleckColor.setHex([0xe89038,0xe2b851,0xa24517,0xf8c686][i%4]));
  const v=pool.attributes.position;
  return (x,z,angle)=>{
    const dx=-sin(angle),dz=cos(angle);
    function height(a,b) {
      const r=hypot(a,b), forward=(a-x)*dx+(b-z)*dz;
      const across=(a-x)*dz-(b-z)*dx;
      const wake=forward*.39*exp(-((forward/.056)**2+(across/.067)**2));
      const swirl=.0033*sin(48*r-2.2*angle)*cos(23*a-17*b-angle);
      return (wake+swirl-.0031)*(1-(r/.212)**4)+.0028*ease((r-.194)/.018);
    }
    for(let i=0;i<v.count;i++) v.setY(i,height(v.getX(i),v.getZ(i)));
    v.needsUpdate=true;
    pool.computeVertexNormals();
    for(let i=0;i<flecks.count;i++) {
      const r=.041+.153*((i*37)%63)/63;
      const a=i*2.39996+angle*(.516-r);
      const u=r*cos(a), w=r*sin(a);
      seed.position.set(u,fillY+height(u,w),w);
      seed.rotation.set(0,-a,0);
      seed.scale.set(.0014+.00075*(i%3),.00132,.002+.0009*(i%5));
      seed.updateMatrix();
      flecks.setMatrixAt(i,seed.matrix);
    }
    flecks.instanceMatrix.needsUpdate=true;
    return height(x,z);
  };
}

function stir({tool,obj}) {
  const surface=crock(obj);
  const blade=turn([[0,0],[.036,0],[.062,.004],[.07,.018],[.07,.092],[.063,.131],
    [.046,.159],[.026,.183],[.018,.213],[.018,.699],[.022,.707],[.022,.728],[.017,.736],[0,.736]]);
  const pos=blade.attributes.position;
  for(let i=0;i<pos.count;i++) pos.setZ(i,pos.getZ(i)*(.21+.79*ease((pos.getY(i)-.128)/.086)));
  blade.computeVertexNormals();
  wood(tool,'Paddle',blade);
  trim(tool,'Paddle collar',.697,.018,.0017,0xb97739);
  const axis=new T.Vector3(),tip=tool.position, point=new T.Vector3();
  return (p,t)=>{
    const a=1.74*t+.176*sin(1.74*t-.76)+.11*sin(.92*t),reach=sin(a);
    tip.set(.068*cos(a),.946+.017*sin(2*a+.58),bowlZ+.07*reach);
    axis.set(-.186+.061*cos(a-.26),1.441+.02*sin(a-.2),.296+.045*reach).sub(tip).normalize();
    tool.quaternion.setFromUnitVectors(up,axis);
    point.copy(tip).addScaledVector(axis,(fillY-tip.y)/axis.y);
    const rise=surface(point.x,point.z-bowlZ,a);
    point.addScaledVector(axis,rise/axis.y);
    p.pole={left:[4,-1,.92]};
    p.right=tip.clone().addScaledVector(axis,.623).toArray();
    p.left=tip.clone().addScaledVector(axis,.37).toArray();
    p.grip.left.axis=p.grip.right.axis=axis.toArray();
    p.sway=.036*cos(a+.33);
    const pause=t%10.77;
    const guest=u=>ease((u-3.29)/1.036)*ease((6.36-u)/1.036);
    const glance=guest(pause),lift=guest(pause-.075);
    p.bend=.154+.055*sin(a+.32)-.025*lift;
    const gaze=refocus(point,p,1.58,glance,lift);
    return {...gaze,shoulder:.075+.144*cos(a+.31),bank:-.043*cos(a+.76),tilt:.027*sin(a-.88),
      load:.5+.45*cos(a+.25),focus:.132-.092*glance,accent:.097*sin(a+.46)+.128*lift,
      grin:.154+.088*sin(.88*t)+.31*lift,
      breath:.049+.039*sin(a-.44)};
  };
}

export function kitchen(actor,id) {
  return kitchenStudy([greeting,compare,stir][id](actor),id?1.8:1.5,id===1?null:actor);
}

// Batch stations use the same two-hand pressure and binocular gaze fit.
export {add,turn,trim,ease,wood,refocus};
export function kitchenStudy(move,radius,wrapped) {
  let cue,squeeze;
  const attention={ray:new T.Vector3(),printedPoint:()=>cue.point,studyArt:1};
  return {
    move(p,t) {
      cue=move(p,t);
      p.look=cue.point.toArray();
    },
    perform(mesh,p,face,t) {
      squeeze??=wrapped?toolPalms(mesh,wrapped,radius):pressure(mesh,radius);
      squeeze(cue.load);
      const {heading:point,shoulder,bank,grin,accent,focus,breath,tilt,voice=0,nod=0}=cue;
      const x=point.x-p.sway, y=(mesh.man?1.65:1.58)-.1*p.bend-point.y;
      const z=point.z-.53*p.bend;
      const turn=.78*Math.atan2(x,z)-shoulder+(mesh.man?.016:.087);
      const pitch=.75*Math.atan2(y,hypot(x,z))-.86*p.bend;
      Object.assign(attention,{grin,accent,focus,breath});
      face(t,{voice,listen:0,emphasis:accent},p.look,0,attention);
      return {shoulder,bank,tilt,localTurn:turn,localNod:nod+pitch};
    }
  };
}
