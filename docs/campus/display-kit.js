import {paintContext,paintedTexture} from './surface-texture.js';

// Bake static parts in bench space. A handle or rivet costs triangles, never
// an extra material or draw. The finish attribute varies between parts.
function surfaces(T,clear=false){
  const m=new T.MeshPhongMaterial({vertexColors:true,shininess:48,specular:0x534534,
    side:clear?T.FrontSide:T.DoubleSide,transparent:clear,opacity:clear?.31:1,depthWrite:!clear});
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float finish; varying vec4 localFinish;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nlocalFinish=vec4(position,finish);');
    shader.fragmentShader='varying vec4 localFinish;\n'+shader.fragmentShader
      .replace('#include <specularmap_fragment>',`
        #include <specularmap_fragment>
        float finish=localFinish.w;
        specularStrength*=finish<.5?.13:finish<1.5?1.4:finish<2.5?.06:1.8;
      `).replace('#include <opaque_fragment>',`
        vec3 p=localFinish.xyz;
        if(finish>1.5 && finish<2.5){
          // Follow the stave on the vertical grain, and the run of the
          // plank on shelves, barrel heads and horizontal framing.
          float across=abs(inverseTransformDirection(normal,viewMatrix).y);
          float u=across>.65?p.z:p.x+.64*p.z;
          float along=across>.65?p.x:p.y;
          float grain=u*490.+2.1*sin(u*56.+along*4.)+.53*sin(u*128.+along*13.);
          outgoingLight*=.97+.078*sin(grain)+.036*sin(grain*2.37)+.06*cos(u*97.+along*2.);
        }
        if((finish>.5 && finish<1.5)||finish>2.5){
          vec3 eye=normalize(vViewPosition);
          vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
          float rim=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
          // Broad, broken bands of sky and paving, with tall workshop lights.
          // Reflection strength follows the current time-of-day lighting.
          // Irregular shallow impressions on formed copper break up the
          // reflection without displacing its silhouette or crawling at distance.
          float copper=smoothstep(.16,.51,diffuseColor.r-diffuseColor.g);
          vec3 facet=p*293.;
          float grainFade=1.-smoothstep(1.,5.,length(fwidth(facet)));
          vec3 ripple=sin(facet.yzx+1.3*sin(facet.zxy*.67))*cos(facet+sin(facet.zxy*1.7));
          ray+=copper*(.036*grainFade*ripple+.009*sin(p*74.));
          float a=ray.x+.41*ray.z, b=ray.z-.21*ray.x;
          float window=1.-smoothstep(.015,.15,abs(a));
          window+=.31*(1.-smoothstep(.02,.28,abs(b-.22)));
          window+=.32*(1.-smoothstep(.0,.048,abs(a+.22)));
          window*=1.-.8*smoothstep(.48,.87,abs(ray.y));
          float h=ray.y+.026*sin(6.*ray.x+3.*ray.z);
          float yard=sin(17.*ray.x+31.*ray.z)*.034+sin(89.*ray.z)*.011;
          h+=yard;
          vec3 env=mix(vec3(.24,.23,.22),vec3(1.21,1.4,1.65),smoothstep(-.03,.3,h));
          env+=vec3(.77,.64,.49)*(1.-smoothstep(-.55,-.14,h));
          env+=vec3(1.22)*window+.46*rim;
          float stripe=p.y*1660.;
          float brushed=1.+.046*grainFade*ripple.y+.041*sin(stripe)*(1.-smoothstep(.5,3.,fwidth(stripe)));
          outgoingLight=outgoingLight*env*brushed
            +sqrt(max(vec3(0.),outgoingLight))*(window*.38+rim*.23);
          if(finish>2.5)diffuseColor.a+=.36*rim+.16*window;
        }
        #include <opaque_fragment>
      `);
  };
  return m;
}

// Decals share a single mipmapped sheet. Preserve each label's aspect ratio
// when painting so the lettering never stretches on a tall sample card.
function lettering(T){
  const sheet=document.createElement('canvas');
  const w=320,h=192,cols=4,rows=9;
  sheet.width=cols*w;sheet.height=rows*h;
  const ctx=paintContext(sheet),material=new T.MeshBasicMaterial();
  let i=0;
  function card(width,height,lines,bg,ink){
    const x=(i%cols)*w,y=Math.floor(i/cols)*h;
    if(++i>cols*rows)throw Error('Exhibit label sheet is full');
    const span=h*width/height;
    ctx.save();ctx.translate(x,y);ctx.scale(w/span,1);
    ctx.fillStyle=bg;ctx.fillRect(0,0,span,h);
    ctx.strokeStyle=ctx.fillStyle=ink;ctx.lineWidth=1.6;
    ctx.strokeRect(7,7,span-14,h-14);
    ctx.textAlign='center';ctx.textBaseline='middle';
    const line=(h-24)/lines.length;
    lines.forEach((s,j)=>{
      const font=Math.min(line*(j?.71:.82),span*1.68/Math.max(3,s.length));
      ctx.font=(j?'600 ':'bold ')+font+'px '+(j?'sans-serif':'Georgia,serif');
      ctx.fillText(s,span/2,12+line*(j+.52),span-24);
    });
    ctx.restore();
    const g=new T.PlaneGeometry(width,height),uv=g.attributes.uv;
    for(let j=0;j<4;j++)uv.setXY(j,(x+2+uv.getX(j)*(w-4))/sheet.width,1-(y+h-2-uv.getY(j)*(h-4))/sheet.height);
    return g;
  }
  function finish(){
    material.map=paintedTexture(sheet,4);
    material.map.colorSpace=T.SRGBColorSpace;
  }
  return {card,finish,material};
}

export function displays(k,instruments){
  const T=k.THREE,labels=lettering(T);
  const solid=surfaces(T),clear=surfaces(T,true);
  const shade=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide});
  const make=finish=>hex=>({finish,hex});
  const metal=make(1),wood=make(2),glass=make(3);
  const batches=[];
  k.tick(()=>{
    for(const {obj,count,far,outline} of batches){
      const distance=k.camera.position.distanceToSquared(obj.position);
      // Retain a solid counter behind the separately batched nameplates,
      // even in the overhead map. Only nearby models need the small parts.
      const distant=distance>(k.state.quality==='light'?43:65)**2;
      const visible=distant?outline:distance>16**2?far:count;
      obj.visible=visible>0;
      obj.geometry.setDrawRange(0,visible);
    }
  });
  function at(s,Y){
    const bins=new Map(),transform=new T.Matrix4(),angles=new T.Euler(),color=new T.Color();
    const f=s.angle?-1:1;
    const {gauge}=instruments.site(f,(x,y,z)=>[s.x+f*x,Y+y,s.z+f*z]);
    function put(g,x,y,z,c,yaw=0,pitch=0,roll=0,mat=c?.finish===3?clear:solid){
      transform.makeRotationFromEuler(angles.set(pitch,yaw,roll,'YXZ')).setPosition(x,y,z);
      g.applyMatrix4(transform);
      if(!g.attributes.normal)g.computeVertexNormals();
      if(!bins.has(mat))bins.set(mat,[]);
      g.computeBoundingSphere();
      bins.get(mat).push({g,c});
    }
    function finish(){
      for(const [mat,parts] of bins){
        // Put silhouettes first so the distant draw can skip fine fittings.
        parts.sort((a,b)=>b.g.boundingSphere.radius-a.g.boundingSphere.radius);
        const p=[],n=[],colors=[],styles=[],faces=[],uv=[];
        let far=0,outline=0;
        for(const {g,c} of parts){
          const {position,normal}=g.attributes,offset=p.length/3;
          color.setHex(c?.hex??c);
          for(let i=0;i<position.count;i++){
            p.push(position.getX(i),position.getY(i),position.getZ(i));
            if(mat===solid||mat===clear){
              n.push(normal.getX(i),normal.getY(i),normal.getZ(i));
              colors.push(color.r,color.g,color.b);
              styles.push(c?.finish??0);
            }else if(mat===shade)colors.push(.06,.022,.007,g.attributes.opacity.getX(i));
            else uv.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i));
          }
          if(g.index)for(const index of g.index.array)faces.push(offset+index);
          else for(let i=0;i<position.count;i++)faces.push(offset+i);
          if(g.boundingSphere.radius>=.096)far=faces.length;
          if(mat===solid&&g.boundingSphere.radius>=.316)outline=faces.length;
        }
        const geom=new T.BufferGeometry();
        for(const [name,data,size] of [['position',p,3],['normal',n,3],['color',colors,mat===shade?4:3],['finish',styles,1],['uv',uv,2]])
          if(data.length)geom.setAttribute(name,new T.Float32BufferAttribute(data,size));
        geom.setIndex(faces);geom.computeBoundingSphere();
        const obj=new T.Mesh(geom,mat);
        obj.name=s.id+' exhibit';
        obj.position.set(s.x,Y,s.z);obj.rotation.y=s.angle;
        obj.receiveShadow=obj.castShadow=mat===solid;
        if(mat===shade)obj.renderOrder=-1;
        k.scene.add(obj);batches.push({obj,count:faces.length,far,outline});
      }
    }
    function rod(a,b,r,c,n=10){
      const start=new T.Vector3(...a),delta=new T.Vector3(...b).sub(start);
      const mid=start.clone().addScaledVector(delta,.5);
      const g=new T.CylinderGeometry(r,r,delta.length(),n);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));
      put(g,...mid.toArray(),c);
    }
    function ring(x,y,z,r,wire,c,axis='y',n=32,sides=6){
      put(new T.TorusGeometry(r,wire,sides,n),x,y,z,c,axis==='x'?Math.PI/2:0,axis==='y'?Math.PI/2:0);
    }
    function shadow(x,z,rx,rz,y=.002){
      const g=new T.CircleGeometry(1,24).rotateX(-Math.PI/2).scale(rx,1,rz);
      const alpha=new Float32Array(g.attributes.position.count);alpha[0]=.86;
      g.setAttribute('opacity',new T.BufferAttribute(alpha,1));
      put(g,x,y,z,0,0,0,0,shade);
    }
    function label(x,y,z,w,h,lines,bg='#103c3a',ink='#fff1c7',yaw=0,pitch=0,roll=0){
      put(labels.card(w,h,lines,bg,ink),x,y,z,0,yaw,pitch,roll,labels.material);
    }
    return {T,metal,wood,glass,finish,rod,ring,shadow,label,gauge,mesh:(g,...args)=>put(g.clone(),...args),
      box:(x,y,z,w,h,depth,c,...a)=>put(new T.BoxGeometry(w,h,depth),x,y,z,c,...a),
      ball:(x,y,z,w,h,depth,c,n=12,...a)=>put(new T.SphereGeometry(1,n,Math.ceil(n*.6)).scale(w,h,depth),x,y,z,c,...a),
      tube:(x,y,z,r,h,c,n=24)=>put(new T.CylinderGeometry(r,r,h,n),x,y,z,c),
      disc:(x,y,z,r,h,c,n=24)=>put(new T.CylinderGeometry(r,r,h,n),x,y,z,c,0,Math.PI/2),
      pipe:(points,r,c,steps=24,n=8)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),steps,r,n),0,0,0,c),
      lathe:(x,y,z,profile,c,n=32,...a)=>put(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n),x,y,z,c,...a)};
  }
  return {at,finish:labels.finish};
}
