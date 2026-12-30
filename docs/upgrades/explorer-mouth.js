import * as T from 'three';

// Keep the nose a single curved silhouette in profile. Place an inset
// patch on the actual triangles, including the underside of each wing.
export function nares(face,depth) {
  for(const m of face.children) {
    const {x,y,z}=m.position;
    if(Math.abs(Math.abs(x)-.0065)>.00001||Math.abs(y-.0478)>.00001)continue;
    const g=new T.BufferGeometry(), pos=[], index=[], tones=[];
    const side=Math.sign(x), c=new T.Color(),rim=new T.Color('#a85a40');
    const cols=24;
    for(let j=0;j<=5;j++)for(let i=0;i<cols;i++) {
      const r=j/5,u=r*Math.cos(i*Math.PI*2/cols),v=r*Math.sin(i*Math.PI*2/cols);
      const dx=.00227*u, dy=.00071*v+.00063*u*side+.00034*u*u-.00019;
      const dz=depth(x+dx,y+dy)-z+.00010;
      pos.push(dx,dy,dz);
      c.set('#381812').lerp(rim,.41*r*r*r+.14*Math.max(0,-v));
      tones.push(c.r,c.g,c.b);
      const b=j*cols+i,d=j*cols+(i+1)%cols;
      if(j>0)index.push(b-cols,b,d);
      if(j>1)index.push(b-cols,d,d-cols);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(tones,3));
    g.setIndex(index);
    g.computeVertexNormals();
    m.geometry=g;
    m.rotation.z=0;
    m.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.94});
    m.name='Nasal wing '+side;
  }
}

// The width of the smile changes with the expression. Keep the positions
// of the incisors fixed relative to the skull, letting lips uncover them.
export function lineMouth(m,roma,piece) {
  const g=m.geometry,p=g.attributes.position;
  const uv=new T.BufferAttribute(new Float32Array(p.count*3),3);
  const cols=roma?35:33;
  for(let i=0;i<p.count;i++){
    const part=roma?Math.floor(i/210):piece;
    const v=roma?Math.floor(i%210/cols)/5:Math.floor(i/cols)/(part<2?2:6);
    const lower=roma?part===2:part===3;
    uv.setXYZ(i,i%cols/(cols-1)*2-1,v,part<2?part:lower?2:3);
  }
  g.setAttribute('oral',uv);
  const material=m.material=m.material.clone();
  material.customProgramCacheKey=()=> 'studio-oral-depth';
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 oral; varying vec4 vOral;\n'+shader.vertexShader.replace(
      '#include <morphtarget_vertex>','#include <morphtarget_vertex>\nvOral=vec4(oral,transformed.x*1000.);');
    shader.fragmentShader='varying vec4 vOral;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        float arc=abs(vOral.x), v=vOral.y, x=abs(vOral.w);
        float edge=smoothstep(.42,1.,arc);
        if(vOral.z<.5){
          // Occlusion between the cheeks and the receding tongue.
          float tongue=(1.-smoothstep(.04,.35,v+.44*arc*arc))*smoothstep(.0,.12,v);
          diffuseColor.rgb=mix(vec3(.039,.005,.007),vec3(.17,.035,.035),tongue)*(1.-.43*edge);
        }else if(vOral.z<1.5){
          float aa=clamp(fwidth(x)*.7,.04,1.75);
          float gap=min(min(x,abs(x-8.25)),min(abs(x-14.7),abs(x-20.)));
          float enamel=1.-smoothstep(.08,.38+aa,gap);
          float bevel=exp(-gap*gap*.48);
          float cut=clamp(.15*bevel+.039*edge,.0,.23);
          float rim=smoothstep(cut-.04,cut+.08,v);
          float bright=(1.-.16*bevel-.18*enamel)*(1.-.48*edge-.26*v*v);
          diffuseColor.rgb=mix(vec3(.067,.021,.015),vec3(.79,.703,.58)*bright,rim);
        }else{
          float h=vOral.z<2.5?v:1.-v;
          float a=11.*vOral.w+.74*sin(2.*vOral.w+3.2*h);
          float fine=(1.-smoothstep(.9,3.5,fwidth(a)))*sin(a);
          diffuseColor.rgb*=1.-.22*edge-.17*h*h+.055*fine;
          diffuseColor.rgb+=vec3(.036,.012,.009)*sin(h*3.14159)*(1.-edge);
          float wet=pow(max(0.,1.-abs(h-.42)),6.)*(1.-edge);
          diffuseColor.rgb+=vec3(.18,.12,.10)*wet;
        }`);
    shader.fragmentShader=shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `if(vOral.z>1.5){
         vec3 viewer=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
         float lobe=pow(max(0.,dot(normalize(normal),normalize(viewer+vec3(-.12,.18,1.)))),28.);
         outgoingLight+=vec3(.22,.16,.13)*lobe*(1.-smoothstep(.4,1.,abs(vOral.x)));
       }
       #include <opaque_fragment>`);
  };
}
