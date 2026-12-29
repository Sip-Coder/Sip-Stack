import * as T from 'three';
import {portraitSkin} from './equip-portrait.js';
import {groomJaw} from './equip-beard.js';

const {sin,cos,PI,abs,exp} = Math;
const {smoothstep,clamp} = T.MathUtils;
const wave = (x,a,b,c,d) => smoothstep(x,a,b)*(1-smoothstep(x,c,d));
const bell = x => exp(-x*x);

// The desktop export has one moving bone for both eyes, including the whites,
// eyelashes and irises. Separate the optical surface from the surrounding skin.
// Keep the source vertex order so the garment and skin masks still line up.
function eyesOf(root, head, eye, eyeBone) {
  const {index,attributes:{position:p, color, skinIndex}} = root.geometry;
  const points=[], oldLens=new Set(), uv=[], triangles=[], lids=[];
  let iris;
  for (let i=0;i<p.count;i++) if (skinIndex.getX(i)===eyeBone) points.push(i);
  if (points.length!==214) throw Error('Unknown Equip eye topology');
  for (let side=0;side<2;side++) {
    const first=side*107;
    // Each eye has eleven cross sections and a separate 41-vertex iris.
    // Within one cross section the rows run from lower lid to upper crease.
    const groups=new Map();
    for (const i of points.slice(first,first+66)) {
      const x=p.getX(i);
      if (!groups.has(x)) groups.set(x,[]);
      groups.get(x).push(i);
    }
    const lens=points.slice(first+66,first+107);
    for (const i of lens) oldLens.add(i);
    iris=new T.Color().fromBufferAttribute(color,lens[3]);
    const center=p.getX(lens[0]);
    const columns=[...groups.keys()].sort((a,b)=>a-b);
    if (columns.length!==11) throw Error('Missing lid sections');
    for (const [col,x] of columns.entries()) {
      const row=groups.get(x);
      if (row.length!==6) throw Error('Incomplete eyelid');
      const [,low,high]=row;
      const start=uv.length/2;
      lids.push({x,start,row,low:p.getY(low),high:p.getY(high),z:p.getZ(high),rest:row.map(i=>p.getY(i))});
      for (let k=0;k<=4;k++) {
        uv.push((x-center)*1000,k/4);
        if (col && k) {
          const v=start+k;
          triangles.push(v-6,v-1,v,v-6,v,v-5);
        }
      }
    }
  }
  for (let j=0;j<index.count;j+=3) {
    const i=index.getX(j);
    if (oldLens.has(i)) {
      index.setX(j+1,i);
      index.setX(j+2,i);
    }
  }

  const surface=new T.BufferGeometry();
  const lens=new T.BufferAttribute(new Float32Array(uv.length*1.5),3);
  lens.setUsage(T.DynamicDrawUsage);
  surface.setAttribute('position',lens);
  surface.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  surface.setIndex(triangles);
  const aim=new T.Vector3();
  const material=new T.MeshStandardMaterial({roughness:.42,side:T.DoubleSide});
  material.customProgramCacheKey=()=> 'equip-cornea-v1';
  material.onBeforeCompile=shader=>{
    shader.uniforms.focus={value:aim};
    shader.uniforms.iris={value:iris};
    shader.vertexShader='varying vec4 optical;\n'+shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      optical=vec4(uv.x,(position.y-.13)*1000.,uv.y,sign(position.x));
    `);
    // Iris coordinates are millimetres in the socket. Moving the iris under
    // the upper lid leaves a stable wet edge and naturally occludes the pupil.
    shader.fragmentShader='varying vec4 optical; uniform vec3 focus,iris;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 look=optical.xy-focus.xy+vec2(optical.w*focus.z,0.);
        float radius=length(look);
        float aa=clamp(fwidth(radius)*.55,.07,1.75);
        float angle=atan(look.y,look.x+.0001);
        float ring=1.-smoothstep(5.50-aa,5.50+aa,radius);
        float stroma=sin(29.*angle+1.2*sin(13.*angle)+.85*radius);
        float fibre=.16*stroma*(1.-smoothstep(.15,.74,aa));
        vec3 tissue=iris*(.85+fibre-.40*smoothstep(3.75,5.3,radius)-.073*look.y);
        tissue=mix(vec3(.008,.006,.005),tissue,smoothstep(2.12-aa,2.12+aa,radius));
        vec3 white=mix(vec3(.70,.65,.58),vec3(.43,.245,.208),smoothstep(7.,15.,abs(optical.x)));
        float lidShadow=1.-.39*smoothstep(.28,1.,optical.z);
        diffuseColor.rgb=mix(white,tissue,ring)*lidShadow;
        float glint=length(look-vec2(-1.81,1.29));
        float shine=1.-smoothstep(.62-aa,.62+aa,glint);
        shine+=.43*(1.-smoothstep(.29-aa,.29+aa,length(look-vec2(1.93,-1.66))));
      `).replace('#include <opaque_fragment>',`
        outgoingLight+=vec3(.83,.91,1.)*shine*min(1.,.63/aa);
        #include <opaque_fragment>
      `);
  };
  const mesh=new T.Mesh(surface,material);
  mesh.name='Tracking irises';
  mesh.userData.focus=aim;
  mesh.frustumCulled=false;
  head.add(mesh);
  // Follow a fixed socket point. Iris travel and blinks should never tug
  // the portrait camera. Update the ancestors too when the stage has moved.
  root.userData.eyeLine=out=>{
    head.updateWorldMatrix(true,false);
    return out.set(0,.13,.078).applyMatrix4(head.matrixWorld);
  };
  return (blink,smile,focus)=>{
    // Hold the eye sockets fixed. The upper lid travels farther and faster
    // than the lower lid, leaving a curved lash line at full closure.
    eye.position.set(0,.13*head.scale.y,0).applyQuaternion(head.quaternion).add(head.position);
    eye.quaternion.copy(head.quaternion);
    eye.scale.copy(head.scale);
    aim.copy(focus);
    for (const {x,start,row,low,high,z,rest} of lids) {
      const height=high-low;
      const outlet=height*(.06*smile+.14*blink);
      const cover=height*(.055*smile+.033*Math.max(0,-focus.y));
      const slit=low+outlet;
      const top=slit+(height-outlet-cover)*(1-blink);
      const drop=top-high;
      for (let j=0;j<6;j++) {
        const dy=j<2 ? outlet : j===5 ? drop*.49 : drop;
        p.setY(row[j],rest[j]+dy);
      }
      for (let k=0;k<=4;k++) {
        const t=k/4;
        lens.setXYZ(start+k,x,.13+slit+(top-slit)*t,z+.00028+.0012*t*(1-t));
      }
    }
    lens.needsUpdate=true;
    surface.computeVertexNormals();
    mesh.visible=blink<.99;
  };
}

// The jaw, lip contour and brows share the skin's bind coordinates. Move
// adjacent flesh along with each feature to keep expression changes subtle.
function expressions(root,headIndex,head,cheeks,speaking) {
  const {position:p,skinIndex:j,skinWeight:w}=root.geometry.attributes;
  let first=0;
  while(first<p.count && j.getX(first)!==headIndex) first++;
  // In the assembled head a 456 point facial shell precedes 13 lip sections,
  // then the two ears, nostrils and brows. Joint IDs vary with the tools.
  const fitBeard=groomJaw(root,headIndex,first);
  const firstLip=first+456;
  const vertices=[];
  for (let i=first;i<first+771;i++) {
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const lip=i>=firstLip && i<firstLip+91;
    const brow=[623,735].some(offset=>i>=first+offset && i<first+offset+36);
    if (!lip && !brow && (i>=firstLip || z<.021 || y>.179)) continue;
    const u=clamp(x/p.getX(firstLip+90),-1,1);
    const browLift=(brow ? 1 : .74*bell((y-.15)/.019)*bell((abs(x)-.033)/.027))*(1-.17*Math.sign(x));
    const cheek=bell((abs(x)-.037)/.019)*bell((y-.093)/.018);
    const jaw=(1-smoothstep(y,.04,.075))*smoothstep(z,.021,.067);
    vertices.push({i,x,y,z,lip,u,browLift,cheek,jaw});
  }
  const sections=new Map();
  for (let i=firstLip;i<firstLip+91;i++) {
    const x=p.getX(i);
    if (!sections.has(x)) sections.set(x,[]);
    sections.get(x).push(i);
  }
  const lips=[...sections.values()].sort((a,b)=>p.getX(a[0])-p.getX(b[0]));
  if (lips.length!==13 || lips.some(row=>row.length!==7)) throw Error('Unknown lip sections');
  const order=new Map();
  for (const column of lips) column.forEach((idx,k)=>order.set(idx,k));
  const contour=portraitSkin(root,headIndex,first,vertices);
  const speak=speaking && oralCavity(head,cheeks,lips,p,w);
  return (smile,brow,open,round)=>{
    for (const {i,x,y,z,lip,u,browLift,cheek,jaw} of vertices) {
      let dy=.0042*browLift*brow+.0025*cheek*smile-.0065*open*jaw;
      let dz=.0018*cheek*smile-.0016*open*jaw;
      let dx=0;
      if (lip) {
        const lower=order.get(i)<=3;
        const aperture=(1-u*u)*open;
        dy=.0041*smile*u*u+(lower ? -.0067 : .0014)*aperture;
        dx=u*(.0015*smile-.0032*round);
        dz=.0026*round-.00135*smile*u*u;
      }
      p.setXYZ(i,x+dx,y+dy,z+dz);
    }
    contour(smile,brow,open);
    if (speak) speak(open);
    fitBeard?.();
    p.needsUpdate=true;
  };
}

// Only the alternating café speakers open their mouths. Skin the lining to
// the lip edges as the broad smile joint lifts the corners of the mouth.
function oralCavity(head,cheeks,lips,p,w) {
  const g=new T.BufferGeometry(),index=[],colors=[];
  const lining=new T.BufferAttribute(new Float32Array(lips.length*5*3),3);
  for (let c=0;c<lips.length;c++) {
    for (const [k,ink] of [0x773735,0x411520,0x290f15,0xd1b9a5,0x92594d].entries()) {
      colors.push(...new T.Color(ink).toArray());
      if (c && k) {
        const v=c*5+k;
        index.push(v-6,v-1,v,v-6,v,v-5);
      }
    }
  }
  g.setAttribute('position',lining);
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(index);
  const mouth=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.77}));
  mouth.name='Speech aperture';
  mouth.frustumCulled=false;
  head.add(mouth);
  const delta=new T.Vector3(), inverse=new T.Quaternion();
  const lower=new T.Vector3(), upper=new T.Vector3(), point=new T.Vector3();
  return open=>{
    mouth.visible=open>.018;
    delta.subVectors(cheeks.position,head.position).applyQuaternion(inverse.copy(head.quaternion).invert()).divide(head.scale);
    const show=.24*smoothstep(open,.17,.8);
    const rows=[0,.21,.99-show,1-show,1];
    for (let c=0;c<lips.length;c++) {
      const [,,,lo,hi]=lips[c];
      lower.fromBufferAttribute(p,lo).addScaledVector(delta,1-w.getX(lo));
      upper.fromBufferAttribute(p,hi).addScaledVector(delta,1-w.getX(hi));
      for (let k=0;k<5;k++) {
        point.lerpVectors(lower,upper,rows[k]);
        lining.setXYZ(5*c+k,point.x,point.y,point.z+.00016);
      }
    }
    lining.needsUpdate=true;
    g.computeVertexNormals();
  };
}

// A owns the returning hand gesture across the loop boundary. B answers
// as that hand rests. Gaps between short phrases leave room for a reaction.
function dialogue(t,second) {
  const beat=(t+(second ? 0 : 5.9))%11.8;
  const phrase=wave(beat,4.04,4.26,5.14,5.32)+wave(beat,5.48,5.65,7.07,7.23)
    +wave(beat,7.47,7.61,8.24,8.49);
  const syllable=sin(beat*12.36+.86*sin(beat*4.81)+.41*sin(beat*7.25));
  const opening=phrase*(.12+.78*syllable**2)*(.85+.14*cos(beat*8.8));
  const smile=wave(beat,1.07,1.68,2.35,3.35)+.72*wave(beat,7.28,8.09,8.78,10.02);
  const brow=.79*wave(beat,3.49,4.07,4.48,5.05)+.4*wave(beat,10.9,11.13,11.34,11.75);
  const nod=.067*wave(beat,.43,.63,.71,.96)+.052*wave(beat,.92,1.09,1.14,1.42);
  return {smile,brow,nod,opening,round:phrase*(.5+.5*cos(beat*16.71))};
}

// Attention travels with whichever hand is active. A periodic cubic spline
// eases the hand-over to the waiting guest as the service tools go down.
// Sample from the immutable source track once, so scrubbing stays exact.
function serviceGaze({animate,duration},left,right,head) {
  const count=Math.ceil(duration/.144);
  const step=duration/count;
  const keys=[], guest=new T.Vector3();
  for (let k=0;k<count;k++) {
    animate(k*step);
    const l=smoothstep(left.position.z,.12,.48);
    const r=smoothstep(right.position.z,.12,.48);
    const point=new T.Vector3().lerpVectors(left.position,right.position,.28*r/(.72*l+.28*r+.001));
    point.y+=.083;
    const interest=l+(1-l)*r;
    guest.set(.045,head.position.y+.13,1.63);
    point.sub(head.position).normalize().lerp(guest.sub(head.position).normalize(),1-interest);
    keys.push(point.normalize().multiplyScalar(.51+.69*(1-interest)).add(head.position));
  }
  animate(0);
  return (t,out)=>{
    const u=t/step, i=Math.floor(u), f=u-i;
    const at=j=>keys[(i+j+count)%count];
    out.copy(at(-1)).multiplyScalar((1-f)**3/6)
      .addScaledVector(at(0),(4-6*f*f+3*f**3)/6)
      .addScaledVector(at(1),(1+3*f+3*f*f-3*f**3)/6)
      .addScaledVector(at(2),f**3/6);
  };
}

export function expressionStudy(root,face,sides,held,id,scent) {
  const {duration,action,equipPanels}=root.userData;
  const moving=action==='Walk the aisle'||action.startsWith('Carry');
  const reading=action==='Follow a line of text';
  const talking=action==='Talk and listen';
  const inspect=action==='Inspect a sample';
  const [head,cheeks,,eye]=face;
  const [left,right]=sides.map(side=>side.grip[0]);
  const driver=root.getObjectByName('Hoop driver');
  const lamp=root.getObjectByName('Operator light');
  const liquid=lamp && held.getObjectByName('Sample surface').geometry.attributes.position;
  const serve=!moving && !reading && !talking && !inspect && serviceGaze(root.userData,left,right,head);
  const lids=eyesOf(root,head,eye,equipPanels.y+3);
  const animateFace=expressions(root,equipPanels.y,head,cheeks,talking);
  const target=new T.Vector3(), local=new T.Vector3(), focus=new T.Vector3();
  const d=new T.Vector3(), inv=new T.Quaternion(), q=new T.Quaternion(), angles=new T.Euler();
  const phase=(id*.618033989)%1;
  const cup=new T.Vector3();
  const sight=new T.Vector3(), eyePoint=new T.Vector3();
  // Shift from the sample to the operator-facing probe lamp as it clears
  // the rim. Cross the loop seam while returning to the liquid.
  function sample(progress) {
    const probe=lamp.parent;
    const watch=wave((progress+.5)%1,.18,.345,.495,.65);
    sight.copy(lamp.position).multiply(probe.scale).applyQuaternion(probe.quaternion).add(probe.position);
    // The central vertex follows the actual surface as the probe displaces liquid.
    target.fromBufferAttribute(liquid,0).multiply(held.scale).applyQuaternion(held.quaternion).add(held.position);
    target.lerp(sight,watch);
  }
  // A stride lasts about a second. Follow the aisle for several strides,
  // look across it, then check the load. Eyes lead the head on each turn.
  function aisle(t,lead) {
    const timer=(t+lead+phase*8)%(9.6+phase*2.1);
    const across=wave(timer,.6,1.19,1.78,2.42);
    const check=wave(timer,5,5.52,5.86,6.48);
    const side=id%2 ? 1 : -1;
    target.set(.24*cos(t*.93+phase*5),1.48+.06*sin(t*1.71),2.64);
    target.lerp(sight.set(1.72*side,1.53,1.86),across);
    // Blend in direction space so the last few degrees of a downward
    // glance do not accelerate as the focus moves from far to near.
    if (check) {
      if (held) {
        sight.copy(held.position);
        sight.y+=.11*held.scale.y;
      } else sight.set(-1.55*side,1.16,1.58);
      eyePoint.set(0,.13,.078).multiply(head.scale).applyQuaternion(head.quaternion).add(head.position);
      const farDistance=target.sub(eyePoint).length();
      const nearDistance=sight.sub(eyePoint).length();
      // Convergence must change continuously too, even at the first
      // sample of a glance where the two targets are metres apart.
      target.normalize().lerp(sight.normalize(),check)
        .setLength(T.MathUtils.lerp(farDistance,nearDistance,check)).add(eyePoint);
    }
    return check;
  }
  // The coffee-room rig solves both guests before projecting a partner's
  // live eye line into the socket. Never depend on the last rendered frame.
  let lidClosure=0, expression=0;
  if (talking) {
    const incoming=new T.Vector3(), origin=new T.Vector3(0,.13,.078);
    root.userData.attend=(t,partner,drink)=>{
      const sec=(t+(id===35 ? 0 : duration/2))%duration;
      const glance=wave(sec,2.56,3.20,3.63,4.28);
      incoming.copy(partner).lerp(drink,glance);
      head.worldToLocal(incoming).sub(origin);
      const distance=incoming.length();
      incoming.multiplyScalar(12/distance);
      // A slight shift between a partner's eyes avoids a fixed stare.
      const drift=.185*sin(3.3*t+phase*6)+.074*sin(7.3*t);
      focus.set(clamp(incoming.x+drift,-4.2,4.2),clamp(incoming.y,-3.36,3.36),
        clamp(.39/distance,.17,1));
      lids(lidClosure,expression,focus);
    };
  }
  const frame=()=>local.copy(target).sub(head.position).applyQuaternion(inv.copy(head.quaternion).invert())
    .divide(head.scale).sub(d.set(0,.13,.078));
  return (t,inhale=0)=>{
    const progress=(t/duration)%1;
    const phrase=talking ? dialogue(t%duration,id===35) : null;
    const warm=sin(t*1.71+phase*PI*2);
    const small=.5+.5*sin(2.38*t+2*phase+sin(1.37*t));
    const acknowledgement=wave(head.rotation.x,-.27,-.09,.14,.39);
    const interest=moving ? .28 : inspect||reading ? .14 : .74*acknowledgement;
    // The lids soften on the inhale. The mouth and brows change later,
    // as the worker lowers the sample and considers it.
    const reaction=scent ? wave(progress,.27,.41,.46,.69) : lamp ?
      wave(progress,.83,.93,.965,1)*.43 : 0;
    const smile=phrase?.smile ?? interest*(.74+.26*warm)+.42*reaction;
    const brow=phrase?.brow ?? .2*warm+.16*small-.34*(inspect||reading ? 1 : 0)+.38*reaction+.15*inhale;
    let checking=0;
    if (moving) {
      checking=aisle(t,-.072);
    } else if (talking) {
      // Look across the café table. Speakers glance down at the cup between
      // phrases. Listeners nod twice before picking up their own gesture.
      const lookDown=wave((progress+(id===35 ? 0 : .5))%1*duration,2.63,3.27,3.67,4.36);
      const side=id===35 ? -1 : 1;
      target.set(.541*side,id===35 ? 1.19 : 1.24,1.028);
      // The two cups are at ±.19, .873, .464 in table coordinates.
      cup.set(-.217*side,.873,.587);
      target.lerp(cup,lookDown);
    } else if (reading) {
      // The four passes read from left to right with swift return sweeps.
      const line=(progress*4)%1;
      const step=.25*(smoothstep(line,.13,.20)+smoothstep(line,.35,.42)
        +smoothstep(line,.56,.63)+smoothstep(line,.76,.83));
      target.set(.11*(2*step*(1-smoothstep(line,.9,1))-1),.805,.54+.03*sin(progress*PI*2));
    } else if (driver) {
      target.copy(driver.position);
      target.y+=.208*driver.scale.y;
    } else if (lamp) {
      sample(progress);
    } else if (inspect) {
      target.copy(held.position);
      target.y+=.065*held.scale.y;
    } else {
      serve(t-.07,target);
    }
    frame();
    const angleX=Math.atan2(local.x,Math.max(.15,local.z));
    const yaw=lamp ? .55*angleX : talking ? angleX*.71 : moving ? .39*Math.tanh(1.55*angleX) : .115*Math.tanh(angleX*2.82);
    const angle=Math.atan2(-local.y,Math.max(.15,talking ? Math.hypot(local.x,local.z) : local.z));
    const limit=moving ? .12+.33*checking : angle<0 ? .112 : .205;
    const pitch=lamp ? clamp(.62*angle,-.18,.49) : talking ? .71*angle : limit*Math.tanh(.42*angle/limit);
    // Rotate all facial attachments about the neck. The movement stays
    // independent of sleeve, hand and tool transforms.
    q.setFromEuler(angles.set(pitch+(phrase?.nod||0),yaw,-.11*yaw));
    for (const part of face) {
      if (part!==head) part.position.sub(head.position).applyQuaternion(q).add(head.position);
      part.quaternion.premultiply(q);
    }
    if (serve) serve(t+.018,target);
    if (moving) aisle(t,.06);
    if (lamp) sample(progress+.06/duration);
    frame();
    const range=Math.max(.21,local.length());
    const near=clamp(.30/range,.15,1);
    const drift=.31*warm+.18*sin(5.51*t+id);
    if (lamp) {
      // Offset on the 12 mm optical sphere. Allow the eyes to lead the
      // neck and converge at the working distance of each target.
      const radius=12/range;
      focus.set(clamp(radius*local.x+.1*drift,-4.2,4.2),clamp(radius*local.y,-3.36,3.36),.82*near);
    } else {
      const sweep=3.89*Math.tanh(local.x/range*2.35+drift*.26);
      const elevation=2.3*Math.tanh(local.y/range*2.79+.1*small);
      focus.set(sweep,elevation,.82*near);
    }
    // Blinking has its own clock even when the gait loops every second.
    // Use a short closure, a held seam and a slower recovery.
    const period=3.54+.72*phase;
    // Keep the reduced-motion opening pose clear of the blink window.
    const timer=t+.26*sin(t*1.07+id)+period*(.17+.72*phase);
    const blink=T.MathUtils.lerp(wave(timer%period,.06,.135,.171,.306),1,.77*inhale);
    if (talking) {
      lidClosure=blink;
      expression=smile;
    } else lids(blink,smile,focus);
    animateFace(smile,brow,phrase?.opening||0,phrase?.round||0);
  };
}
