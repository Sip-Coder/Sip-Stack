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
    vertex.y-=.0004*chin;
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
  mat.customProgramCacheKey=()=> 'equip-groom-v4';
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
      float lip=5.47-abs(contour)-1.78*exp(-.081*x*x)-1.65*smoothstep(18.,30.,x);
      float sweep=min(min(lip,30.-x),z-72.);
      float corner=clamp((78.-y)/25.,0.,1.);
      float wing=4.93+2.33*corner-abs(x-(21.4+10.5*corner-.45*sin(y*.21)+rise));
      wing=min(min(wing,78.-y),min(y-48.,z-63.));
      float joinLip=max(0.,1.-abs(wing-sweep)/4.);
      float arch=max(wing,sweep)+joinLip*joinLip;
      float joinCheek=max(0.,1.-abs(jaw-arch)/6.);
      float distanceToEdge=max(jaw,arch)+1.5*joinCheek*joinCheek;
      // Short guard hairs share a sweep at the lip, then turn down
      // towards the jaw. Desaturate a few longer strands over the chin.
      float lipFlow=1.-smoothstep(20.,35.,x);
      float turn=lipFlow*smoothstep(60.,77.,y)*smoothstep(60.,80.,z);
      float side=x-.31*z+2.5*sin(y*.078+x*.024)+.21*sin(.19*y+.27*x);
      float tangent=mix(side,.71*x+.76*y+.8*sin(x*.23),turn);
      float aa=fwidth(tangent);
      float tuft=sin(tangent*2.7+1.77*sin(1.94*tangent+.057*y))+.45*cos(tangent*5.12);
      float fine=fract(sin(dot(floor(vec2(tangent,y*.30)*2.4),vec2(12.9898,78.233)))*43758.54)-.5;
      // Taper the strokes across the outer eighth of the beard.
      // Use a narrower band where the moustache crosses the lip.
      float band=mix(3.6,1.25,turn);
      float rim=distanceToEdge/band;
      float phase=fract(tangent*1.52+.26*sin(y*1.7+tangent));
      float strand=(1.-smoothstep(.04,.31,abs(phase-.5)))*
        (1.-smoothstep(.23,.64,aa));
      float fur=(.65*tuft+fine)*(1.-smoothstep(.56,1.55,aa));
      float base=smoothstep(-.48,.19,rim)*.35+.65*smoothstep(.0,1.,rim);
      float fringe=strand*smoothstep(-.62,.04,rim)*(1.-smoothstep(.1,.94,rim));
      diffuseColor.a=clamp(base+.29*fringe,0.,1.);
      float grain=.12*sin(.98*tangent)+.09*cos(.52*tangent+.186*y);
      diffuseColor.rgb*=1.23+.46*fur+.51*strand+grain;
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

// A single set of short guard hairs sits just outside the cheek edge.
// Store barycentric roots so speech moves them with the parent shell.
function cheekFringe(root,shell,triangles,hair){
  const {position:p,normal,follicle,skinIndex,skinWeight}=shell.attributes;
  const guides=[],tones=[],bones=[],weights=[];
  const n=new T.Vector3();
  const smooth=T.MathUtils.smoothstep;
  for(let i=0;i<triangles.length;i+=3){
    const a=triangles[i],b=triangles[i+1],c=triangles[i+2];
    for(let j=0;j<38;j++){
      const t=Math.sqrt((j+.5)/38),u=(j*.618034+i*.38452)%1;
      const r=1-t,s=t*(1-u),q=t*u;
      const sample=(attr,k)=>r*attr.getComponent(a,k)+s*attr.getComponent(b,k)+q*attr.getComponent(c,k);
      const x=Math.abs(sample(follicle,0))*1000,y=sample(follicle,1)*1000,z=sample(follicle,2)*1000;
      const trim=50+37*smooth(x,13,72)+15*smooth(x,57,74);
      if(x<33 || y>trim+1.6 || y<trim-3 || z<5)continue;
      n.set(sample(normal,0),sample(normal,1),sample(normal,2)).normalize();
      const length=.0017+.002*u;
      const w=sample(skinWeight,0);
      const gain=.97+.44*Math.sin(j*7.4)**2;
      for(let k=0;k<3;k++){
        const tip=k===2,tilt=tip?.00036+.00078*t:(k?-.00013:.00013);
        guides.push({a,b,c,r,s,q,dx:n.x*(tip?.00033:.00008)+tilt*n.z,
          dy:tip?-length:0,dz:n.z*(tip?.00033:.00008)-tilt*n.x});
        tones.push(hair.r*gain,hair.g*gain,hair.b*gain);
        bones.push(skinIndex.getX(a),skinIndex.getY(a),0,0);
        weights.push(w,1-w,0,0);
      }
    }
  }
  const g=new T.BufferGeometry();
  const v=new T.BufferAttribute(new Float32Array(tones.length),3).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',v);
  g.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  const mesh=new T.SkinnedMesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
  mesh.name='Cheek fringe';
  mesh.bind(root.skeleton,root.bindMatrix);
  mesh.frustumCulled=false;
  root.add(mesh);
  return ()=>{
    for(let i=0;i<guides.length;i++){
      const {a,b,c,r,s,q,dx,dy,dz}=guides[i];
      v.setXYZ(i,r*p.getX(a)+s*p.getX(b)+q*p.getX(c)+dx,
        r*p.getY(a)+s*p.getY(b)+q*p.getY(c)+dy,
        r*p.getZ(a)+s*p.getZ(b)+q*p.getZ(c)+dz);
    }
    v.needsUpdate=true;
  };
}
