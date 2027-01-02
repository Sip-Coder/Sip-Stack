import {oralBounce,lining as oralShader} from './studio-mouths.js';
import {fitHeadwear} from './equip-visor.js';
import {fitLips} from './equip-lips.js';
import {socketSkin} from './equip-lids.js';
import * as T from 'three';
import {portraitSkin} from './equip-portrait.js';
import {workFocus,fixate,breathing,closure} from './equip-attention.js';
import {earContours} from './equip-ears.js';
import {combBrows} from './equip-brows.js';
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
  let iris,spacing=0;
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
    spacing+=abs(center);
    const columns=[...groups.keys()].sort((a,b)=>a-b);
    if (columns.length!==11) throw Error('Missing lid sections');
    for (const [col,x] of columns.entries()) {
      const row=groups.get(x);
      if (row.length!==6) throw Error('Incomplete eyelid');
      const [,low,high]=row;
      // Keep the source points as lash and blink controls. The
      // fitted lids and cornea take over their visible triangles.
      for (const i of row) oldLens.add(i);
      const start=uv.length/2;
      lids.push({x,start,row,low:p.getY(low),high:p.getY(high),z:p.getZ(high),span:Math.sin(PI*col/10),rest:row.map(i=>p.getY(i))});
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
  const fold=socketSkin(root,lids,lens);
  const aim=new T.Vector3();
  const material=new T.MeshStandardMaterial({roughness:.42,side:T.DoubleSide});
  material.customProgramCacheKey=()=> 'equip-cornea-v3';
  material.onBeforeCompile=shader=>{
    shader.uniforms.focus={value:aim};
    shader.uniforms.iris={value:iris};
    const basis='varying vec4 optical; varying vec3 eyeRight,eyeUp;\n';
    shader.vertexShader=basis+shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      eyeRight=normalize(normalMatrix[0]);
      eyeUp=normalize(normalMatrix[1]);
      optical=vec4(uv.x,(position.y-.13)*1000.,uv.y,sign(position.x));
    `);
    // Iris coordinates are millimetres in the socket. Moving the iris under
    // the upper lid leaves a stable wet edge and naturally occludes the pupil.
    shader.fragmentShader=basis+'uniform vec3 focus,iris;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 look=optical.xy-focus.xy+vec2(optical.w*focus.z,0.);
        float radius=length(look);
        float aa=clamp(fwidth(radius)*.55,.07,1.75);
        float angle=atan(look.y,look.x+.0001);
        float ring=1.-smoothstep(5.57-aa-.13,5.57+aa+.13,radius);
        // Radial stromal fibres split into finer strands toward a dark
        // limbal rim. Fade both frequencies before subpixel flicker.
        float stroma=sin(29.*angle+1.2*sin(13.*angle)+.85*radius);
        stroma+=.78*cos(55.*angle+2.*stroma+.25*radius)*(1.-smoothstep(.08,.32,aa));
        float granules=sin(119.*angle+.53*radius+2.1*stroma);
        float collarette=1.-smoothstep(.11,.58+aa,abs(radius-3.08+.14*stroma));
        float fibre=.21*stroma*(1.-smoothstep(.15,.74,aa))
          +.16*granules*(1.-smoothstep(.09,.24,aa));
        vec3 tissue=iris*(1.12+fibre-.74*smoothstep(3.9,5.3,radius)-.089*look.y);
        tissue+=collarette*vec3(.037,.021,.007)*(1.-smoothstep(.13,.82,aa));
        tissue=mix(vec3(.004,.003,.003),tissue,smoothstep(2.12-aa,2.12+aa,radius));
        float corner=smoothstep(6.,14.,abs(optical.x));
        float tearDuct=smoothstep(9.1,14.,-optical.w*optical.x);
        vec3 white=mix(vec3(.60,.565,.52),vec3(.41,.275,.226),corner);
        white=mix(white,vec3(.37,.139,.111),tearDuct);
        float shade=1.-.57*smoothstep(.47,1.,optical.z)-.19*corner
          -.17*(1.-smoothstep(.04,.29,optical.z));
        float duct=1.-smoothstep(.04,.31+aa*.1,abs(optical.z-.46));
        white*=1.-vec3(.018,.14,.16)*tearDuct*duct;
        white*=vec3(.91,.94,.98);
        diffuseColor.rgb=mix(white,tissue,ring)*shade;
      `).replace('#include <opaque_fragment>',`
        // The cornea projects beyond the globe. Shift its centre with
        // gaze and reflect the actual stage key and fill on the dome.
        #if NUM_DIR_LIGHTS > 0
          vec3 viewer=isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
          vec3 forward=cross(eyeRight,eyeUp);
          vec2 dome=optical.xy-.35*(optical.xy-look);
          vec3 reflected=vec3(0.);
          for(int i=0;i<NUM_DIR_LIGHTS;i++) {
            vec3 light=directionalLights[i].direction;
            vec3 h=viewer+light;
            h/=max(.001,length(h));
            vec2 spot=dome-7.8*vec2(dot(h,eyeRight),dot(h,eyeUp));
            float width=i==0 ? .99 : .66;
            float r=length(spot*vec2(1.12,.88));
            float image=1.-smoothstep(.47*width-aa,width+aa,r);
            float wrap=exp(-.4*r*r);
            float fade=smoothstep(.65,.95,dot(h,forward))*smoothstep(-.28,.22,dot(forward,light));
            reflected+=directionalLights[i].color*fade*(.45*image+.039*wrap);
          }
          // A broad white card beside the camera still reaches a
          // downcast eye when the key is hidden behind the upper lid.
          vec3 bounce=normalize(viewer+vec3(-.135,.099,0.));
          vec2 card=dome-7.8*vec2(dot(bounce,eyeRight),dot(bounce,eyeUp));
          float edge=length(card*vec2(1.16,.81));
          float glimmer=1.-smoothstep(.29-aa,.72+aa,edge);
          reflected+=vec3(.59,.65,.71)*(glimmer+.07*exp(-.55*edge*edge))
            *smoothstep(.67,.93,dot(forward,viewer));
          float film=1.-smoothstep(.012,.072+fwidth(optical.z),abs(optical.z-.051));
          outgoingLight+=reflected*min(1.,.58/aa)*shade
            +vec3(.108,.111,.12)*film*(1.-corner)*(1.-smoothstep(.26,.65,aa));
        #endif
        #include <opaque_fragment>
      `);
  };
  const mesh=new T.Mesh(surface,material);
  // The thin wet lash rim is part of the original eye patch. A few
  // irregular clusters grow from that same moving edge. Let them turn
  // down with the lid at closure, independent of iris movement.
  const fringe=new T.BufferGeometry();
  const hairs=[];
  for(let i=0;i<lids.length;i++) {
    if(i%11===10)continue;
    for(let j=0;j<4;j++) {
      const f=(j+.5+.22*sin(i*2+j*4.1))/4;
      const x=T.MathUtils.lerp(lids[i].x,lids[i+1].x,f);
      const length=(.0035+.00087*cos(1.14*i+4.31*j))*smoothstep(abs(x),.018,.035);
      if(length>.0004)hairs.push({i,f,x,length});
    }
  }
  const lashes=new T.BufferAttribute(new Float32Array(hairs.length*9),3).setUsage(T.DynamicDrawUsage);
  fringe.setAttribute('position',lashes);
  const brush=new T.Mesh(fringe,new T.MeshBasicMaterial({
    color:0x23181a,side:T.DoubleSide,transparent:true,opacity:.44,depthWrite:false
  }));
  brush.name='Upper lashes';
  brush.frustumCulled=false;
  head.add(brush);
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
  return (blink,smile,focus,range)=>{
    // Hold the eye sockets fixed. The upper lid travels farther and faster
    // than the lower lid, leaving a curved lash line at full closure.
    eye.position.set(0,.13*head.scale.y,0).applyQuaternion(head.quaternion).add(head.position);
    eye.quaternion.copy(head.quaternion);
    eye.scale.copy(head.scale);
    aim.copy(focus);
    // Each iris turns inward from its own socket. Project half the
    // measured separation onto the 12 mm optical sphere.
    if(range)aim.z=6*spacing/range;
    for (const {x,start,row,low,high,z,span,rest} of lids) {
      const height=high-low;
      // A down-glance is led by the upper lid. The lower rim follows
      // more weakly, then rises with the cheeks on a genuine smile.
      const follow=clamp(focus.y,-3.4,3.4);
      const outlet=height*(.116*smile+.15*blink)+.00019*follow*span;
      const cover=height*(.056*smile-.069*follow);
      const slit=low+outlet;
      // A few milliseconds of asymmetry through the middle of a
      // blink. Both eyes still meet and reopen all the way.
      const closed=blink+.064*Math.sign(x)*blink*(1-blink);
      const top=slit+(height-outlet-cover)*(1-closed);
      const drop=top-high;
      for (let j=0;j<6;j++) {
        const dy=j<2 ? outlet : j===5 ? drop*.39 : j===4 ? drop*.89 : drop;
        p.setY(row[j],rest[j]+dy);
      }
      for (let k=0;k<=4;k++) {
        const t=k/4;
        lens.setXYZ(start+k,x,.13+slit+(top-slit)*t,z+.00019+.0022*t*(1-t)*span);
      }
    }
    for(let j=0;j<hairs.length;j++){
      const {i,f,x,length}=hairs[j];
      const a=lids[i].row[3],b=lids[i+1].row[3];
      const y=.13+T.MathUtils.lerp(p.getY(a),p.getY(b),f);
      const z=T.MathUtils.lerp(p.getZ(a),p.getZ(b),f);
      const sign=Math.sign(x);
      lashes.setXYZ(j*3,x-.00021,y,z);
      lashes.setXYZ(j*3+1,x+.00021,y,z);
      lashes.setXYZ(j*3+2,x+sign*.41*length,y+(.35-.57*blink)*length,z+.81*length);
    }
    fold(blink);
    lashes.needsUpdate=true;
    lens.needsUpdate=true;
    surface.computeVertexNormals();
    mesh.visible=blink<.99;
  };
}

// The jaw, lip contour and brows share the skin's bind coordinates. Move
// adjacent flesh along with each feature to keep expression changes subtle.
function expressions(root,headIndex,head,cheeks,speaking) {
  const {position:p,skinIndex:j,skinWeight:w,color}=root.geometry.attributes;
  let first=0;
  while(first<p.count && j.getX(first)!==headIndex) first++;
  // In the assembled head a 456 point facial shell precedes 13 lip sections,
  // then the two ears, nostrils and brows. Joint IDs vary with the tools.
  fitHeadwear(root,headIndex,first);
  const brows=combBrows(root,first,headIndex);
  const fitBeard=groomJaw(root,headIndex,first);
  earContours(root,head,first);
  // Retire the source's two triangular decals. The socket is now part
  // of the continuous skin, including the breathing deformation.
  const triangles=root.geometry.index;
  for(let i=0;i<triangles.count;i+=3) {
    const k=triangles.getX(i)-first;
    if(k>=602&&k<623 || k>=714&&k<735) {
      triangles.setX(i+1,k+first);
      triangles.setX(i+2,k+first);
    }
  }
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
  // Blend the lip margin into each person's own complexion. In the
  // small source mesh both corners taper to a dark projected point.
  for(const column of lips) {
    const edge=smoothstep(abs(p.getX(column[3])/p.getX(firstLip+90)),.69,1);
    const tint=new T.Color().fromBufferAttribute(color,column[6]);
    for(const [k,idx] of column.entries()) {
      const shade=new T.Color().fromBufferAttribute(color,idx);
      shade.lerp(tint,edge*.51+([0,6].includes(k)?.43:.09));
      color.setXYZ(idx,shade.r,shade.g,shade.b);
    }
  }
  const contour=portraitSkin(root,headIndex,first,vertices);
  const shapeLips=fitLips(root,head,cheeks,lips,speaking);
  const speak=speaking && oralCavity(head,cheeks,lips,p,w);
  return (smile,brow,open,round,breath,effort)=>{
    for (const {i,x,y,z,lip,u,browLift,cheek,jaw} of vertices) {
      let dy=.0042*browLift*brow+.0025*cheek*smile-.0065*open*jaw;
      let dz=.0018*cheek*smile-.0016*open*jaw;
      let dx=0;
      if (lip) {
        const section=order.get(i);
        const lower=section<=3;
        const aperture=(1-u*u)*open;
        const cupid=bell((abs(u)-.25)/.22);
        const fold=bell(u/.18);
        const corner=smoothstep(abs(u),.46,1);
        const rise=.0031*smile*(1-.09*u);
        dy=rise*u*u+(lower ? -.0067 : .0014)*aperture
          +.00055*cupid*(lower ? .08 : 1)-.00045*fold-.0006*corner;
        dx=u*(.0021*smile-.0032*round);
        dz=.0026*round-.0011*smile*u*u-.00082*corner-.00051*fold;
        if(section===2) dz-=.00041;
        if(section===1) dy-=.0002;
        // Support the rounded projection with both lip edges. Let the
        // lower lip recede with the jaw instead of hinging out at its tip.
        dz-=(lower?.00135:.00055)*aperture;
        dz-=.00071*round;
        if(section===1 || section===5)dz-=.00061*(1-u*u);
        // Compress the lips under load without opening a gap between
        // them. Keep the speech edges registered to their lining.
        const press=(.0011*effort-.00038*breath)*(1-u*u);
        dy+=press*(3-section)/3;
        dz+=press*.48;
        dy-=.00044*effort*corner;
      }
      p.setXYZ(i,x+dx,y+dy,z+dz);
    }
    const flare=breath+.69*effort;
    contour(smile,brow,open,flare);
    shapeLips(open);
    if (speak) speak(open,round);
    fitBeard?.();
    brows();
    p.needsUpdate=true;
  };
}

// Only the alternating café speakers open their mouths. Skin the lining to
// the lip edges as the broad smile joint lifts the corners of the mouth.
function oralCavity(head,cheeks,lips,p,w) {
  const g=new T.BufferGeometry(),index=[],colors=[],dental=[];
  const lining=new T.BufferAttribute(new Float32Array(lips.length*5*3),3);
  for (let c=0;c<lips.length;c++) {
    for (const [k,ink] of [0x773735,0x411520,0x290f15,0xd1b9a5,0x92594d].entries()) {
      colors.push(...new T.Color(ink).toArray());
      dental.push(c-6,k);
      if (c && k) {
        const v=c*5+k;
        index.push(v-6,v-1,v,v-6,v,v-5);
      }
    }
  }
  g.setAttribute('position',lining);
  g.setAttribute('uv',new T.Float32BufferAttribute(dental,2));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(index);
  const mouth=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.77}));
  // The teeth stay aligned with the skull as the corners of the lips
  // draw in for a vowel. Only the centre catches the overhead light.
  const width={value:1};
  mouth.material.customProgramCacheKey=()=> 'equip-speech-v1';
  mouth.material.onBeforeCompile=shader=>{
    shader.uniforms.dentalWidth=width;
    shader.vertexShader='varying vec2 dental;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ndental=uv;');
    shader.fragmentShader=oralShader+'varying vec2 dental;uniform float dentalWidth;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`
        #include <color_fragment>
        diffuseColor.rgb=oralLining(diffuseColor.rgb,dental.x/6.,.25*dental.y+.23*smoothstep(1.,2.,dental.y),.86);
        float x=abs(dental.x)*dentalWidth;
        float edge=smoothstep(2.2,5.6,x);
        float divider=min(x,min(abs(x-2.09),abs(x-3.83)));
        float soft=fwidth(x);
        float line=(1.-smoothstep(.015,.13+soft,divider))*(1.-smoothstep(.11,.5,soft));
        float incisor=smoothstep(2.1,3.,dental.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.125,.024,.033),edge*incisor);
        diffuseColor.rgb*=1.-incisor*(.38*line+.19*smoothstep(3.5,4.,dental.y));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.37,.105,.094),smoothstep(3.81,4.,dental.y)*(1.-edge));
      `);
    oralBounce(shader,'true');
  };
  mouth.name='Speech aperture';
  mouth.frustumCulled=false;
  head.add(mouth);
  const delta=new T.Vector3(), inverse=new T.Quaternion();
  const lower=new T.Vector3(), upper=new T.Vector3(), point=new T.Vector3();
  return (open,round)=>{
    width.value=1-.137*round;
    mouth.visible=open>.018;
    delta.subVectors(cheeks.position,head.position).applyQuaternion(inverse.copy(head.quaternion).invert()).divide(head.scale);
    const reveal=(.34-.16*round)*smoothstep(open,.12,.61);
    for (let c=0;c<lips.length;c++) {
      const [,,,lo,hi]=lips[c];
      const show=reveal*(1-smoothstep(abs(c-6),2.1,5.5));
      const rows=[0,.21,.99-show,1-show,1];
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

// On the shared café clock B is quick to rejoin the conversation.
// A waits for the gesture to settle. Eyes lead each turn by a small
// fraction of a second, with extra time for the neck to settle.
function cupGlance(sec,second,eyes) {
  if(second)return eyes ? wave(sec,2.54,3.06,3.57,4.01) : wave(sec,2.60,3.16,3.61,4.15);
  return eyes ? wave(sec,2.68,3.16,3.60,4.07) : wave(sec,2.73,3.27,3.65,4.20);
}

// Interpolate the viewing angle on the short arc between two unit rays.
// Linear interpolation speeds up halfway through this 65-degree turn.
function turnBetween(far,near,mix) {
  if(mix===0)return far;
  if(mix===1)return far.copy(near);
  const angle=far.angleTo(near);
  if(angle<.0001)return far;
  return far.multiplyScalar(sin((1-mix)*angle)).addScaledVector(near,sin(mix*angle)).normalize();
}

// A owns the returning hand gesture across the loop boundary. B answers
// as that hand rests. Gaps between short phrases leave room for a reaction.
function dialogue(t,second) {
  const beat=(t+(second ? 0 : 5.9))%11.8;
  // Level the head before speaking. Stay level through lip seals and
  // short phrase breaks, then ease into the listening tilt at handoff.
  const listening=1-wave(beat,3.47,4.04,8.61,9.23);
  if(!second) {
    // A listens, draws a breath and gives a measured answer. B answers
    // in three shorter phrases, smiling before the last one.
    const phrase=wave(beat,4.16,4.34,5.52,5.77)+wave(beat,6.12,6.27,8.35,8.61);
    const syllable=sin(beat*10.4+.53*sin(beat*6.7)-.42*sin(beat*3.91));
    const seal=wave(beat,4.65,4.73,4.79,4.89)+wave(beat,7.45,7.56,7.62,7.7);
    const opening=phrase*(.09+.79*syllable**2)*(.8+.19*sin(beat*5.87))*(1-seal);
    const smile=.67*wave(beat,.82,1.29,2.31,2.98)+.43*wave(beat,6.76,7.48,8.16,9.24);
    const brow=.46*wave(beat,.29,.63,.91,1.36)+.64*wave(beat,5.38,5.82,6.02,6.46);
    const nod=.093*wave(beat,.54,.84,.97,1.36)-.029*wave(beat,3.68,3.94,4.18,4.43);
    // A underlines the first hand lift with a dip, then tips her head
    // to one side as the hand returns and the sentence resolves.
    const accent=.068*wave(beat,5.16,5.49,5.55,6.06)+.043*wave(beat,7.55,7.92,8.01,8.45);
    const tilt=.072*wave(beat,6.06,6.88,7.32,8.64);
    return {smile,brow,nod:nod+accent,tilt,opening,listening,round:phrase*(.48+.48*sin(beat*13.22))};
  }
  const phrase=wave(beat,4.04,4.26,5.14,5.32)+wave(beat,5.48,5.65,7.07,7.23)
    +wave(beat,7.47,7.61,8.24,8.49);
  const syllable=sin(beat*12.36+.86*sin(beat*4.81)+.41*sin(beat*7.25));
  const seal=wave(beat,4.42,4.51,4.57,4.65)+wave(beat,6.13,6.22,6.28,6.39);
  const opening=phrase*(.12+.78*syllable**2)*(.85+.14*cos(beat*8.8))*(1-seal);
  const smile=wave(beat,1.07,1.68,2.35,3.35)+.72*wave(beat,7.28,8.09,8.78,10.02);
  const brow=.79*wave(beat,3.49,4.07,4.48,5.05)+.4*wave(beat,10.9,11.13,11.34,11.75);
  const nod=.067*wave(beat,.43,.63,.71,.96)+.052*wave(beat,.92,1.09,1.14,1.42);
  // B lifts his chin with the opening question. The beat on the next
  // phrase follows the hand and precedes A's answering nod.
  const accent=-.046*wave(beat,4.02,4.36,4.63,5.26)+.077*wave(beat,6.03,6.37,6.44,7.02)
    -.026*wave(beat,7.36,7.61,7.76,8.23);
  const tilt=-.089*wave(beat,4.03,4.77,5.18,6.44);
  return {smile,brow,nod:nod+accent,tilt,opening,listening,round:phrase*(.5+.5*cos(beat*16.71))};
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
  const inspecting=inspect&&!driver;
  const harvest=inspecting && held.getObjectByName('Harvest sample');
  const liquid=inspecting && !harvest && held.getObjectByName('Sample surface').geometry.attributes.position;
  if (harvest) harvest.geometry.computeBoundingBox();
  const service=!moving && !reading && !talking && !inspect;
  const task=(service||reading) && workFocus(root,id,reading);
  const serve=service && !task && serviceGaze(root.userData,left,right,head);
  const animateFace=expressions(root,equipPanels.y,head,cheeks,talking);
  const lids=eyesOf(root,head,eye,equipPanels.y+3);
  const target=new T.Vector3(), local=new T.Vector3(), focus=new T.Vector3();
  const d=new T.Vector3(), inv=new T.Quaternion(), q=new T.Quaternion(), angles=new T.Euler();
  const phase=(id*.618033989)%1;
  const cup=new T.Vector3();
  const sight=new T.Vector3(), eyePoint=new T.Vector3();
  // Shift from the sample to the operator-facing probe lamp as it clears
  // the rim. Cross the loop seam while returning to the liquid.
  function sample(progress) {
    // The central vertex follows the liquid even as a tilted sample
    // comes close to the nose or the mixing rod displaces the surface.
    if(harvest) target.set(0,harvest.geometry.boundingBox.max.y,0);
    else target.fromBufferAttribute(liquid,0);
    target.multiply(held.scale).applyQuaternion(held.quaternion).add(held.position);
    if (!lamp) return;
    const probe=lamp.parent;
    const watch=wave((progress+.5)%1,.18,.345,.495,.65);
    sight.copy(lamp.position).multiply(probe.scale).applyQuaternion(probe.quaternion).add(probe.position);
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
    const incoming=new T.Vector3(), near=new T.Vector3(), origin=new T.Vector3(0,.13,.078);
    root.userData.attend=(t,partner,drink)=>{
      const sec=(t+(id===35 ? 0 : duration/2))%duration;
      const glance=cupGlance(sec,id===35,true);
      // The cup is much closer than the partner. Interpolate directions
      // and convergence separately so the eyes never race the head.
      head.worldToLocal(incoming.copy(partner)).sub(origin);
      head.worldToLocal(near.copy(drink)).sub(origin);
      const distance=T.MathUtils.lerp(incoming.length(),near.length(),glance);
      turnBetween(incoming.normalize(),near.normalize(),glance).multiplyScalar(12);
      // A slight shift between a partner's eyes avoids a fixed stare.
      const drift=.23*fixate(t,phase);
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
    const breath=talking ? wave((t+(id===35 ? 0 : duration/2))%duration,3.49,3.92,4.19,5.1)
      : breathing(t,phase,moving&&held);
    const acknowledgement=wave(head.rotation.x,-.27,-.09,.14,.39);
    // Give each expression a purpose and a settling interval. Concentrate
    // during the task, ease the brow as it resolves, then let the cheeks
    // and lip corners follow. Keep those holds separate from the gait.
    const thought=(progress+.036*phase)%1;
    const reaction=scent ? wave(thought,.29,.455,.52,.74) :
      lamp ? .72*wave(thought,.79,.9,.945,1) :
      inspecting ? wave(thought,.46,.62,.69,.9) :
      reading ? .74*wave(thought,.675,.76,.81,.936) : 0;
    const effort=driver ? wave(thought,.12,.32,.48,.6) :
      inspecting ? wave(thought,.017,.136,.314,.55) : 0;
    let smile=phrase?.smile ?? .065+.047*warm+(.31+.27*phase)*reaction-.12*effort;
    let brow=phrase?.brow ?? .124*warm+.107*small-.25*(inspect||reading ? 1 : 0)
      +.54*reaction+.15*inhale-.29*effort;
    let checking=0;
    if (moving) {
      checking=aisle(t,-.072);
      const notice=wave((t+phase*8)%(9.6+phase*2.1),.72,1.29,1.83,2.8);
      smile+=.1+.41*notice-.14*checking;
      brow+=.39*notice-.43*checking;
    } else if (talking) {
      // Use the same angular progression from the seated neck. The
      // second pass in attend() tracks the partner's actual moving eyes.
      const sec=(t+(id===35 ? 0 : duration/2))%duration;
      const side=id===35 ? -1 : 1;
      eyePoint.set(0,.13,.078).multiply(head.scale).applyQuaternion(head.quaternion).add(head.position);
      target.set(.541*side,id===35 ? 1.19 : 1.24,1.028).sub(eyePoint).normalize();
      cup.set(-.217*side,.873,.587).sub(eyePoint).normalize();
      turnBetween(target,cup,cupGlance(sec,id===35,false)).add(eyePoint);
    } else if (task) {
      const welcome=task.target(t-.074,false,target);
      if(service) {
        smile+=.073+.51*welcome;
        brow+=.26*welcome-.16*(1-welcome);
      }
    } else if (driver) {
      target.copy(driver.position);
      target.y+=.208*driver.scale.y;
    } else if (inspecting) {
      sample(progress);
    } else {
      serve(t-.07,target);
      // Return the look to a guest when the tools go down.
      const welcome=smoothstep(target.distanceTo(head.position),.55,1.05);
      smile+=acknowledgement*(.14+.49*welcome);
      brow+=.23*welcome-.24*(1-acknowledgement);
    }
    frame();
    // Rotate all facial attachments about the neck. The movement stays
    // independent of sleeve, hand and tool transforms.
    if(task)task.align(head,local,q);
    else {
      const angleX=Math.atan2(local.x,Math.max(.15,local.z));
      const yaw=inspecting ? .55*angleX : talking ? angleX*.71 : moving ? .39*Math.tanh(1.55*angleX) : .115*Math.tanh(angleX*2.82);
      const angle=Math.atan2(-local.y,Math.max(.15,talking ? Math.hypot(local.x,local.z) : local.z));
      const limit=moving ? .12+.33*checking : angle<0 ? .112 : .205;
      const pitch=inspecting ? clamp((lamp ? .62 : .695)*angle,-.18,.49) : talking ? .71*angle : limit*Math.tanh(.42*angle/limit);
      const listen=talking ? .028*sin(t*.63+id)*phrase.listening+phrase.tilt : 0;
      const nod=talking ? dialogue(((t-.11)%duration+duration)%duration,id===35).nod : 0;
      q.setFromEuler(angles.set(pitch+nod,yaw,-.11*yaw+listen));
    }
    for (const part of face) {
      if (part!==head) part.position.sub(head.position).applyQuaternion(q).add(head.position);
      part.quaternion.premultiply(q);
    }
    if(task)task.target(t,true,target);
    if (serve) serve(t+.018,target);
    if (moving) aisle(t,.06);
    if (lamp) sample(progress+.06/duration);
    frame();
    const range=Math.max(.21,local.length());
    const near=clamp(.30/range,.15,1);
    const drift=.43*fixate(t,phase);
    if (task || inspecting) {
      // Offset on the 12 mm optical sphere. Allow the eyes to lead the
      // neck and converge at the working distance of each target.
      const radius=12/range;
      focus.set(clamp(radius*local.x+(reading?0:.1)*drift,-4.2,4.2),clamp(radius*local.y,-3.36,3.36),.82*near);
    } else {
      const sweep=3.89*Math.tanh(local.x/range*2.35+drift*.26);
      const elevation=2.3*Math.tanh(local.y/range*2.79+.1*small);
      focus.set(sweep,elevation,.82*near);
    }
    // Blinking has its own clock even when the gait loops every second.
    // Use a short closure, a held seam and a slower recovery.
    const blink=T.MathUtils.lerp(closure(t,phase,id),1,.77*inhale);
    // During a blink the brow remains expressive, but avoid compounding
    // a raised cheek with a lid that has already closed.
    const ease=smile*(1-.32*blink);
    if (talking) {
      lidClosure=blink;
      expression=ease;
    } else lids(blink,ease,focus,task && range);
    const tension=effort+(moving && held ? .24+.48*checking : 0);
    animateFace(smile,brow+.06*breath,phrase?.opening||0,phrase?.round||0,breath,tension);
  };
}
