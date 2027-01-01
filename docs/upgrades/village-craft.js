import * as T from 'three';
import { skinPoint } from '../life/deformation.js';
import { scull } from './village-stroke.js';

// The staves are flat, tapered facets separated by narrow grooves. Use
// their actual profile between adjoining rings, including the raised hoops
// where they cross the fingers' path.
function staveDistance(barrel) {
  const {profile}=barrel.userData.staveSurface.stave;
  const hoops=barrel.children.filter(n=>n.geometry?.parameters?.openEnded).map(n=>({
    y:n.position.y,half:n.geometry.parameters.height*.5,r:n.geometry.parameters.radiusTop
  }));
  const sector=2*Math.PI/30, width=Math.cos(.5*sector-.005);
  return p=>{
    const a=Math.atan2(p.x,p.z)+2*Math.PI, r=Math.hypot(p.x,p.z);
    const flat=r*Math.cos(a%sector-.5*sector);
    let gap=Infinity;
    for(let i=1;i<profile.length;i++){
      const [y0,r0]=profile[i-1],[y1,r1]=profile[i];
      if(p.y<y0 || p.y>y1) continue;
      const slope=(r1-r0)/(y1-y0);
      gap=(flat-(r0+slope*(p.y-y0))*width)/Math.hypot(1,slope);
      break;
    }
    for(const hoop of hoops) {
      // Begin rolling the pad up before its centre reaches the band.
      const dy=.68*Math.max(0,Math.abs(p.y-hoop.y)-hoop.half);
      if(dy>gap+.0012) continue;
      const radial=r*Math.cos(a%(Math.PI/28)-Math.PI/56)-hoop.r*Math.cos(Math.PI/56);
      const ring=Math.hypot(dy,Math.max(0,radial));
      gap=Math.min(gap,ring)-.0003*Math.max(0,1-Math.abs(gap-ring)/.0012)**2;
    }
    return gap;
  };
}

// Work in barrel coordinates so the grain follows the oak and contact
// shading follows the pads while the camera orbits.
function oakFinish(barrel) {
  const pads=Array.from({length:10},()=>new T.Vector3());
  const oak=barrel.children[0].material;
  oak.customProgramCacheKey=()=> 'cooper-oak';
  oak.onBeforeCompile=shader=>{
    shader.uniforms.stavePads={value:pads};
    shader.vertexShader='varying vec3 barrelPoint;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nbarrelPoint=position;');
    shader.fragmentShader='varying vec3 barrelPoint; uniform vec3 stavePads[10];\n'+shader.fragmentShader.replace(
      '#include <color_fragment>', `#include <color_fragment>
      float a=atan(barrelPoint.x,barrelPoint.z),y=barrelPoint.y;
      float wave=a*148.+1.3*sin(y*12.+a*26.)+.52*cos(21.*y+45.*a);
      float grain=.081*sin(wave)+.061*cos(2.*wave+y)+.032*cos(5.*wave);
      float pores=1.-smoothstep(.45,2.65,fwidth(wave));
      float seam=abs(fract(a*4.77464829)-.5);
      float shade=0.;
      for (int j=0;j<10;j++) {
        vec3 d=barrelPoint-stavePads[j];
        shade+=1.-smoothstep(.00007,.00125,dot(d,d));
      }
      diffuseColor.rgb*=1.+pores*(grain-.27*smoothstep(.423,.48,seam));
      diffuseColor.rgb*=1.-.31*min(1.15,shade);
      `);
  };
  return pads;
}

// The existing cooper solver rolls each palm against the sampled stave.
// Finish the movement by laying the fingertips on the same curved timber,
// yielding at the knuckle as the cask radius changes under the hand.
export function feelStaves(worker) {
  const barrel=worker.targets[0].parent;
  const distanceToWood=staveDistance(barrel),pads=oakFinish(barrel);
  const {sides,bones}=worker.rig;
  const hand=new T.Matrix4(),frame=new T.Matrix4(),pad=new T.Vector3();
  const gaze=worker.staveFocus=new T.Vector3();
  const radii=[.0101,.0104,.0097,.0083];
  return t=>{
    frame.copy(barrel.matrixWorld).invert();
    const look=.5+.5*Math.tanh(2.1*Math.sin(1.34*t+.57));
    for(const [i,{s,fingers}] of sides.entries()) {
      const force=.5+.5*Math.cos(1.34*t+.7*i);
      worker.hands[i].updateWorldMatrix(true,false);
      hand.multiplyMatrices(frame,worker.hands[i].matrixWorld);
      const glide=-s*Math.sin(1.34*t+.7*i);
      for(let d=0;d<5;d++) {
        const [a,b,c]=fingers[d],root=bones[a],mid=bones[b],end=bones[c];
        const thumb=d===4;
        const load=.5+.5*Math.cos(1.34*t+.7*i-.16*d);
        // Arch the palm over the barrel. Stagger the return of the lighter
        // digits while the bending thumb braces the hand against the grain.
        const clearance=thumb ? .00775+.001*(1-force) :
          .557*radii[d]+.00027+.00084*(1-load)+(d===3?.0016:0);
        let open=-.5,closed=.55;
        let roll=0;
        if(thumb) {
          mid.rotation.set(.167,-s*.18,-s*.031);
          end.rotation.set(.123+.046*force,-s*.05,-s*.112);
        } else {
          mid.rotation.z=-s*(.234+.041*d+.113*(1-load));
          end.rotation.z=-s*(.115+.019*d+.058*(1-load));
        }
        for(let k=0;k<(thumb?2:10);k++) {
          const curl=(open+closed)*.5;
          if(thumb) root.rotation.set(.262+.185*glide+.56*roll,-s*(.23+.082*glide),-s*(.31+.75*roll));
          else root.rotation.set((d-1.5)*.011,0,-s*curl);
          pad.copy(end.position).multiplyScalar(thumb?.60:.54).applyQuaternion(end.quaternion).add(end.position)
            .applyQuaternion(mid.quaternion).add(mid.position)
            .applyQuaternion(root.quaternion).add(root.position).applyMatrix4(hand);
          const distance=distanceToWood(pad)*barrel.scale.x/worker.g.scale.y;
          // The opposed thumb moves tangentially to the staves. Roll
          // through the pad as it meets a hoop, without snapping across
          // the two possible angles on either side of closest approach.
          if(thumb) roll=.132*Math.tanh((distance-clearance)*245);
          else if(distance<clearance) closed=curl;
          else open=curl;
        }
        pads[i*5+d].copy(pad);
        if(d===1) {
          barrel.localToWorld(pad);
          if(i) gaze.lerp(pad,look);
          else gaze.copy(pad);
        }
      }
    }
  };
}

// Fingers have unequal lengths. Fit three bends individually around the
// 38 mm pole. The opposed thumb crosses the shaft from the wrist side.
const graspAngles=[[.725,.904,.748],[.725,1.013,.771],[.741,.918,.763],[.761,.637,.666]];
export function closeGrip({bones,sides},load) {
  for(const {fingers,s} of sides){
    const force=.017*(1-load);
    for(let d=0;d<4;d++) {
      const [a,b,c]=fingers[d],bend=graspAngles[d];
      bones[a].rotation.set(0,0,-s*(bend[0]-force));
      bones[b].rotation.z=-s*(bend[1]-force);
      bones[c].rotation.z=-s*(bend[2]-2*force);
    }
    const [base,mid,tip]=fingers[4];
    bones[base].rotation.set(.147,-s*.629,-s*(.639+force));
    bones[mid].rotation.set(.425,-s*.39,-s*.029);
    bones[tip].rotation.set(.377,-s*.305,-s*.082);
  }
}

// A 74 mm diameter loom is too thick for the fingers. Turn down the
// inboard end of each oar and keep the original blade and lock pivot.
// Clone the geometry because the cutters in the world share one mould.
function turnHandle(worker,grip,s) {
  const oar=grip.parent.children[0],geo=oar.geometry.clone();
  const p=geo.attributes.position,scale=worker.g.scale.y;
  const radius=.019*scale;
  for(let j=0;j<p.count;j++) if(p.getZ(j)*s>.154) {
    const x=p.getX(j),y=p.getY(j);
    const r=radius/Math.max(.0001,Math.hypot(x,y));
    p.setXYZ(j,x*r,y*r,s*(Math.abs(p.getZ(j))>.2?.285:.196));
  }
  // Extend the loom outboard by 16 cm. The submerged timber is darker
  // than the dry shaft even on the recovery.
  const colors=geo.attributes.color;
  for(let j=0;j<p.count;j++) if(p.getZ(j)*s<-.30) {
    p.setZ(j,p.getZ(j)-s*.16);
    const hue=-s*p.getZ(j)>.88?.65:.91;
    colors.setXYZ(j,colors.getX(j)*hue,colors.getY(j)*hue,colors.getZ(j)*hue);
  }
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  oar.geometry=geo;
  grip.userData.orientPalm=true;
  grip.position.z=s*.24;
  const leather=new T.MeshStandardMaterial({color:0x56352b,roughness:.53});
  leather.userData.surfaceDetail={kind:'leather'};
  for(const edge of [.2,.281]){
    const collar=new T.Mesh(new T.CylinderGeometry(radius+.001,radius+.001,.006,24),leather);
    collar.rotation.x=Math.PI*.5;
    collar.position.z=s*edge;
    grip.parent.add(collar);
  }
}

export function rowBoat(worker) {
  const {rig,grasp}=worker,{bones,sides}=rig;
  for(const [i,side] of sides.entries()) {
    turnHandle(worker,worker.targets[i],side.s);
    worker.palms[i].position.set(-side.s*.036,-.078,.007);
  }
  scull(worker);
  const axis=new T.Vector3(),across=new T.Vector3(),forward=new T.Vector3(),delta=new T.Vector3();
  const fore=new T.Quaternion(),world=new T.Quaternion(),roll=new T.Quaternion();
  worker.grasp=targets=>{
    // The handles follow an arc in the oarlocks. Roll the palms on the
    // shaft as it dips, leads the pull and feathers on the return.
    const {pull,dip,load}=worker.stroke;
    const pitch=.26+.246*pull+.138*pull*pull-.306*dip-.062*pull*dip;
    for(const [i,g] of targets.entries()) {
      g.rotation.set(0,i?0:Math.PI,Math.PI*.5-pitch,'ZYX');
    }
    grasp(targets);
    for(const side of sides) {
      const arm=bones[side.arm],elbow=bones[side.elbow],wrist=bones[side.hand];
      // Rotate the elbow about the shoulder-to-wrist line to keep the
      // forearm perpendicular to the handle. Neither joint endpoint nor
      // the hand's orientation on the handle moves under this rotation.
      fore.multiplyQuaternions(arm.quaternion,elbow.quaternion);
      world.multiplyQuaternions(fore,wrist.quaternion);
      axis.copy(wrist.position).applyQuaternion(elbow.quaternion)
        .add(elbow.position).applyQuaternion(arm.quaternion).normalize();
      across.set(0,0,1).applyQuaternion(world);
      forward.set(0,-1,0).applyQuaternion(fore);
      const rate=delta.crossVectors(axis,forward).dot(across);
      // Leave pronation headroom as the hands travel out on recovery.
      const turn=-forward.dot(across)*rate/(.09+.082*(1-dip)*Math.max(0,-pull)+rate*rate);
      arm.quaternion.premultiply(roll.setFromAxisAngle(axis,turn));
      wrist.quaternion.copy(fore.premultiply(roll)).invert().multiply(world);
    }
    // Keep the opposing thumb on the grip even when the four fingers
    // release some pressure to roll the shaft on the return stroke.
    closeGrip(rig,.17+.54*load);
    // Bring the thumb pad around the loom. At full pressure the old
    // opposition buried the web in the wood on the high-detail skin.
    for(const {fingers,s} of sides) {
      const thumb=bones[fingers[4][0]].rotation;
      thumb.x=0;
      thumb.y+=s*.08;
      thumb.z+=s*.017;
    }
    rig.update();
  };
}

// Fit the trousers once in the seated pose. Blending the pelvis and
// thigh rotations preserves volume in the high-detail skin, but pushes
// the underside through the thwart. Compress just the contact patch and
// carry it with the adjacent thigh as the back swings over the hips.
export function fitSeat({g,rig,tiers}) {
  const body=tiers[0][0],geometry=body.geometry;
  const {position,skinIndex,skinWeight,tissue}=geometry.attributes;
  const seat=(.3075-g.position.y)/g.scale.y;
  const point=new T.Vector3();
  g.updateWorldMatrix(true,true);
  rig.palette();
  for(let i=0;i<position.count;i++) {
    if(tissue.getX(i)!==1 || position.getY(i)<.68 || position.getY(i)>.95)continue;
    skinPoint(body,i,point);
    const height=point.y-seat;
    if(height>.012)continue;
    // Spread the load over a rounded patch. Leave a millimetre under
    // the sitting bones for the small roll from one side to the other.
    point.y=seat+.001+.011*T.MathUtils.smoothstep(height,-.030,.012);
    const {thigh}=rig.sides[Number(point.x>0)];
    rig.bones[thigh].worldToLocal(body.localToWorld(point)).add(rig.bind[thigh]);
    position.setXYZ(i,point.x,point.y,point.z);
    skinIndex.setXYZW(i,thigh,0,0,0);
    skinWeight.setXYZW(i,1,0,0,0);
    for(const shape of geometry.morphAttributes.position) shape.setXYZ(i,0,0,0);
  }
}
