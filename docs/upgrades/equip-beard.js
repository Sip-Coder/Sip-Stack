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
    const length=.0016+.0057*chin;
    growth.fromBufferAttribute(normal,i).normalize();
    normals.push(...growth.toArray());
    vertex.addScaledVector(growth,length);
    vertex.y-=.0013*chin;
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
  mat.customProgramCacheKey=()=> 'equip-groom-v2';
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 follicle; varying vec3 growth;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\ngrowth=follicle*1000.;');
    shader.fragmentShader='varying vec3 growth;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float x=abs(growth.x), y=growth.y, z=growth.z;
      float trim=50.+4.*exp(-.007*x*x)+36.*smoothstep(15.,73.,x)+16.*smoothstep(57.,74.,x);
      float jaw=min(trim-y,z+min(13.,(65.-y)*.54+11.));
      // Taper the moustache into a softer, asymmetric sweep on each
      // cheek. Leave a little more skin visible above the upper lip.
      float contour=y-79.7+.096*x+.0078*x*x-.43*sin(growth.x*.46);
      float lip=-abs(contour)+3.84+1.41*smoothstep(1.,11.,x)-4.74*smoothstep(12.,30.,x);
      float sweep=min(min(lip,30.-x),min(z-75.,x+.22-.56*abs(y-80.)));
      float distanceToEdge=max(sweep,jaw);
      float tangent=mix(x-.49*z-y*.18,x+.82*y,step(jaw,sweep))+.34*sin(y*.31+.41*z);
      float aa=fwidth(tangent);
      float tuft=sin(tangent*3.56+2.1*sin(1.94*tangent))+.52*cos(tangent*5.6);
      float fine=fract(sin(dot(floor(vec2(tangent,y*.32)*1.77),vec2(12.9898,78.233)))*43758.54)-.5;
      float fur=(.66*tuft+fine)*(1.-smoothstep(.53,1.6,aa));
      if (distanceToEdge+1.14*fur+.38*sin(1.4*tangent)<0.) discard;
      float shortHair=1.-smoothstep(0.,4.3,distanceToEdge);
      diffuseColor.rgb*=1.17+fur*.52+2.38*shortHair+.27*sin(tangent*.47+sin(y*.073));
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
