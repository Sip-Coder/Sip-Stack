import {cornealLight, cornealSetup} from './corneal-light.js';
import * as T from 'three';

// Use eye-space centimetres on the existing moving opening. This keeps the
// iris circular under a half-closed lid and lets the camera resolve the
// pupil, limbus, tear line and catchlight beyond the vertex resolution.
export function cornea(mesh,rest,head,irises,skullFrame) {
  const eye=new T.BufferAttribute(new Float32Array(mesh.geometry.attributes.position.count*3),3);
  for(const {from,to,x} of irises) for(let k=from;k<to;k+=3) {
    const column=from+(k-from)%(41*3);
    const seam=T.MathUtils.lerp(rest[column+1],rest[column+1+41*3*16],.245)-head;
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
    m.customProgramCacheKey=()=> 'studio-cornea-v4';
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{irisInk:{value:irises[0].ink},eyeLook:{value:gaze}});
    shader.vertexShader='attribute vec3 eyeOpening,locks; varying vec3 vOpening,campusLock;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvOpening=eyeOpening;campusLock=locks;');
    cornealSetup(shader,{
      uniforms:'uniform vec3 eyeLook;',
      xy:'(vec2(eyeOpening.x,mix(eyeOpening.y,eyeOpening.z,eyeLook.z))-.41*eyeLook.xy)/.78',
      basis:skullFrame
    });
    shader.fragmentShader='#define LAB_CAMPUS_HAIR\nvarying vec3 vOpening,campusLock; uniform vec3 irisInk, eyeLook;\n'+shader.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        if(campusLock.z>.5) {
          float v=(campusLock.z-.6)*2.5;
          float a=atan(campusLock.y,campusLock.x+.00001);
          float t=26.*a+2.41*sin(7.*a+4.*v)+1.73*sin(16.*v);
          float detail=1.-smoothstep(.58,3.1,fwidth(t));
          float fibres=.26*sin(t)+.151*cos(1.68*t+6.*v);
          float sheen=sin(9.*a+sin(10.*v))*(1.-smoothstep(.083,.294,fwidth(a)));
          diffuseColor.rgb*=.82+.25*sin(3.14*v)+.19*sheen+detail*fibres;
        }
        if(campusLock.z>.2001&&campusLock.z<.21) {
          vec2 cheek=12.*campusLock.xy;
          float u=cheek.x*(1.-.037*cheek.y)+.052*sin(7.31*cheek.y+5.*cheek.x);
          float hair=33.*u+1.9*sin(11.*u+3.*cheek.y);
          float density=clamp((campusLock.z-.2)*125.,0.,1.);
          float knots=.5-.5*cos(23.*u+11.*cheek.y);
          float fuzz=(1.-smoothstep(1.04,3.55,fwidth(hair)))*density;
          diffuseColor.rgb*=1.+fuzz*(.28*sin(hair)+.31*cos(1.46*hair))*knots;
        }
        float moisture=0.;
        if (dot(abs(vOpening),vec3(1.))>0.) {
          float lid=eyeLook.z;
          vec2 p=refractIris(vec2(vOpening.x,mix(vOpening.y,vOpening.z,lid))-eyeLook.xy);
          float d=length(p), a=atan(p.y,p.x+.00001);
          float aa=clamp(.62*fwidth(d),.009,.12);
          float pupil=smoothstep(.262-aa,.262+aa,d);
          float sclera=smoothstep(.594-aa,.603+aa,d);
          float edge=smoothstep(.46,.60,d);
          float fibre=sin(41.*a+2.3*sin(d*21.))+sin(73.*a+sin(a*31.)+4.*d);
          float rays=mix(.095,0.,smoothstep(.01,.045,aa))*fibre;
          float low=1.-smoothstep(-.4,.45,p.y);
          vec3 colour=irisInk*(.62+.92*low+rays)*(1.-.88*edge);
          colour+=vec3(.034,.015,.003)*exp(-120.*(d-.33)*(d-.33));
          colour=mix(colour,vec3(.028,.026,.032),smoothstep(.78,1.02,d)*.92);
          vec3 iris=mix(vec3(.004,.002,.003),colour,pupil);
          float corner=smoothstep(.76,1.54,abs(vOpening.x));
          vec3 white=mix(vec3(.55,.51,.465),vec3(.31,.18,.14),corner);
          float shade=1.-.38*smoothstep(.32,.94,campusLock.y);
          float occlude=mix(.70,1.,smoothstep(.18,.62,campusLock.y));
          diffuseColor.rgb=mix(iris,white,sclera)*shade*occlude*(1.-.97*lid);
          float film=1.-smoothstep(.015,.085+aa,abs(campusLock.y-.083));
          moisture=low*pupil*.017*(1.-sclera)+film*.078*(1.-corner);
          moisture*=1.-lid;
        }`)
      .replace('#include <opaque_fragment>', 'outgoingLight+=vec3(.93,.98,1.)*moisture;\n#include <opaque_fragment>');
    cornealLight(shader,{
      uniforms:'uniform vec3 eyeLook;',
      xy:'(vec2(eyeOpening.x,mix(eyeOpening.y,eyeOpening.z,eyeLook.z))-.41*eyeLook.xy)/.78',
      mask:'float(dot(abs(vOpening),vec3(1.))>0.)*(1.-eyeLook.z)*(1.-smoothstep(.53,.86,length(vec2(vOpening.x,mix(vOpening.y,vOpening.z,eyeLook.z))-eyeLook.xy)))',
      basis:skullFrame
    });
  };
  return gaze;
}
