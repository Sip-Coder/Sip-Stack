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

  const mat=new T.MeshStandardMaterial({color:hair,side:T.DoubleSide,roughness:.81});
  mat.customProgramCacheKey=()=> 'equip-groom-v3';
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
      float sweep=min(min(lip,29.-x),z-72.);
      float corner=clamp((78.-y)/25.,0.,1.);
      float wing=4.42+2.33*corner-abs(x-(21.4+10.5*corner-.45*sin(y*.21)+rise));
      wing=min(min(wing,77.-y),min(y-48.,z-63.));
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
      float hairline=sin(.86*tangent+sin(y*.42))*.5+.53*sin(tangent*2.16+.37*y);
      float fur=(.65*tuft+fine)*(1.-smoothstep(.56,1.55,aa));
      float edge=distanceToEdge+1.42*fur+hairline;
      if(edge<0.) discard;
      float shortHair=1.-smoothstep(.0,4.8,edge);
      float grey=max(0.,fur-.64)*smoothstep(13.,31.,abs(growth.x));
      float grain=.22*sin(.98*tangent)+.16*cos(.52*tangent+.186*y);
      diffuseColor.rgb*=1.09+fur*.54+grey*.34+2.02*shortHair+grain;
      diffuseColor.rgb+=vec3(.038,.015,.007)*shortHair*shortHair+vec3(.008,.004,.002)*grey;
    `);
  };
  const beard=new T.SkinnedMesh(geo,mat);
  beard.name='Fitted beard';
  beard.frustumCulled=false;
  beard.bind(root.skeleton,root.bindMatrix);
  root.add(beard);
  return ()=>{
    for (let k=0;k<456;k++) {
      position.setXYZ(k,pos[k*3]+p.getX(k+first)-roots[k*3],
        pos[k*3+1]+p.getY(k+first)-roots[k*3+1],
        pos[k*3+2]+p.getZ(k+first)-roots[k*3+2]);
    }
    position.needsUpdate=true;
  };
}
