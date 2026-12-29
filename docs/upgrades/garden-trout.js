// The same salmonid section builder used in the campus river. A single
// gradient follows the scales from dorsal olive to the pink lateral line.
// This removes the raised second hull of the low-distance school model.
import * as T from 'three';
import {fishShape} from '../campus/river-fish.js';
import {ease,lerp} from './garden-shapes.js';
const {sin,cos,abs,sign}=Math;

export function troutPortrait(root) {
  const g=fishShape(T,false);
  const {position:p,color,flutter}=g.attributes;
  p.setUsage(T.DynamicDrawUsage);
  const bind=p.array.slice(),tone=new T.Color();
  const olive=new T.Color('#54613e'),rose=new T.Color('#cf797d');
  const edge=new T.Color('#a8986f');
  // Replace the distance model's raised spot beads with pigmentation.
  const flank=new Float32Array(p.count),beads=new Set();
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    tone.fromBufferAttribute(color,i);
    // The continuous body comes before the first pectoral and tail fan.
    if(tone.getHex()===0x1d2831 && x<.25)beads.add(i);
    if(i<34*20) {
      const stripe=1-ease(abs(y-.011+.009*sin(x*6)),.005,.032);
      tone.setHex(0xe5dcc6).lerp(olive,ease(y,-.028,.073));
      tone.lerp(rose,.84*stripe*ease(x,-.41,-.27)*(1-ease(x,.291,.46)));
      flank[i]=1;
    } else if(flutter.getX(i)||tone.g>tone.r)tone.lerp(edge,.78);
    color.setXYZ(i,tone.r,tone.g,tone.b);
  }
  g.setIndex(Array.from(g.index.array).filter(i=>!beads.has(i)));
  g.setAttribute('flank',new T.BufferAttribute(flank,1));
  g.setAttribute('troutRest',new T.BufferAttribute(bind,3));
  const mat=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.36,clearcoat:.29,metalness:.14,side:T.DoubleSide});
  mat.onBeforeCompile=s=>{
    s.vertexShader='attribute float flank; attribute vec3 troutRest; varying vec3 scaleMark;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nscaleMark=vec3(troutRest.xy,flank);');
    s.fragmentShader='varying vec3 scaleMark;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(scaleMark.z>.5) {
        vec2 p=scaleMark.xy*vec2(83.,101.);
        p.x+=.5*mod(floor(p.y),2.);
        float grain=1.-smoothstep(.27,.73,fwidth(p.x));
        diffuseColor.rgb*=1.-.17*grain*smoothstep(.28,.5,length(fract(p)-.5));
        vec2 key=scaleMark.xy*vec2(29.,37.);
        vec2 seed=fract(sin(mat2(61.7,32.3,57.1,96.3)*floor(key))*17413.);
        float spot=length(fract(key)-.34-.32*seed);
        diffuseColor.rgb*=1.-.83*smoothstep(-.02,.053,scaleMark.y)*step(.38,seed.x)*(1.-smoothstep(.099,.207,spot));
      }`);
  };
  const fish=new T.Mesh(g,mat);fish.name='Trout';root.add(fish);
  fish.scale.setScalar(.296/1.143);
  // Integrate tangent directions from the snout to the tail. Increasing
  // the beat must not increase body length. Offset each cross-section
  // along its own normal, including the gill covers and the fin roots.
  const n=228, step=1.15/n;
  const spine=()=>new Float32Array(n+1);
  const xs=spine(),zs=spine(),s=spine(),c=spine();
  xs[0]=.516;
  return t=>{
    const phase=6.14*t+.33*sin(1.62*t),turn=sin(1.28*t);
    const breath=.5+.5*sin(3.17*t);
    fish.rotation.set(.156*turn,-.76-.25*turn,.061*sin(1.28*t-.45),'YXZ');
    for(let j=0;j<=n;j++) {
      const f=j/n;
      const angle=f*f*.745*sin(phase-5.16*f)+.116*turn*f;
      s[j]=sin(angle);c[j]=cos(angle);
      if(!j)continue;
      xs[j]=xs[j-1]-step*c[j];zs[j]=zs[j-1]-step*s[j];
    }
    for(let i=0;i<p.count;i++){
      const x=bind[i*3], y=bind[i*3+1], z=bind[i*3+2];
      const j=(.516-x)/step,k=Math.floor(j),mix=j-k;
      const X=lerp(xs[k],xs[k+1],mix),Z=lerp(zs[k],zs[k+1],mix);
      const sk=lerp(s[k],s[k+1],mix),ck=lerp(c[k],c[k+1],mix);
      const gill=ease(abs(z),.041,.066)*(1-ease(abs(x-.305),.016,.062));
      const fin=flutter.getX(i);
      const flex=fin*ease(abs(z),.066,.176);
      const row=phase*.49+sign(z)*.53;
      const ray=abs(z)-.061, sweep=flex*(.31*sin(row)+.37*turn*sign(z));
      const depth=z*(1+.056*gill*breath)+sign(z)*ray*(cos(sweep)-1);
      const jaw=ease(x,.432,.5)*(1-ease(y,-.027,-.008));
      p.setXYZ(i,X-sk*depth, y+ray*sin(sweep)-jaw*.009*breath,Z+ck*depth);
    }
    p.needsUpdate=true;g.computeVertexNormals();
  };
}
