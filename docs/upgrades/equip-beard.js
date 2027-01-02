import {fitMandible} from './mandible.js';
import * as T from 'three';

// Wrap the grooming around the actual jaw, including its speech motion.
// A separate chin shell and straight moustache rods can float as the lips
// open. The replacement grows from the moving cheek and chin triangles.
export function groomJaw(root, headIndex, first) {
  const {index,attributes:{position:p,normal,color,skinIndex:j,skinWeight:w}}=root.geometry;
  let start=first+771;
  while (start<p.count && j.getX(start)===headIndex && p.getY(start)>.019) start++;
  if (start===p.count || j.getX(start)!==headIndex) return;
  // The 80-point chin piece plus four ten-point cords all precede the eyes.
  if (p.getY(start)!==Math.fround(.015) || j.getX(start+119)!==headIndex) return;
  const hair=new T.Color().fromBufferAttribute(color,start);
  const meshIndices=[];
  for (let i=0;i<index.count;i+=3) {
    const a=index.getX(i);
    if (a>=start && a<start+120) {
      index.setX(i+1,a);
      index.setX(i+2,a);
    } else if (a>=first && a<first+456) {
      const b=index.getX(i+1),c=index.getX(i+2);
      if (Math.min(p.getY(a),p.getY(b),p.getY(c))<.121)
        meshIndices.push(a-first,b-first,c-first);
    }
  }
  const geo=new T.BufferGeometry(), pos=[], roots=[], joints=[], weights=[], normals=[];
  const growth=new T.Vector3(), vertex=new T.Vector3();
  for (let i=first;i<first+456;i++) {
    vertex.fromBufferAttribute(p,i);
    roots.push(...vertex.toArray());
    const chin=1-T.MathUtils.smoothstep(vertex.y,.031,.067);
    fitMandible(vertex.multiplyScalar(1000),'equip').multiplyScalar(.001);
    const length=.0022+.0024*chin+.0016*T.MathUtils.smoothstep(Math.abs(vertex.z),.018,.044)*chin;
    growth.fromBufferAttribute(normal,i).normalize();
    normals.push(...growth.toArray());
    vertex.addScaledVector(growth,length);
    // Carry the short beard around the angle, easing into the chin.
    const corner=T.MathUtils.smoothstep(Math.abs(vertex.x),.012,.033);
    const rear=1-T.MathUtils.smoothstep(vertex.y,.041,.076);
    vertex.y-=.0004*chin+.010*corner*rear*Math.exp(-((vertex.z-.008)**2)/.00046);
    pos.push(...vertex.toArray());
    joints.push(j.getX(i),j.getY(i),0,0);
    weights.push(w.getX(i),w.getY(i),0,0);
  }
  const position=new T.Float32BufferAttribute(pos,3);
  geo.setAttribute('position',position);
  geo.setAttribute('follicle',new T.Float32BufferAttribute(roots,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geo.setAttribute('skinIndex',new T.Uint8BufferAttribute(joints,4));
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  geo.setIndex(meshIndices);

  const mat=new T.MeshStandardMaterial({color:hair,side:T.FrontSide,roughness:.81,transparent:true,depthWrite:false});
  mat.customProgramCacheKey=()=> 'equip-groom-v5';
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 follicle; varying vec3 growth;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\ngrowth=follicle*1000.;');
    shader.fragmentShader='varying vec3 growth;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float x=abs(growth.x), y=growth.y, z=growth.z;
      float trim=50.+6.13*exp(-.008*x*x)+37.*smoothstep(13.,72.,x)+15.*smoothstep(57.,74.,x);
      float jaw=min(trim-y,z+min(13.,(65.-y)*.54+11.));
      // Along the upper lip the hair parts below the nose and turns
      // down into the cheek. Follow the two corners of the smile, leaving
      // the vermilion and the skin immediately beneath the lip clear.
      float rise=.41*sin(growth.x*.27+.17);
      float contour=y-80.5+.049*x+.0101*x*x-rise;
      float lip=4.65-abs(contour)-1.78*exp(-.081*x*x)-1.65*smoothstep(18.,30.,x);
      float sweep=min(min(lip,30.-x),z-72.);
      float corner=clamp((78.-y)/25.,0.,1.);
      float wing=4.35+2.15*corner-abs(x-(21.4+10.5*corner-.45*sin(y*.21)+rise));
      wing=min(min(wing,78.-y),min(y-48.,z-63.));
      float joinLip=max(0.,1.-abs(wing-sweep)/4.);
      float arch=max(wing,sweep)+joinLip*joinLip;
      float joinCheek=max(0.,1.-abs(jaw-arch)/6.);
      float distanceToEdge=max(jaw,arch)+1.5*joinCheek*joinCheek;
      // Short guard hairs share a sweep at the lip, then turn down
      // towards the jaw. Desaturate a few longer strands over the chin.
      float lipFlow=1.-smoothstep(20.,35.,x);
      float turn=lipFlow*smoothstep(60.,77.,y)*smoothstep(60.,80.,z);
      // One angular coordinate around the jaw avoids a reversal where
      // a front-facing grain would meet a separate profile texture.
      float side=62.*atan(x,z+14.)+1.7*sin(.078*y+.024*x)+.22*sin(.19*y+.27*x);
      float tangent=mix(side,.71*x+.76*y+.8*sin(x*.23),turn);
      float aa=fwidth(tangent);
      float tuft=sin(tangent*2.7+1.77*sin(1.94*tangent+.057*y))+.45*cos(tangent*5.12);
      float fine=fract(sin(dot(floor(vec2(tangent,y*.30)*2.4),vec2(12.9898,78.233)))*43758.54)-.5;
      // Taper the strokes across the outer eighth of the beard.
      // Use a narrower band where the moustache crosses the lip.
      float band=mix(2.1,.68,1.-smoothstep(30.,40.,x));
      float rim=distanceToEdge/band;
      float phase=fract(tangent*1.52+.26*sin(y*1.7+tangent));
      float strand=(1.-smoothstep(.04,.31,abs(phase-.5)))*
        (1.-smoothstep(.23,.64,aa));
      float fur=(.65*tuft+fine)*(1.-smoothstep(.56,1.55,aa));
      float base=smoothstep(-.29,.14,rim)*.35+.65*smoothstep(.0,1.,rim);
      float fringe=strand*smoothstep(-.62,.04,rim)*(1.-smoothstep(.1,.94,rim));
      diffuseColor.a=clamp(base+.29*fringe,0.,1.);
      float grain=.12*sin(.98*tangent)+.09*cos(.52*tangent+.186*y);
      diffuseColor.rgb*=1.23+.58*fur+.67*strand+grain;
    `);
  };
  const beard=new T.SkinnedMesh(geo,mat);
  beard.name='Fitted beard';
  beard.frustumCulled=false;
  beard.bind(root.skeleton,root.bindMatrix);
  root.add(beard);
  const updateFringe=cheekFringe(root,geo,meshIndices,hair);
  return ()=>{
    for (let k=0;k<456;k++) {
      position.setXYZ(k,pos[k*3]+p.getX(k+first)-roots[k*3],
        pos[k*3+1]+p.getY(k+first)-roots[k*3+1],
        pos[k*3+2]+p.getZ(k+first)-roots[k*3+2]);
    }
    position.needsUpdate=true;
    updateFringe();
  };
}

// Conservative interior of the three growth regions above. Never seed
// the translucent fringe or the gap between the lower lip and the chin.
function region(signed,y,z){
  const x=Math.abs(signed),smooth=T.MathUtils.smoothstep;
  const trim=50+6.13*Math.exp(-.008*x*x)+37*smooth(x,13,72)+15*smooth(x,57,74);
  const edge=Math.min(trim-y,z+Math.min(13,(65-y)*.54+11));
  if(edge>.45 && y>19 && (x>23 || z>29)){
    if(edge<4 && x>33)return 'cheek';
    if(y<52 || (z<8 && edge<6))return 'jaw';
    if(edge<3)return 'chin';
  }
  const rise=.41*Math.sin(signed*.27+.17);
  const lip=4.65-Math.abs(y-80.5+.049*x+.0101*x*x-rise)
    -1.78*Math.exp(-.081*x*x)-1.65*smooth(x,18,30);
  const t=Math.min(1,Math.max(0,(78-y)/25));
  const wing=4.35+2.15*t-Math.abs(x-(21.4+10.5*t-.45*Math.sin(y*.21)+rise));
  if(Math.min(lip,30-x,z-72)>.42 || Math.min(wing,78-y,y-48,z-63)>.48)return 'lip';
}

function cheekFringe(root,shell,triangles,hair){
  const {position:p,normal,follicle,skinIndex,skinWeight}=shell.attributes;
  const guides=[],tones=[],bones=[],weights=[],sources=[];
  const n=new T.Vector3();
  for(let i=0;i<triangles.length;i+=3){
    const a=triangles[i],b=triangles[i+1],c=triangles[i+2];
    // A rigid vertex stores zero in its unused joint slot. It cannot
    // supply the second joint for the whole interpolated triangle.
    const joint=[a,b,c].find(k=>skinWeight.getY(k)>0)??a;
    const area=new T.Triangle(...[a,b,c].map(k=>new T.Vector3().fromBufferAttribute(p,k))).getArea();
    const count=Math.ceil(area*3.5e5);
    for(let j=0;j<count;j++){
      const t=Math.sqrt((j+.5)/count),u=(j*.618034+i*.38452)%1;
      const r=1-t,s=t*(1-u),q=t*u;
      const sample=(attr,k)=>r*attr.getComponent(a,k)+s*attr.getComponent(b,k)+q*attr.getComponent(c,k);
      const x=sample(follicle,0)*1000,y=sample(follicle,1)*1000,z=sample(follicle,2)*1000;
      const zone=region(x,y,z);
      if(!zone)continue;
      n.set(sample(normal,0),sample(normal,1),sample(normal,2)).normalize();
      const lip=zone==='lip',jaw=zone==='jaw';
      const length=(lip?1.35:jaw?2.7:1.75)+u*(lip?1.1:2.8);
      const w=sample(skinWeight,1);
      const gain=.88+1.68*Math.sin(j*7.4)**4;
      sources.push(i);
      const sweep=lip?Math.sign(x)*.68:Math.sin(.16*x)*.24;
      for(let k=0;k<3;k++){
        const tip=k===2,tilt=tip?sweep*length+.5*(t-.5):(k?-.18:.18);
        const out=tip?(jaw?1.34:.52)+.47*t:0;
        guides.push({a,b,c,r,s,q,w,dx:(n.x*out+tilt*n.z)*.001,
          dy:tip?-length*.001:0,dz:(n.z*out-tilt*n.x)*.001});
        tones.push(hair.r*gain,hair.g*gain,hair.b*gain);
        bones.push(skinIndex.getX(a),skinIndex.getY(joint),0,0);
        weights.push(1-w,w,0,0);
      }
    }
  }
  const g=new T.BufferGeometry();
  const v=new T.BufferAttribute(new Float32Array(tones.length),3).setUsage(T.DynamicDrawUsage);
  const moment=new T.BufferAttribute(new Float32Array(tones.length),3).setUsage(T.DynamicDrawUsage);
  g.userData.shellTriangles=sources;
  g.setAttribute('jawMoment',moment);
  g.setAttribute('position',v);
  g.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  const mesh=new T.SkinnedMesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
  // Skinning the mean position with the mean weight misses the
  // covariance of position and jaw weight. Restore it as a vector
  // (no translation) to match interpolation AFTER skinning.
  mesh.material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 jawMoment;\n'+shader.vertexShader.replace(
      '#include <skinning_vertex>',`
      #include <skinning_vertex>
      transformed+=(bindMatrixInverse*(boneMatY-boneMatX)*bindMatrix*vec4(jawMoment,0.)).xyz;`);
  };
  mesh.name='Cheek fringe';
  mesh.bind(root.skeleton,root.bindMatrix);
  mesh.frustumCulled=false;
  root.add(mesh);
  return ()=>{
    for(let i=0;i<guides.length;i++){
      const {a,b,c,r,s,q,w,dx,dy,dz}=guides[i];
      if(i%3===0){
        const A=r*(skinWeight.getY(a)-w),B=s*(skinWeight.getY(b)-w),C=q*(skinWeight.getY(c)-w);
        for(let k=0;k<3;k++){
          const value=A*p.getComponent(a,k)+B*p.getComponent(b,k)+C*p.getComponent(c,k);
          for(let j=i;j<i+3;j++)moment.setComponent(j,k,value);
        }
      }
      v.setXYZ(i,r*p.getX(a)+s*p.getX(b)+q*p.getX(c)+dx,
        r*p.getY(a)+s*p.getY(b)+q*p.getY(c)+dy,
        r*p.getZ(a)+s*p.getZ(b)+q*p.getZ(c)+dz);
    }
    moment.needsUpdate=v.needsUpdate=true;
  };
}
