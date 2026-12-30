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

// Fit the four authored patches as one contour before computing the
// normals of each expression. Roma combines them into one buffer. Sippy
// uses one mesh per patch and swaps the order of the upper and lower lip.
export function seatMouth(lips, roma, heights) {
  const cols=roma?35:33, rows=roma?5:2;
  const {abs,exp,sin,PI,pow}=Math;
  const {smoothstep}=T.MathUtils;
  const bell=(x,w)=>exp(-(x*x)/(w*w));
  for(const [j,depth] of heights.entries()){
    const parts=lips.map(({geometry:g})=>j?g.morphAttributes.position[j-1]:g.attributes.position);
    const open=parts[0],round=j===(roma?2:3),closed=j===0||j===(roma?4:2);
    for(let i=0;i<cols;i++){
      const u=2*i/(cols-1)-1,a=abs(u),fade=1-u*u;
      const x=open.getX(i)*(1-(round?.01:.06)*a**4),top=open.getY(rows*cols+i),bottom=open.getY(i);
      const cupid=bell(a-.25,.18);
      const draw=round||closed?0:j===1?.00235:.00142;
      const mid=(top+bottom)*.5-draw*smoothstep(a,.48,1);
      // At rest and in concentration the vermilions touch. Let the
      // corners taper more gradually through the vowel and the smile.
      const seam=mid+(.00019*cupid-.000095*bell(a,.18))*fade*(round?.4:1);
      const gap=closed?0:(top-bottom)*(round?.92:j===1?.79:.69)*pow(Math.max(.04,fade),round?-.45:-.12);
      const high=seam+.54*gap,low=high-gap;
      const edge=.00118*smoothstep(fade,0,.48)+.00010;
      const enamel=round||closed?0:(j===1?.285:.24)*(1-smoothstep(a,.48,.87));
      for(let k=0;k<4;k++){
        const p=roma?open:parts[k],count=roma?5:k<2?2:6;
        for(let r=0;r<=count;r++){
          const w=r/count,at=i+cols*(r+(roma?k*6:0));
          let y,z;
          if(k===0){
            y=low+gap*w;
            z=edge+(closed?0:(.00046-edge)*4*w*(1-w));
          }else if(k===1){
            // Keep the complete upper edge flush with the opening. A
            // shared column layout prevents the cavity cutting the teeth.
            const f=rows*(1-enamel*(1-w));
            const row=Math.min(Math.floor(f),rows-1),t=f-row;
            const b=row*cols+i;
            y=high-gap*enamel*(1-w);
            const surface=open.getZ(b)*(1-t)+open.getZ(b+cols)*t;
            p.setXYZ(at,x,y,surface+.00027*(1-w)*smoothstep(enamel,0,.09));
            continue;
          }else{
            const lower=roma?k===2:k===3,h=lower?w:1-w;
            const height=lower?(roma?.0045:.00395):((roma?.0031:.00275)+.00087*cupid);
            const width=height*pow(fade,.64)*(round?1.15:1);
            y=lower?low-width*(1-h):high+width*(1-h);
            // A blend travels along the chord between two cheek
            // samples. Tuck the last row under the skin, including at
            // intermediate weights where that chord crosses the face.
            z=h===0 ? -.00098 : -.00027+(edge+.00027)*smoothstep(h,.04,.87)
              +sin(PI*h)*(lower?.00141:.00110)*fade;
          }
          p.setXYZ(at,x,y,depth(x,y)+z);
        }
      }
    }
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
  material.customProgramCacheKey=()=> 'studio-oral-depth-v3-'+roma;
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 oral; varying vec4 vOral;\n'+shader.vertexShader.replace(
      '#include <morphtarget_vertex>','#include <morphtarget_vertex>\nvOral=vec4(oral,transformed.x*1000.);');
    shader.fragmentShader='varying vec4 vOral;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        float arc=abs(vOral.x), v=vOral.y, x=abs(vOral.w);
        float edge=smoothstep(.42,1.,arc);
        if(vOral.z<.5){
          // Occlusion between the cheeks and the receding tongue.
          float tongue=(1.-smoothstep(.03,.60,v+.55*arc*arc))*smoothstep(.0,.21,v);
          diffuseColor.rgb=mix(vec3(.075,.013,.012),vec3(.295,.075,.065),tongue)*(1.-.22*edge);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.061,.036),smoothstep(.77,1.,arc));
        }else if(vOral.z<1.5){
          float aa=clamp(fwidth(x)*.7,.04,1.75);
          float gap=min(min(x,abs(x-8.25)),min(abs(x-14.7),abs(x-20.)));
          float enamel=1.-smoothstep(.08,.38+aa,gap);
          float bevel=exp(-gap*gap*.48);
          float cut=clamp(.15*bevel+.039*edge,.0,.23);
          // A fine sliver of enamel can flash white across a whole
          // pixel at phone scale. Fade only that subpixel highlight.
          float coverage=1./max(1.,fwidth(v));
          float rim=smoothstep(cut-.04,cut+.08,v)*coverage;
          float bright=(1.-.16*bevel-.18*enamel)*(1.-.48*edge-.26*v*v);
          diffuseColor.rgb=mix(vec3(.067,.021,.015),vec3(.79,.703,.58)*bright,rim);
        }else{
          float h=vOral.z<2.5?v:1.-v;
          float a=11.*vOral.w+.74*sin(2.*vOral.w+3.2*h);
          float fine=(1.-smoothstep(.9,3.5,fwidth(a)))*sin(a);
          vec3 outer=${roma?'vec3(.60,.255,.147)':'vec3(.70,.345,.176)'};
          vec3 rose=${roma?'vec3(.53,.149,.108)':'vec3(.48,.165,.106)'};
          vec3 lip=mix(outer,rose,smoothstep(.06,.47,h));
          float core=1.-smoothstep(.71,1.,h);
          lip*=mix(.46,1.,core)*(1.-.19*edge+.041*fine);
          lip*=vOral.z<2.5?1.04:.90;
          diffuseColor.rgb=mix(lip,outer,smoothstep(.86,1.,arc)*.61);
        }`);
    shader.fragmentShader=shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `if(vOral.z>1.5){
         vec3 viewer=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
         float lobe=pow(max(0.,dot(normalize(normal),normalize(viewer+vec3(-.12,.18,1.)))),28.);
         outgoingLight+=vec3(.061,.038,.029)*lobe*(1.-smoothstep(.4,1.,abs(vOral.x)));
       }
       #include <opaque_fragment>`);
  };
}
