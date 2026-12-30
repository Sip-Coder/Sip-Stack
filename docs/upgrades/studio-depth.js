import * as T from 'three';

// Loaded on the mid and high tiers only. A floor pass gives every shoe its
// own soft contact shadow. The high tier also renders into a linear buffer,
// finds the creases in its depth and applies the film curve afterwards.
const vertexShader='varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';

function screen(uniforms,fragmentShader,extra) {
  return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:'varying vec2 vUv;\n'+fragmentShader,
    depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false,...extra});
}

function painter(renderer) {
  const triangle=new T.BufferGeometry();
  triangle.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0],3));
  triangle.setAttribute('uv',new T.Float32BufferAttribute([0,0, 2,0, 0,2],2));
  const sheet=new T.Mesh(triangle), scene=new T.Scene(), camera=new T.Camera();
  sheet.frustumCulled=false;
  scene.add(sheet);
  function paint(material,target) {
    sheet.material=material;
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
  }
  paint.dispose=()=>triangle.dispose();
  return paint;
}

// Look up through the floor at the lowest part of the actor. The nearest
// surface is darkest, and a lifted foot fades as it leaves the ground.
export function createContact(renderer,scene) {
  const paint=painter(renderer), size=192, reach=.26;
  const options={depthBuffer:false,generateMipmaps:false};
  const near=new T.WebGLRenderTarget(size,size,{generateMipmaps:false}), soft=new T.WebGLRenderTarget(size,size,options);
  const camera=new T.OrthographicCamera(-.5,.5,.5,-.5,-.012,reach);
  camera.rotation.x=Math.PI/2;
  const depth=new T.MeshDepthMaterial({side:T.DoubleSide});
  const blur=screen({map:{value:null},stride:{value:new T.Vector2()}},`
    uniform sampler2D map; uniform vec2 stride;
    void main() {
      float sum=0., total=0.;
      for(int i=-6;i<=6;i++) {
        float w=exp(-float(i*i)*.075);
        sum+=w*texture2D(map,vUv+stride*float(i)).r;
        total+=w;
      }
      gl_FragColor=vec4(vec3(sum/total),1.);
    }`);
  const patch=new T.Mesh(new T.PlaneGeometry(),new T.ShaderMaterial({
    uniforms:{map:{value:near.texture}},transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`
      uniform sampler2D map; varying vec2 vUv;
      void main() {
        // The floor camera runs along +z and the patch along -z.
        float touch=texture2D(map,vec2(vUv.x,1.-vUv.y)).r;
        vec2 rim=smoothstep(vec2(0.),vec2(.1),vUv)*smoothstep(vec2(0.),vec2(.1),1.-vUv);
        gl_FragColor=vec4(.025,.018,.04,.9*touch*rim.x*rim.y);
      }`
  }));
  patch.rotation.x=-Math.PI/2;
  patch.visible=false;
  // Draw over the broad falloff that shares this height.
  patch.renderOrder=1;
  scene.add(patch);
  return {
    patch,
    place(width,length,y) {
      patch.scale.set(width,length,1);
      patch.position.set(0,y+.0006,0);
      camera.position.y=y;
      Object.assign(camera,{left:-width/2,right:width/2,top:length/2,bottom:-length/2});
      camera.updateProjectionMatrix();
    },
    render() {
      const {enabled}=renderer.shadowMap, {environment}=scene;
      const seen=scene.children.filter(node=>node.isMesh && node.visible);
      for(const node of seen) node.visible=false;
      renderer.shadowMap.enabled=false;
      scene.environment=null;
      scene.overrideMaterial=depth;
      try {
        renderer.setRenderTarget(near);
        renderer.clear();
        renderer.render(scene,camera);
      } finally {
        scene.overrideMaterial=null;
        scene.environment=environment;
        renderer.shadowMap.enabled=enabled;
        for(const node of seen) node.visible=true;
      }
      blur.uniforms.map.value=near.texture;
      blur.uniforms.stride.value.set(1/size,0);
      paint(blur,soft);
      blur.uniforms.map.value=soft.texture;
      blur.uniforms.stride.value.set(0,1/size);
      paint(blur,near);
      renderer.setRenderTarget(null);
    },
    dispose() {
      patch.removeFromParent();
      patch.geometry.dispose();
      for(const item of [patch.material,depth,blur,near,soft,paint]) item.dispose();
    }
  };
}

const occlusionShader=`
  uniform highp sampler2D depthMap;
  uniform vec2 extent, texel, range;
  uniform float reach, focus;
  vec3 at(vec2 uv) {
    float d=texture2D(depthMap,uv).r;
    return vec3(uv*extent,-(range.x+d*(range.y-range.x)));
  }
  void main() {
    float d=texture2D(depthMap,vUv).r;
    if(d>=1.) { gl_FragColor=vec4(1.,9.,0.,1.); return; }
    vec3 p=at(vUv);
    // Take each slope from the closer neighbour so a silhouette does not
    // bend the normal of the surface in front of it.
    vec3 l=p-at(vUv-vec2(texel.x,0.)), r=at(vUv+vec2(texel.x,0.))-p;
    vec3 b=p-at(vUv-vec2(0.,texel.y)), t=at(vUv+vec2(0.,texel.y))-p;
    vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t));
    vec2 cell=mod(gl_FragCoord.xy,4.);
    float phase=(cell.x+4.*mod(cell.y*2.+cell.x,4.))*.3927, sum=0.;
    for(int i=0;i<TAPS;i++) {
      float k=(float(i)+.5)/float(TAPS), a=phase+float(i)*2.39996;
      vec3 v=at(vUv+vec2(cos(a),sin(a))*sqrt(k)*reach/extent)-p;
      float far=dot(v,v), near=max(0.,1.-far/(reach*reach));
      sum+=near*max(0.,dot(v,n)*inversesqrt(far+1e-9)-.12);
    }
    gl_FragColor=vec4(max(0.,1.-2.3*sum/float(TAPS)),-p.z-focus,0.,1.);
  }`;

const developShader=`
  uniform sampler2D colorMap, creaseMap;
  uniform highp sampler2D depthMap;
  uniform vec2 texel, range;
  uniform float strength, focus;
  void main() {
    vec4 ink=texture2D(colorMap,vUv);
    if(ink.a<=.001) { gl_FragColor=vec4(0.); return; }
    ink.rgb/=ink.a;
    float d=texture2D(depthMap,vUv).r;
    if(strength>0. && d<1.) {
      // A 4 x 4 box removes the 4 x 4 rotation pattern. Skip samples from
      // another surface so an ear cannot darken the wall of hair behind it.
      float z=range.x+d*(range.y-range.x)-focus, sum=0., total=.0001;
      for(int y=0;y<4;y++) for(int x=0;x<4;x++) {
        vec2 s=texture2D(creaseMap,vUv+(vec2(float(x),float(y))-1.5)*texel).rg;
        float w=max(.0001,1.-abs(s.g-z)*45.);
        sum+=w*s.r; total+=w;
      }
      // Occlusion belongs to ambient light. Let the key burn through it and
      // keep the bounce between two warm surfaces warm.
      float light=dot(ink.rgb,vec3(.2126,.7152,.0722));
      float open=mix(1.,sum/total,strength*(1.-.55*smoothstep(.25,.9,light)));
      vec3 hue=ink.rgb/max(.001,max(ink.r,max(ink.g,ink.b)));
      ink.rgb*=pow(vec3(max(.02,open)),1.35-.7*hue);
    }
    gl_FragColor=ink;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb*=ink.a;
  }`;

export function createDevelop(renderer) {
  const paint=painter(renderer);
  let ink, crease;
  const shared={depthMap:{value:null},range:{value:new T.Vector2()},focus:{value:0}};
  const find=screen({...shared,extent:{value:new T.Vector2()},texel:{value:new T.Vector2()},reach:{value:0}},
    occlusionShader,{defines:{TAPS:12}});
  const develop=screen({...shared,colorMap:{value:null},creaseMap:{value:null},texel:{value:new T.Vector2()},
    strength:{value:0}},developShader,{toneMapped:true});
  function release() {
    ink?.depthTexture.dispose();
    ink?.dispose();
    crease?.dispose();
    ink=crease=null;
  }
  return {
    occlusion:true,
    release,
    target(width,height) {
      if(ink?.width!==width || ink.height!==height) {
        release();
        ink=new T.WebGLRenderTarget(width,height,{type:T.HalfFloatType,samples:4,generateMipmaps:false,
          depthTexture:new T.DepthTexture(width,height)});
        // Full resolution on a 1x display, half on a Retina one.
        const share=height>1100?.5:1;
        crease=new T.WebGLRenderTarget(Math.ceil(width*share),Math.ceil(height*share),
          {type:T.HalfFloatType,format:T.RGFormat,depthBuffer:false,generateMipmaps:false});
        shared.depthMap.value=ink.depthTexture;
        develop.uniforms.colorMap.value=ink.texture;
        develop.uniforms.creaseMap.value=crease.texture;
        for(const pass of [find,develop]) pass.uniforms.texel.value.set(1/crease.width,1/crease.height);
      }
      return ink;
    },
    // The caller has already set the viewport and scissor of its own pane.
    present(camera,distance) {
      const tall=(camera.top-camera.bottom)/camera.zoom;
      shared.range.value.set(camera.near,camera.far);
      shared.focus.value=distance;
      develop.uniforms.strength.value=this.occlusion?1.05:0;
      if(this.occlusion) {
        find.uniforms.extent.value.set((camera.right-camera.left)/camera.zoom,tall);
        find.uniforms.reach.value=Math.min(.075,tall*.1);
        paint(find,crease);
      }
      paint(develop,null);
    },
    dispose() {
      release();
      find.dispose();
      develop.dispose();
      paint.dispose();
    }
  };
}
