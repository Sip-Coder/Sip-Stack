import {margin} from './explorer-lashes.js';
import {cornealLight, cornealSetup} from './corneal-light.js';
import {profile} from './explorer-profile.js';
import * as T from 'three';

// Sippy's authored eye is a ten-sided ellipsoid. Preserve the eye frame,
// gaze control and lash anchors, and resolve the dome under a moving lid.
export function roundEyes(face,watch) {
  let focus=0;
  const direction=new T.Vector3(), origin=new T.Vector3();
  const frame=new T.Quaternion(), orientation=new T.Matrix4();
  const skin=face.getObjectByName('sippy-face-sculpt').geometry;
  const shell=profile(skin.attributes.position,skin.index,skin.index.count,skin.attributes.normal);
  for(const socket of face.children) {
    const dome=socket.children.find(m=>m.material?.userData.blueprintId==='sclera');
    if(!dome)continue;
    const lids=socket.children.filter(m=>m.morphTargetInfluences?.length===3);
    const side=Math.sign(socket.position.x);
    socket.updateMatrix();
    dome.geometry=new T.SphereGeometry(1,56,36).scale(.0196,.0162,.0084);
    // The controller poses the watch after it has set the face cue.
    // Read the final transforms before drawing. Both pupils look at the
    // same dial from separate origins, independent of camera angle.
    const fixation=new T.Vector2();
    const original=dome.material;
    const m=dome.material=original.clone();
    m.customProgramCacheKey=()=> 'studio-hazel-v4';
    m.onBeforeCompile=shader=>{
      original.onBeforeCompile(shader);
      const gaze=shader.uniforms.eyeGaze.value;
      shader.uniforms.eyeGaze={get value(){
        if(!focus)return gaze;
        frame.setFromRotationMatrix(orientation.extractRotation(face.matrixWorld)).invert();
        direction.setFromMatrixPosition(watch.matrixWorld)
          .sub(origin.setFromMatrixPosition(socket.matrixWorld))
          .normalize().applyQuaternion(frame);
        return fixation.set(T.MathUtils.clamp(direction.x,-.38,.38)*.0196,
          T.MathUtils.clamp(direction.y,-.38,.38)*.0162).lerp(gaze,1-focus);
      }};
      shader.uniforms.lidPose={value:lids[0].morphTargetInfluences};
      shader.uniforms.eyeSide={value:side};
      cornealSetup(shader,{
        uniforms:'uniform vec2 eyeGaze;',
        xy:'(position.xy-.42*eyeGaze-vec2(0.,.0009))/.0146'
      });
      // Drop the two fixed white spots from the authored iris.
      shader.fragmentShader=shader.fragmentShader.replace(
        'diffuseColor.rgb=mix(diffuseColor.rgb,glintTint,min(c,1.));','');
      // Keep the iris round after the authored axis scales. The hazel
      // reaches the lid at rest while the corners stay open on a glance.
      shader.fragmentShader=shader.fragmentShader.replace(
        'vec2 p=(eyePoint-eyeGaze-vec2(0.,.0009))/vec2(.0102,.0111);',
        'vec2 p=refractIris((eyePoint-eyeGaze-vec2(0.,.0009))/vec2(.00945,.01025));');
      shader.fragmentShader='uniform float lidPose[3],eyeSide;\n'+shader.fragmentShader
        .replace(
        '#include <alphatest_fragment>',`
        float shut=(lidPose[0]+2.*lidPose[1]+3.*lidPose[2])/3.;
        float u=clamp(eyePoint.x/.02,-1.,1.);
        float tilt=.055*eyeSide*u;
        float cap=sqrt(max(.001,1.-u*u));
        float top=cap*(.61-.71*shut+tilt);
        float bottom=cap*(-.55+.45*shut+tilt);
        float h=eyePoint.y/.0168;
        float shade=exp(-max(0.,top-h)*4.);
        float duct=(1.-smoothstep(-.99,-.60,u*eyeSide))*(1.-smoothstep(.02,.24,abs(h)));
        float rim=exp(-abs(h-bottom)*39.);
        float lidWet=exp(-abs(h-bottom)*62.)*(1.-shut);
        float corner=smoothstep(.58,.94,abs(u));
        float rayPhase=51.*a+1.7*sin(a*21.)+r*11.;
        float clarity=1.-smoothstep(.75,3.3,fwidth(rayPhase));
        float detail=.23*sin(rayPhase)+.12*sin(rayPhase*1.72+2.7*r);
        float ring=smoothstep(.48,.60,r)*(1.-smoothstep(.78,.99,r));
        float limbus=smoothstep(.74,.99,r);
        diffuseColor.rgb+=ring*irisTint*(.33-.26*p.y+detail*clarity);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.024,.028),limbus*.55);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.91,.88),smoothstep(.98,1.12,r)*.72);
        diffuseColor.rgb*=1.-.24*shade-.08*rim;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.22,.18),.28*corner*corner);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.28,.23),duct*.42);
        diffuseColor.rgb+=vec3(.135,.112,.092)*rim*(1.-shut);
        diffuseColor.rgb+=vec3(.18,.16,.14)*lidWet*.55;
        #include <alphatest_fragment>`);
      cornealLight(shader,{
        uniforms:'uniform vec2 eyeGaze;',
        xy:'(position.xy-.42*eyeGaze-vec2(0.,.0009))/.0146',
        mask:'(1.-smoothstep(.88,1.34,r))*(1.-shut)'
      });
      // Face framing shrinks the eye, and the shared highlight fades with
      // pixel size. Keep a compact catch on the upper iris at that distance.
      shader.fragmentShader=shader.fragmentShader.replace(
        '#include <opaque_fragment>',`
        {
          float catchShut=(lidPose[0]+2.*lidPose[1]+3.*lidPose[2])/3.;
          vec3 catchN=normalize(lensNormal);
          float catchD=max(0.,1.-dot(catchN,normalize(vec3(-.18,.28,1.))));
          outgoingLight+=vec3(1.,.985,.95)*exp(-catchD/.0075)*.92*(1.-catchShut);
        }
        #include <opaque_fragment>`);
    };
    for(const [j,lid] of lids.entries()) {
      lid.geometry=cover(side,j===0);
      soften(lid.geometry,socket.matrix,shell);
      margin(lid,side,j===0);
      lid.material=lid.material.map(mat=>{
        const copy=mat.clone();
        copy.vertexColors=true;
        return copy;
      });
    }
  }
  return amount=>{focus=amount;};
}

// Interpolate in angle around the eyeball. Linear height steps sink
// through the corneal dome near a closed lid. Each keyed shape needs
// the same topology as its neighbours for the existing blink weights.
function cover(side,upper) {
  const cols=56,rows=12,stride=cols+1;
  const g=new T.BufferGeometry(), index=[],colors=[];
  const a=new T.Vector3(), b=new T.Vector3();
  function sample(shut) {
    const positions=[],normals=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const angle=(i/cols-.5)*Math.PI;
      const x=Math.sin(angle),r=Math.cos(angle);
      const seam=(upper?.61-.71*shut:-.55+.45*shut)+.055*side*x;
      const edge=Math.asin(seam), end=upper?Math.PI*.5:-Math.PI*.5;
      const strip=upper?.062:-.038;
      const t=j===0?edge:T.MathUtils.lerp(edge+strip,end,(j-1)/(rows-1));
      const y=r*Math.sin(t),z=r*Math.cos(t);
      positions.push(.020*x,.0168*y,.00038+.0091*z);
      // Let the normal turn into the brow and cheek near the outer rim.
      a.set(x/.02,y/.0168,z/.0091).normalize();
      b.set(.26*x,.26*y,1).normalize();
      const weight=T.MathUtils.smoothstep(j,1,rows);
      a.lerp(b,weight*.92).normalize();
      normals.push(a.x,a.y,a.z);
      if(!shut){
        const tint=r*(j===0?.72:.32*Math.exp(-.46*(j-1)));
        colors.push(1-.18*tint,1-.61*tint,1-.55*tint);
        if(i<cols&&j<rows){
          const k=j*stride+i;
          if(upper)index.push(k,k+1,k+stride,k+1,k+stride+1,k+stride);
          else index.push(k,k+stride,k+1,k+1,k+stride,k+stride+1);
        }
      }
    }
    return [positions,normals].map(p=>new T.Float32BufferAttribute(p,3));
  }
  const [base,n]=sample(0), targets=[1/3,2/3,1].map(sample);
  g.setAttribute('position',base);
  g.setAttribute('normal',n);
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.morphAttributes.position=targets.map(t=>t[0]);
  g.morphAttributes.normal=targets.map(t=>t[1]);
  g.setIndex(index);
  g.addGroup(0,cols*6,0);
  g.addGroup(cols*6,index.length-cols*6,1);
  return g;
}

function soften(g,matrix,shell) {
  const local=new T.Matrix3().setFromMatrix4(matrix).transpose();
  const pt=new T.Vector3(),out=pt.clone(),nm=pt.clone();
  const positions=[g.attributes.position,...g.morphAttributes.position];
  const normals=[g.attributes.normal,...g.morphAttributes.normal];
  for(const [k,p] of positions.entries())for(let i=0;i<p.count;i++){
    pt.fromBufferAttribute(p,i).applyMatrix4(matrix);
    const dz=pt.z-shell(pt.x,pt.y,out);
    if(dz>.0049)continue;
    out.applyMatrix3(local).normalize();
    const w=1-T.MathUtils.smoothstep(dz,0,.0049);
    nm.fromBufferAttribute(normals[k],i).lerp(out,w).normalize();
    normals[k].setXYZ(i,nm.x,nm.y,nm.z);
  }
}
