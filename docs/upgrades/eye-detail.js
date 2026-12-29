import * as T from 'three';

// Use eye-space centimetres on the existing moving opening. This keeps the
// iris circular under a half-closed lid and lets the camera resolve the
// pupil, limbus, tear line and catchlight beyond the vertex resolution.
export function cornea(mesh,rest,head,irises) {
  const eye=new T.BufferAttribute(new Float32Array(mesh.geometry.attributes.position.count*3),3);
  for(const {from,to,x} of irises) for(let k=from;k<to;k+=3) {
    const offset=(rest[k]-x)/1.5;
    const seam=-.177+.17*offset*offset+.042*offset*Math.sign(rest[k]);
    eye.setXYZ(k/3,rest[k]-x,rest[k+1]-head,seam);
  }
  mesh.geometry.setAttribute('eyeOpening',eye);
  // Frame the corners of both openings. The eye centres would pull
  // the camera down on every blink, especially during a close-up.
  const eyes=new T.Vector3();
  const p=mesh.geometry.attributes.position;
  mesh.userData.eyeLine=out=>{
    out.set(0,0,0);
    for(const {from,to} of irises) {
      out.add(eyes.fromBufferAttribute(p,from/3));
      out.add(eyes.fromBufferAttribute(p,to/3-1));
    }
    return out.multiplyScalar(.25).applyMatrix4(mesh.matrixWorld);
  };
  const gaze=new T.Vector3();
  const m=mesh.material;
  m.customProgramCacheKey=()=> 'studio-cornea-v1';
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{irisInk:{value:irises[0].ink},eyeLook:{value:gaze}});
    shader.vertexShader='attribute vec3 eyeOpening; varying vec3 vOpening;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvOpening=eyeOpening;');
    shader.fragmentShader='varying vec3 vOpening; uniform vec3 irisInk, eyeLook;\n'+shader.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float moisture=0.;
        if (dot(abs(vOpening),vec3(1.))>0.) {
          float lid=eyeLook.z;
          vec2 p=vec2(vOpening.x,mix(vOpening.y,vOpening.z,lid))-eyeLook.xy;
          float d=length(p), a=atan(p.y,p.x+.00001);
          float aa=clamp(.62*fwidth(d),.009,.12);
          float pupil=smoothstep(.241-aa,.241+aa,d);
          float sclera=smoothstep(.561-aa,.57+aa,d);
          float edge=smoothstep(.453,.558,d);
          float fibre=sin(41.*a+2.3*sin(d*21.))+sin(73.*a+sin(a*31.)+4.*d);
          float rays=mix(.095,0.,smoothstep(.01,.045,aa))*fibre;
          float low=1.-smoothstep(-.4,.45,p.y);
          vec3 colour=irisInk*(.62+.92*low+rays)*(1.-.79*edge);
          colour+=vec3(.034,.015,.003)*exp(-120.*(d-.33)*(d-.33));
          vec3 iris=mix(vec3(.004,.002,.003),colour,pupil);
          float corner=smoothstep(.76,1.54,abs(vOpening.x));
          vec3 white=mix(vec3(.55,.51,.465),vec3(.31,.18,.14),corner);
          float shade=1.-.55*smoothstep(.07,.54,vOpening.y);
          diffuseColor.rgb=mix(iris,white,sclera)*shade*(1.-.97*lid);
          vec2 glint=p-vec2(-.159,.155);
          moisture=(.46*exp(-dot(glint,glint)/(.002+.69*aa*aa))+
            .031*exp(-53.*dot(glint,glint))+.012*low*pupil)*(1.-sclera)*(1.-lid);
        }`)
      .replace('#include <opaque_fragment>', 'outgoingLight+=vec3(.93,.98,1.)*moisture;\n#include <opaque_fragment>');
  };
  return gaze;
}
