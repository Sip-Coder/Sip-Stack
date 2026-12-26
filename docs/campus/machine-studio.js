// Studio resources are shared by the different assembly factories. Cache
// only immutable pixels between inspections, never a live WebGL texture.
import {paintContext,paintedTexture} from './surface-texture.js';

const {sin,cos,abs,max,min,round,PI}=Math;
const pixels=new Map();
const limit=n=>min(1,max(0,n));

// A linear HDR panorama. Broad softboxes give metal cylinders a graduated
// reflection, with narrow strip lights and dark flags to describe a bevel.
export function reflections(T){
  const w=512,h=256;
  if(!pixels.has('studio')){
    const data=new Uint16Array(w*h*4);
    const panels=[
      // x, y, half width and height, feather, radiance, warm/cool tint
      [35,155,24,39,4,2.6,.07],[63,149,2,41,1,5,.14],
      [101,158,20,51,5,.025,-.08],[148,142,10,55,3,1.4,-.11],
      [173,144,3,47,1,5,-.14],[217,154,20,52,6,.012,-.06],
      [252,136,8,36,3,1.35,.08],[265,146,3,48,1,3.6,.09],
      [308,134,23,52,4,.022,-.13],[357,147,20,45,4,2.4,-.14],
      [394,149,9,45,4,.028,.05],[420,141,3,39,1,3.2,.09],
      [457,158,23,47,4,3.65,.055],[492,137,7,50,2,.016,.1],
      [343,211,70,10,6,1.55,.03],[139,210,52,11,4,1.65,0]
    ];
    const half=T.DataUtils.toHalfFloat;
    function write(i,light,tint){
      data[i]=half(light*(1+tint));
      data[i+1]=half(light);
      data[i+2]=half(light*(1-tint*1.4));
      data[i+3]=0x3c00;
    }
    function ambient(y){
      const ground=limit((123-y)/53);
      return [.044+.30*ground+.25*limit((y-144)/96),ground*.18-.06];
    }
    for(let y=0;y<h;y++){
      const [light,tint]=ambient(y),start=y*w*4;
      write(start,light,tint);
      for(let x=1;x<w;x*=2)data.copyWithin(start+4*x,start,start+4*x);
    }
    for(const [cx,cy,dx,dy,edge,power,t] of panels){
      for(let y=cy-dy;y<cy+dy;y++){
        const [light,tint]=ambient(y),v=abs(y-cy);
        for(let x=cx-dx;x<cx+dx;x++){
          const u=abs(x-cx),weight=limit(min(dx-u,dy-v)/edge);
          const target=power*(1-.29*(u/dx)**2-.18*(v/dy)**2);
          write((x+w*y)*4,light+(target-light)*weight,tint+(t-tint)*weight);
        }
      }
    }
    pixels.set('studio',data);
  }
  const texture=new T.DataTexture(pixels.get('studio'),w,h,T.RGBAFormat,T.HalfFloatType);
  texture.mapping=T.EquirectangularReflectionMapping;
  texture.needsUpdate=true;
  return texture;
}

// A pair of packed height/roughness channels. Cutting lines run around
// the circumference of spun steel. Oak fibres wander along the staves.
function grain(T,kind){
  const n=512,oak=kind==='oak';
  if(!pixels.has(kind)){
    const surface=new Uint8Array(n*n*2);
    const colour=oak?new Uint8Array(n*n*4):null;
    let seed=4389;
    const noise=()=>(seed=seed*16807%2147483647)/2147483647-.5;
    for(let y=0;y<n;y++){
      const v=2*PI*y/n,brush=noise();
      const bend=.029*sin(v)+.0067*sin(3*v)+.0016*cos(5*v);
      for(let x=0;x<n;x++){
        const i=y*n+x,u=2*PI*x/n;
        if(oak){
          const pos=u+bend*(1+.44*cos(4*u));
          const rings=pos*14+sin(pos*5+sin(v)*.23)*1.8+.26*sin(pos*33);
          const rays=sin(pos*126+1.9*cos(pos*13)+sin(4*v)*1.7);
          const pore=noise()>.44?-.29:0;
          const f=.52+.14*sin(rings)+.12*cos(rings*2)+.09*rays+.08*sin(pos*4)+pore+.14*noise();
          surface[i*2]=round(255*limit(f));
          surface[i*2+1]=round(243-48*f);
          const l=limit(.63+.41*f+.04*sin(4*pos+v))*255;
          colour[i*4]=l;colour[i*4+1]=l*.967;colour[i*4+2]=l*.91;colour[i*4+3]=255;
        }else{
          const f=brush*(.64+.21*sin(4*u+v))+.13*sin(7*v)+.24*noise();
          surface[i*2]=round(255*limit(.5+f));
          surface[i*2+1]=round(255*limit(.82-.33*f));
        }
      }
    }
    pixels.set(kind,{surface,colour});
  }
  const {surface,colour}=pixels.get(kind);
  function tile(data,format){
    const map=new T.DataTexture(data,n,n,format);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
    map.anisotropy=2;map.generateMipmaps=true;map.needsUpdate=true;
    return map;
  }
  const finish={surface:tile(surface,T.RGFormat)};
  if(colour){
    finish.colour=tile(colour,T.RGBAFormat);
    finish.colour.colorSpace=T.SRGBColorSpace;
  }
  return finish;
}

// Preserve the original colour coding, cutaways and animated opacity.
// Use the upstream finish tags, including on merged, vertex-coloured parts.
export function finishMachine(T,root,bench){
  const seen=new Set(),labels=new Map();
  let metal,wood;
  function finish(m){
    if(seen.has(m))return;
    seen.add(m);
    if(m.map?.isCanvasTexture){
      const label=m.map;
      if(!labels.has(label)){
        const tex=paintedTexture(label.image,2);
        tex.colorSpace=label.colorSpace;
        labels.set(label,tex);
      }
      m.map=labels.get(label);
    }
    if(!m.isMeshStandardMaterial)return;
    const tag=m.userData.surfaceFinish,hex=m.color.getHex();
    if(tag==='steel'||bench&&m.metalness>.6){
      const copper=hex===0xd19365 || hex===0xc06c39;
      const brass=hex===0xc7ad76 || hex===0xe2aa55;
      metal??=grain(T,'brushed');
      m.bumpMap=m.roughnessMap=metal.surface;
      m.bumpScale=copper?.003:.0013;
      m.metalness=max(m.metalness,.83);
      m.roughness=copper?.31:brass?.245:hex===0xe0e1d1?.255:.335;
      m.envMapIntensity=1.17;
      if(copper)m.color.setHex(0xe49c70);
      if(brass)m.color.setHex(0xe9bd70);
    }else if(tag==='wood'||bench&&(hex===0x95512b||hex===0xc28a4d)){
      wood??=grain(T,'oak');
      m.map=wood.colour;
      m.bumpMap=m.roughnessMap=wood.surface;
      m.bumpScale=.018;m.roughness=.63;m.envMapIntensity=.6;
    }else if(tag==='paint'){
      const rubber=hex===0x263136;
      m.metalness=rubber?0:.11;
      m.roughness=rubber?.91:.30;
      m.bumpScale=rubber?.006:.0018;
    }else if(m.name==='Machined hardware finish'){
      m.roughness=.25;m.metalness=.84;m.envMapIntensity=1.12;
    }else if(hex===0x551b30&&m.roughness===.38){
      // The visible cross-section of the cellar's red wine.
      m.roughness=.17;m.envMapIntensity=1.45;
    }else if(m.transparent&&m.opacity<=.58&&m.roughness<=.36){
      // A grazing reflection at the edge of a sight glass. No second
      // transmission pass, and the contents remain visible head-on.
      const glass=m.opacity<=.42;
      m.envMapIntensity=glass?2.1:1.35;
      m.roughness=min(m.roughness,glass?.13:.2);
      if(m.onBeforeCompile!==T.Material.prototype.onBeforeCompile)return;
      m.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          float facing = clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
          float edge = pow(1.-facing,3.);
          float rim = edge*smoothstep(.0,.12,diffuseColor.a);
          diffuseColor.a += rim*(1.-diffuseColor.a)*.83;
          outgoingLight += vec3(.17,.21,.24)*rim;
          #include <opaque_fragment>`);
      };
    }
  }
  root.traverse(o=>{
    if(!o.isMesh)return;
    if(Array.isArray(o.material))o.material.forEach(finish);else finish(o.material);
  });
  // The catalogue disposes its own maps. Standalone teaching benches
  // own only their original geometries and materials.
  return ()=>{
    if(bench){
      metal?.surface.dispose();wood?.surface.dispose();wood?.colour.dispose();
      for(const tex of labels.values())tex.dispose();
    }
  };
}

// Project the parked machine's underside onto a small height field. A raised
// vessel casts a broad, soft shadow while its feet get dark contact edges.
// Baked once into the deck, so turning the camera needs no extra GPU pass.
export function contactShadow(T,root,center,seat,radius){
  const n=160,s=n/(2*radius),height=new Float32Array(n*n).fill(1);
  const p=new T.Vector3(),matrix=new T.Matrix4();
  function project(g,world,soften){
    const attr=g.attributes.position,idx=g.index?.array;
    const points=new Float32Array(attr.count*3);
    for(let i=0;i<attr.count;i++){
      p.fromBufferAttribute(attr,i).applyMatrix4(world);
      points[i*3]=(p.x-center.x)*s+(n-1)*.5;
      points[i*3+1]=(p.z-center.z)*s+(n-1)*.5;
      points[i*3+2]=max(0,(p.y-seat)/radius)+soften;
    }
    for(let i=0;i<(idx?.length??attr.count);i+=3){
      const a=3*(idx?idx[i]:i),b=3*(idx?idx[i+1]:i+1),c=3*(idx?idx[i+2]:i+2);
      const ha=points[a+2],hb=points[b+2],hc=points[c+2];
      if(min(ha,hb,hc)>.85)continue;
      const ax=points[a],ay=points[a+1],bx=points[b],by=points[b+1],cx=points[c],cy=points[c+1];
      const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,det=ux*vy-uy*vx;
      if(abs(det)<1e-6)continue;
      const left=max(0,Math.ceil(min(ax,bx,cx))),right=min(n-1,max(ax,bx,cx));
      const top=max(0,Math.ceil(min(ay,by,cy))),bottom=min(n-1,max(ay,by,cy));
      for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
        const u=((x-ax)*vy-(y-ay)*vx)/det,v=((y-ay)*ux-(x-ax)*uy)/det;
        if(u<0||v<0||u+v>1)continue;
        const j=y*n+x;
        height[j]=min(height[j],ha+u*(hb-ha)+v*(hc-ha));
      }
    }
  }
  root.traverseVisible(o=>{
    if(!o.isMesh||o.userData.demoParticle)return;
    // A glass jar can be the only part on the deck. Give it a faint
    // penumbra without the opaque outline of a metal foot.
    const opacity=o.material.transparent?o.material.opacity:1;
    if(opacity<.1)return;
    const soften=(1-opacity)*.18;
    if(!o.isInstancedMesh)return project(o.geometry,o.matrixWorld,soften);
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,matrix);
      project(o.geometry,matrix.premultiply(o.matrixWorld),soften);
    }
  });

  // Running box filter, transposed so the next pass blurs the other axis.
  const a=new Float32Array(n*n),b=new Float32Array(n*n),alpha=new Float32Array(n*n);
  function blur(input,output,r){
    for(let y=0;y<n;y++){
      const row=y*n;
      let sum=0;
      for(let x=-r;x<n;x++){
        if(x+r<n)sum+=input[row+x+r];
        if(x>r)sum-=input[row+x-r-1];
        if(x>=0)output[x*n+y]=sum/(r*2+1);
      }
    }
  }
  for(const [r,falloff,power] of [[1,34,.64],[4,9,.36],[10,3,.33]]){
    for(let i=0;i<a.length;i++)a[i]=height[i]<1?Math.exp(-height[i]*falloff):0;
    blur(a,b,r);blur(b,a,r);blur(a,b,r);blur(b,a,r);
    for(let i=0;i<a.length;i++)alpha[i]+=power*a[i];
  }
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=n;
  const context=paintContext(sheet),image=context.createImageData(n,n);
  for(let i=0;i<alpha.length;i++)image.data[i*4+3]=round(255*min(.8,alpha[i]));
  context.putImageData(image,0,0);
  return sheet;
}
