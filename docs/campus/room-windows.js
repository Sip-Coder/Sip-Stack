// The shared room is 20 × 16 m. Map its eye position onto each building's
// footprint; the terrace faces north and the archives open to the west.
// Columns: centre X/Y/Z, half width/depth, entrance rotation, facade trim.
const buildings={
  cask:       [-34,2,-8,12,7,0,1],
  source:     [-35,4,-56,18,6,0,.85],
  energy:     [62,0,-9,12,6,0,.79],
  culture:    [30,0,39,13,5,Math.PI,1.12],
  clocktower: [54,3,-48,17,8,0,1.32],
  mill:       [14.1,3,-73.5,5.6,5.5,0,.72],
  library:    [23,3,-46,9.6,9.6,-Math.PI/2,.94]
};

// A single campus pass supplies every pane, including windows on adjacent
// walls. Sample by viewing ray so the scene stays continuous across mullions
// and pans smoothly even between updates of the lower-resolution outdoor view.
export function roomWindows(T,id){
  const [x,y,z,w,d,yaw,trim]=buildings[id];
  const orientation=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);
  const target=new T.WebGLRenderTarget(1,1);
  const rays=new T.Matrix4();
  const material=new T.ShaderMaterial({
    uniforms:{campus:{value:target.texture},rays:{value:rays}},
    vertexShader:`
      varying vec3 ray;
      varying vec2 pane;
      uniform mat4 rays;
      void main(){
        vec4 here=modelMatrix*instanceMatrix*vec4(position,1.);
        vec4 v=rays*vec4(here.xyz-cameraPosition,0.);
        ray=vec3(v.xy,v.w);
        pane=uv;
        gl_Position=projectionMatrix*viewMatrix*here;
      }`,
    fragmentShader:`
      uniform sampler2D campus;
      varying vec3 ray;
      varying vec2 pane;
      void main(){
        vec2 uv=.5+.5*ray.xy/ray.z;
        vec3 garden=texture2D(campus,uv).rgb;
        vec2 rim=min(pane,1.-pane);
        float glint=1.-smoothstep(0.,.074,min(rim.x,rim.y));
        gl_FragColor=vec4(garden*vec3(.94,.99,1.)+vec3(.012,.018,.019)*glint,1.);
        #include <colorspace_fragment>
      }`
  });
  const panes=[];
  function pane(X,Y,Z,W,angle,H=2.72){
    const side=Math.abs(Math.sin(angle))>.5;
    const size=new T.Vector3(side?.08:W,H,side?W:.08);
    panes.push(new T.Box3().setFromCenterAndSize(new T.Vector3(X,Y,Z),size));
    return material;
  }

  function skylight(X,Y,Z,W,D){
    panes.push(new T.Box3().setFromCenterAndSize(new T.Vector3(X,Y,Z),new T.Vector3(W,.14,D)));
    return material;
  }

  // The buildings are batched with the rest of the campus. Clip the
  // intersection of four planes instead of hiding a shared mesh, which
  // would remove neighbouring architecture, vehicles and street furniture.
  const planes=[
    new T.Plane(new T.Vector3(1,0,0),-x-w-trim),
    new T.Plane(new T.Vector3(-1,0,0),x-w-trim),
    new T.Plane(new T.Vector3(0,0,1),-z-d-trim),
    new T.Plane(new T.Vector3(0,0,-1),z-d-trim)
  ];
  const clipped=new Set();
  const frustum=new T.Frustum(),matrix=new T.Matrix4(),projection=new T.Matrix4();
  const eye=new T.Vector3(),aim=new T.Quaternion(),inverse=new T.Quaternion();
  let captured=-Infinity,night,elapsed=0;
  function draw(k,renderer,t,dt){
    const {camera,scene,state}=k;
    // The vaults have solid walls. Keep the view alive on the open stair.
    if(camera.position.y<0&&camera.position.x>-6.6)return;
    const light=state.quality==='light',high=state.quality==='high';
    const {width,height}=renderer.domElement;
    const scale=Math.min(1,(high?1360:light?680:960)/Math.max(width,height));
    const W=Math.max(1,Math.round(width*scale)),H=Math.max(1,Math.round(height*scale));
    elapsed+=dt;
    if(night===k.twilight&&target.width===W&&target.height===H&&
       projection.equals(camera.projectionMatrix)&&t-captured<(light?.1:1/15)&&
       eye.distanceToSquared(camera.position)<(state.reduced?.003:.044)&&
       aim.angleTo(camera.quaternion)<.085*Math.min(camera.aspect,1))return;
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    if(!panes.some(box=>frustum.intersectsBox(box)))return;

    target.setSize(W,H);
    eye.copy(camera.position);aim.copy(camera.quaternion);
    projection.copy(camera.projectionMatrix);
    captured=t;night=k.twilight;
    const oldTarget=renderer.getRenderTarget(),shadows=renderer.shadowMap.enabled;
    const local=renderer.localClippingEnabled;
    try{
      // Include an overscan border for head turns between outdoor frames.
      camera.projectionMatrix.premultiply(matrix.makeScale(.8,.8,1));
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      rays.makeRotationFromQuaternion(inverse.copy(aim).invert()).premultiply(camera.projectionMatrix);
      let across=eye.x*w/10,altitude=eye.y;
      if(id==='culture'){
        // The market occupies the west half of the shared street frontage.
        // Solenne spans both halves. Interpolate on the stairs to avoid a
        // jump in the view when the walker changes floors.
        const ground=eye.x>10?.2+(eye.x-10)*.8:.66*eye.x-6.4;
        const upper=T.MathUtils.smoothstep(eye.y,1.8,6.1);
        across=T.MathUtils.lerp(ground,across,upper);
        altitude=eye.y-.87*upper;
      }
      camera.position.set(across,altitude,eye.z*d/8).applyQuaternion(orientation);
      camera.position.x+=x;camera.position.y+=y;camera.position.z+=z;
      camera.quaternion.premultiply(orientation);
      camera.updateMatrixWorld();
      k.frame(t,Math.min(elapsed,.2));elapsed=0;
      if(!clipped.size)scene.traverse(({material})=>{
        if(!material)return;
        for(const m of Array.isArray(material)?material:[material]){
          if(!m.isShaderMaterial&&!m.clippingPlanes)clipped.add(m);
        }
      });
      for(const m of clipped){m.clippingPlanes=planes;m.clipIntersection=true}
      renderer.localClippingEnabled=true;
      renderer.shadowMap.enabled=false;
      renderer.setRenderTarget(target);
      renderer.render(scene,camera);
    }finally{
      renderer.setRenderTarget(oldTarget);
      renderer.shadowMap.enabled=shadows;
      renderer.localClippingEnabled=local;
      for(const m of clipped){m.clippingPlanes=null;m.clipIntersection=false}
      camera.position.copy(eye);camera.quaternion.copy(aim);
      camera.projectionMatrix.copy(projection);
      camera.projectionMatrixInverse.copy(projection).invert();
      camera.updateMatrixWorld();
    }
  }
  return {pane,skylight,draw,dispose(){target.dispose();clipped.clear()}};
}
