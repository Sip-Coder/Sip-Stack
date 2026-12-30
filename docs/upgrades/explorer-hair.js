import * as T from 'three';
import {fibreMaterial,ribbonTangents,hairTier} from './hair-fibre.js';

// GLB ribbons store one section across V and flow from root to tip along U.
// Work on the studio copy. The cached GLB, including its original normals,
// material and skin weights, is also in use on the comparison side.
function relax(mesh,roma,fibres,band) {
  const g=mesh.geometry=mesh.geometry.clone();
  const {position:p,normal:n,tangent,uv,color}=g.attributes;
  const ids=g.index.array;
  // Quantised skinned locks carry their head-local scale and translation
  // in the inverse bind. The rigid sections use the mesh transform.
  mesh.updateMatrix();
  const toHead=mesh.isSkinnedMesh ? new T.Matrix4().makeTranslation(...mesh.userData.hairChain[0])
    .multiply(mesh.skeleton.boneInverses[0]) : mesh.matrix;
  const scale=toHead.getMaxScaleOnAxis();
  const along=new Int32Array(p.count).fill(-1),back=along.slice();
  // Match only longitudinal edges, never the diagonals or the cross-links.
  for(let i=0;i<ids.length;i++) {
    let a=ids[i],b=ids[i%3===2?i-2:i+1];
    if(uv.getY(a)!==uv.getY(b))continue;
    if(uv.getX(a)>uv.getX(b))[a,b]=[b,a];
    if(uv.getX(b)-uv.getX(a)<.01)continue;
    along[a]=b;
    back[b]=a;
  }
  const pos=new T.Vector3(),dir=new T.Vector3(),out=new T.Vector3(),shade=new T.Vector3();
  const prev=new T.Vector3(),next=new T.Vector3();
  const source=p.clone();
  const waves=mesh.userData.hairPart==='waves';
  for(let i=0;i<p.count;i++) {
    pos.fromBufferAttribute(source,i);
    const a=back[i],b=along[i];
    const u=uv.getX(i);
    // Round the tight corners of the wave, while pinning the endpoints
    // and limiting the correction in head space near the band and ears.
    if(a>=0&&b>=0) {
      prev.fromBufferAttribute(source,a).sub(pos);
      next.fromBufferAttribute(source,b).sub(pos);
      const d=prev.length(),e=next.length();
      if(d>0&&e>0) {
        dir.copy(next).divideScalar(e).sub(prev.divideScalar(d)).normalize();
        next.divideScalar(e).add(prev).multiplyScalar((waves?.314:.236)*Math.min(d,e));
        next.clampLength(0,(waves?.0031:roma?.0021:.00086)/scale);
        pos.add(next);
      } else dir.fromBufferAttribute(tangent,i).normalize();
    } else dir.fromBufferAttribute(tangent,i).normalize();
    const at=out.copy(pos).applyMatrix4(toHead);
    if(!roma && at.y>.118) {
      // Recover some of the loft lost to the height limit at the crest.
      const f=T.MathUtils.smoothstep(at.y,.118,.136);
      const volume=Math.exp(-(((at.x+.011)/.036)**2+((at.z-.023)/.042)**2));
      pos.y+=.0033*f*volume/scale;
    }
    if(!roma&&at.z>.028) {
      const bridge=T.MathUtils.smoothstep(at.z,.029,.044);
      const curl=Math.exp(-(((at.x+.016)/.028)**2+((at.y-.116)/.008)**2));
      pos.y-=.0036*bridge*curl/scale;
    }
    if(roma) {
      const protect=1-T.MathUtils.smoothstep(Math.abs(at.y-.079),.012,.034);
      const ear=protect*T.MathUtils.smoothstep(Math.abs(at.x),.042,.065);
      const preserve=mesh.name.includes('scalp')?1:ear;
      pos.lerp(prev.fromBufferAttribute(source,i),preserve);
    }
    if(band&&waves&&!mesh.isSkinnedMesh&&at.y>.064&&at.z>.001) {
      // Seat the rigid curl roots under the actual arch of the cloth.
      // Compression is strongest along its centre and fades at the edges.
      const radial=prev.set(at.x-.002,at.y-.072,0);
      const radius=radial.length();
      radial.normalize();
      const s=Math.atan2(radial.x,radial.y);
      const j=band.findIndex(k=>k.angle>=s);
      if(j>0) {
        const l=band[j-1],r=band[j],t=(s-l.angle)/(r.angle-l.angle);
        const line=next.lerpVectors(l.point,r.point,t);
        const across=Math.abs(at.z-line.z);
        const amount=1-T.MathUtils.smoothstep(across,.009,.018);
        const depth=radius-radial.dot(line)+.0039;
        pos.addScaledVector(radial,-amount*T.MathUtils.clamp(depth,0,.004)/scale);
        // Tuck short exposed ends toward the nearest hem, so they emerge
        // beside the fabric rather than ending in the embroidered strip.
        const hem=T.MathUtils.smoothstep(across,.001,.006);
        pos.z+=Math.sign(at.z-line.z)*.004*amount*hem/scale;
        prev.fromBufferAttribute(source,i);
        pos.sub(prev).clampLength(0,.0042/scale).add(prev);
      }
    }
    p.setXYZ(i,pos.x,pos.y,pos.z);
    // An isolated triangular tube gives each side of the lock a hard
    // highlight. Tip the normals toward the larger mass of hair, retaining
    // the direction and colour of each authored lock.
    out.y-=roma?T.MathUtils.clamp(out.y,.033,.085):.08;
    out.z+=.008;
    out.normalize().addScaledVector(dir,-.71*out.dot(dir)).normalize();
    shade.fromBufferAttribute(n,i).normalize();
    const weight=(roma?.61:.684)*T.MathUtils.smoothstep(shade.dot(out),-.87,.18);
    shade.lerp(out,weight).normalize();
    dir.addScaledVector(shade,-dir.dot(shade)).normalize();
    n.setXYZ(i,shade.x,shade.y,shade.z);
    tangent.setXYZ(i,dir.x,dir.y,dir.z);
    const tone=(.94+.085*u)*(.93+.07*T.MathUtils.smoothstep(shade.dot(out),0,.85));
    color.setXYZ(i,color.getX(i)*tone,color.getY(i)*tone,color.getZ(i)*tone);
  }
  if(!mesh.isSkinnedMesh)fibres.sweep(mesh,along,back);
  g.computeBoundingSphere();
  g.computeBoundingBox();
}

function finish(base,roma) {
  const mat=base.clone();
  mat.roughness=.566;
  mat.specularIntensity=.235;
  mat.anisotropy=.8;
  mat.customProgramCacheKey=()=> 'studio-groom-fibre-'+(roma?'long':'short');
  mat.onBeforeCompile=shader=>{
    // Use the tangent-space anisotropic highlight with fine, staggered
    // fibres along the same guides instead of the generic studio grain.
    shader.uniforms.strandPitch={value:roma?new T.Vector2(18,44):new T.Vector2(12,28)};
    shader.fragmentShader='#define LAB_CAMPUS_HAIR\nuniform vec2 strandPitch;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      #ifdef USE_ANISOTROPY
      float u=vUv.x, v=vUv.y;
      float arc=v+.013*sin(8.4*u+6.*v)+.005*sin(12.7*u-13.1*v);
      vec3 lanes=arc*vec3(strandPitch.x*.52,strandPitch.y*.91,strandPitch.y*1.71);
      vec3 visible=1.-smoothstep(vec3(.15),vec3(.58),fwidth(lanes));
      vec3 fleck=6.2831853*lanes+vec3(2.1*v,u+2.8*v,3.*sin(5.*u+v));
      vec3 silk=visible*sin(fleck);
      float sheen=dot(silk,vec3(.091,.206,.145));
      // A coarser band stays readable when the fine silk fades at
      // portrait distance. The authored lock colour stays in charge.
      float coarse=sin(arc*strandPitch.y*.28+1.3*u);
      float coarseVis=1.-smoothstep(.35,1.15,fwidth(arc*strandPitch.y*.28));
      diffuseColor.rgb*=vec3(.985,.982,.978)*(1.+sheen*1.15+.52*coarse*coarseVis);
      normal=normalize(normal+tbn[1]*dot(visible*cos(fleck),vec3(.11,.17,.086)));
      roughnessFactor*=1.-.28*sheen;
      #endif
    `);
    // Second, shifted lobe. The authored tangent already carries the
    // anisotropic primary; this adds a restrained tinted secondary.
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
      #ifdef USE_ANISOTROPY
      {
        vec3 hairT=normalize(tbn[0]);
        vec3 hairV=normalize(vViewPosition);
        vec3 secondaryT=normalize(hairT+normal*.12);
        float along=clamp(vUv.x,0.,1.);
        diffuseColor.rgb*=mix(vec3(.90,.88,.86),vec3(1.015,1.005,.995),smoothstep(0.,.68,along));
        #if NUM_DIR_LIGHTS > 0
        for(int li=0;li<NUM_DIR_LIGHTS;li++) {
          vec3 hairH=normalize(directionalLights[li].direction+hairV);
          float secondary=pow(sqrt(max(0.,1.-pow(dot(secondaryT,hairH),2.))),36.);
          outgoingLight+=directionalLights[li].color*diffuseColor.rgb*secondary*.16;
        }
        #endif
      }
      #endif
      #include <opaque_fragment>
    `);
  };
  return mat;
}

// Fine tapered hairs break up the edge of the fringe and carry some of
// the highlight round a bend. Attach one head-local batch to the rigid
// groom. Never bridge a swinging lock to its stationary neighbour.
function threads(group,roma) {
  const points=[],normals=[],colors=[],indices=[];
  const {sin,cos,PI}=Math;
  let seed=17;
  const pos=new T.Vector3(),side=new T.Vector3(),radial=new T.Vector3(),dir=new T.Vector3();
  const curve=new T.CatmullRomCurve3();
  function draw(path,steps,radius,lift,tone) {
    curve.points=path;
    const phase=seed++*2.39996;
    const start=points.length/3;
    for(let k=0;k<=steps;k++) {
      const u=k/steps;
      curve.getPoint(u,pos);
      curve.getPoint(Math.max(0,u-.002),dir);
      dir.subVectors(curve.getPoint(Math.min(1,u+.002),radial),dir).normalize();
      radial.copy(pos);
      radial.y-=T.MathUtils.clamp(radial.y,.037,.08);
      radial.z+=.009;
      radial.normalize();
      side.crossVectors(radial,dir).normalize();
      const arch=sin(PI*u),ink=tone*(.78+.19*u+.06*sin(6*u+phase));
      pos.addScaledVector(radial,(lift+.00032*sin(phase+7*u))*arch)
        .addScaledVector(side,(steps===5?.00045:.00094)*sin(4*u+phase)*arch);
      const width=radius*(1-u**2.5)*(steps===5?.09+.91*sin(PI*u):1);
      for(const sign of [-1,1]) {
        points.push(pos.x+sign*side.x*width,pos.y+sign*side.y*width,pos.z+sign*side.z*width);
        normals.push(radial.x,radial.y,radial.z);
        colors.push(ink,.454*ink,.272*ink);
      }
      const i=start+2*k;
      if(k)indices.push(i-2,i,i+1,i-2,i+1,i-1);
    }
  }
  function sweep(mesh,along,back) {
    const {position:p,uv}=mesh.geometry.attributes;
    const vertex=i=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrix);
    const scalp=mesh.name.includes('scalp');
    if(scalp) {
      // Grow the shortest hairs directly on edges along the hairline.
      const ids=mesh.geometry.index.array;
      for(let i=0;i<ids.length;i++){
        const a=ids[i],b=ids[i%3===2?i-2:i+1];
        if(uv.getX(a)||uv.getX(b))continue;
        const from=vertex(a),to=vertex(b);
        if(Math.min(from.z,to.z)<(roma?.043:.03))continue;
        const samples=hairTier()==='low'?10:18;
        for(let j=0;j<samples;j++) {
          const root=from.clone().lerp(to,(j+.5)/samples);
          const side=root.x>(roma?.012:.026)?1:-1;
          const t=seed*2.39;
          const drift=.0052+.0064*sin(5*t);
          const reach=.0028+.0084*Math.abs(sin(t*1.7))*(.4+.6*Math.abs(sin(t*2.7)));
          const mid=root.clone().add(new T.Vector3(side*(.00155+.0007*sin(t)),.0024+.0016*sin(t),.00115));
          const tip=root.clone().add(new T.Vector3(side*drift,reach,.00055));
          // Shorter, uneven baby hairs keep the scalp edge from ending
          // as one dark line. Roots stay darker than the tips.
          draw([root,mid,tip],5,.00009+.00005*cos(5*t),.00018,.038+.022*Math.abs(sin(t)));
        }
      }
    }
    if(scalp&&roma)return;
    for(let i=0;i<p.count;i++) {
      if(back[i]>=0||along[i]<0)continue;
      const lane=uv.getY(i);
      if(roma ? Math.abs(lane-.5)>.207 : Math.abs(lane-.75)>.08)continue;
      const path=[];
      for(let j=i;j>=0;j=along[j])path.push(vertex(j));
      if(path.length<6||path[0].distanceTo(path.at(-1))<.023)continue;
      if(scalp&&path[0].y<.086)continue;
      const t=seed*2.39996;
      draw(path,path.length+1,.000215+.00012*cos(3*t),.00088+.00065*sin(t),.085+.062*cos(t));
    }
  }
  function attach() {
    const g=new T.BufferGeometry();
    for(const [name,values] of Object.entries({position:points,normal:normals,color:colors}))
      g.setAttribute(name,new T.Float32BufferAttribute(values,3));
    g.setIndex(indices);
    ribbonTangents(g);
    const fibre=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.61,specularIntensity:.122,side:T.DoubleSide});
    fibreMaterial(fibre,{gain:.68,key:'explorer-fibre'});
    const mesh=new T.Mesh(g,fibre);
    mesh.name='Hairline and loose fibres';
    group.add(mesh);
  }
  return {sweep,attach};
}

export function explorerHair(rig) {
  const roma=rig.name==='roma';
  const fibres=threads(rig.groom.group,roma);
  const band=rig.groom.band?.points.map(([x,y,z])=>{
    const point=new T.Vector3(x-.002,y-.072,z);
    return {angle:Math.atan2(point.x,point.y),point};
  });
  let material;
  rig.groom.group.traverse(mesh=>{
    if(!mesh.isMesh||mesh.userData.hairPart==='headband')return;
    material??=finish(mesh.material,roma);
    mesh.material=material;
    relax(mesh,roma,fibres,band);
  });
  fibres.attach();
}
