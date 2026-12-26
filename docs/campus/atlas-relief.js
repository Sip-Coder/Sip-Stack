// Local occlusion in object space. A small, mipmapped occupancy field holds
// only stationary opaque shells. The moving parts can receive shade, without
// casting a permanent silhouette when a lid is opened or a spindle rotates.
const N=64;
const {max,abs,ceil,floor}=Math;
// Pack random fields into the unused channels. Local sampling keeps a
// casting's grain attached to the part when it turns or slides.
let grain;
function stock(){
  if(!grain){
    grain=new Uint8Array(4*N**3);
    let seed=19313;
    for(let i=0;i<grain.length;i+=4){
      for(let c=1;c<=3;c++){
        seed=seed*16807%2147483647;
        grain[i+c]=seed>>>23;
      }
    }
  }
  return grain.slice();
}
function volume(T,root,center,span,moving){
  const data=stock();
  const unit=(N-10)/span,mid=N/2;
  const p=new T.Vector3(),m=new T.Matrix4();
  function stamp(g,matrix){
    const xyz=g.attributes.position,idx=g.index?.array;
    const v=new Float32Array(3*xyz.count);
    for(let i=0;i<xyz.count;i++){
      p.fromBufferAttribute(xyz,i).applyMatrix4(matrix).sub(center).multiplyScalar(unit);
      v[i*3]=p.x+mid;v[i*3+1]=p.y+mid;v[i*3+2]=p.z+mid;
    }
    // Sample expanding rows from one corner to the opposite edge,
    // including sub-voxel pipes.
    for(let i=0;i<(idx?.length??xyz.count);i+=3){
      const a=3*(idx?idx[i]:i),b=3*(idx?idx[i+1]:i+1),c=3*(idx?idx[i+2]:i+2);
      const x=v[a],y=v[a+1],z=v[a+2];
      const u=v[b]-x,w=v[b+1]-y,h=v[b+2]-z;
      const r=v[c]-x,s=v[c+1]-y,t=v[c+2]-z;
      const rows=max(1,ceil(max(abs(u),abs(w),abs(h),abs(r),abs(s),abs(t)) * 1.32));
      const length=max(abs(u-r),abs(w-s),abs(h-t))*1.32;
      for(let j=0;j<=rows;j++){
        const ratio=j/rows,steps=ceil(length*ratio);
        for(let k=0;k<=steps;k++){
          const l=steps?ratio*k/steps:0,d=ratio-l;
          const ix=floor(x+u*d+r*l),iy=floor(y+w*d+s*l),iz=floor(z+h*d+t*l);
          data[4*(ix+N*(iy+N*iz))]=255;
        }
      }
    }
  }
  root.traverseVisible(o=>{
    if(!o.isMesh||o.userData.demoParticle||moving.has(o)||o.material.transparent)return;
    if(!o.isInstancedMesh)return stamp(o.geometry,o.matrixWorld);
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m);
      stamp(o.geometry,m.premultiply(o.matrixWorld));
    }
  });
  const tex=new T.Data3DTexture(data,N,N,N);
  tex.format=T.RGBAFormat;
  tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return {tex,scale:unit/N};
}

// Occlusion is independent of the viewer's orbit and zoom. Two cone widths
// distinguish the narrow seal under a flange from the space under a vessel.
// Use view-space geometric normals, not the high frequency bump normal.
export function lightAssembly(T,root,bounds,moving,webgl2){
  const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  const span=max(size.x,size.y,size.z,.001);
  const field=webgl2?volume(T,root,center,span,moving):null;
  const seen=new Set();
  function light(m){
    if(!m.isMeshStandardMaterial||m.transparent||seen.has(m)||m.map?.isCanvasTexture)return;
    seen.add(m);
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'|relief'+(field?1:0);
    m.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer);
      if(field){
        shader.uniforms.shells={value:field.tex};
        shader.uniforms.volumeFrame={value:new T.Vector4(center.x,center.y,center.z,field.scale)};
        shader.vertexShader='varying vec3 stockPosition;\nuniform vec4 volumeFrame;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vec3 partScale = vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
          stockPosition = position * partScale * volumeFrame.w;
        `);
        shader.fragmentShader='uniform highp sampler3D shells;\nuniform vec4 volumeFrame;\nvarying vec3 stockPosition;\n'+shader.fragmentShader;
        shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
          #include <metalnessmap_fragment>
          vec3 patina = texture(shells,stockPosition*.73).gba-.5;
          vec3 grit = texture(shells,stockPosition*5.6).gba-.5;
          float grain = texture(shells,stockPosition*vec3(.56,9.2,.56)).a-.5;
          float metal = smoothstep(.42,.78,metalnessFactor);
          float textureWeight = max(metal,smoothstep(.18,.34,roughnessFactor));
          float fibrous = smoothstep(.5,.88,roughnessFactor)*(1.-metal);
          float warmth = smoothstep(.05,.44,diffuseColor.r-diffuseColor.b);
          diffuseColor.rgb *= 1.+textureWeight*((.05+.20*fibrous)*patina.y + (.085+.29*fibrous)*grit.x)
            + metal*(.16*grain+.105*warmth*patina.x);
          roughnessFactor = clamp(roughnessFactor + textureWeight*(.060*patina.z + .075*grit.y) + metal*.085*grain,.09,1.);
        `).replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          vec3 relief = textureWeight*grit*(.038+.09*fibrous) + metal*patina*(.018+.048*warmth);
          normal = normalize(normal+mat3(viewMatrix)*relief);
        `);
      }
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        ${field?`
        vec3 posW = cameraPosition - (vec4(vViewPosition,0.) * viewMatrix).xyz;
        vec3 dirW = (vec4(nonPerturbedNormal,0.) * viewMatrix).xyz;
        vec3 at = (posW-volumeFrame.xyz)*volumeFrame.w+.5;
        float seal = textureLod(shells, at + dirW*(1.68/64.), 1.22).r;
        float enclosure = textureLod(shells, at + dirW*(3.55/64.), 2.32).r;
        float cavity = clamp((seal-.05)*.92 + (enclosure-.02)*1.46, 0., .62);
        outgoingLight *= 1.-cavity*(.97-.24*metalnessFactor);
        `:''}
        // A narrow glint following the curvature of rolled and turned edges.
        // Limit its strength on diffuse materials and at distance.
        float curve = min(length(fwidth(nonPerturbedNormal)),.68);
        float rimLight = 1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        outgoingLight += (.09+.28*metalnessFactor) * curve * (.32+rimLight)
            * (1.-.72*roughnessFactor) * (diffuseColor.rgb+.26);
        #include <opaque_fragment>`);
    };
  }
  root.traverse(o=>{
    if(o.isMesh)for(const m of [].concat(o.material))light(m);
  });
  return ()=>field?.tex.dispose();
}
