// Each swimming bird has one sculpted body and one articulated head.
// In bird space +X points along the beak, Y is up and Z spans the wings.
const {sin,cos,PI,abs,atan2}=Math, turn=2*PI;
export function sculpt(T) {
  const xyz=[],col=[],faces=[];
  function point(p,color,shade=1) {
    const c=new T.Color(color);
    col.push(c.r*shade,c.g*shade,c.b*shade);
    return xyz.push(...p)/3-1;
  }
  function surface(rows,n,fn) {
    for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
      const a=turn*i/n,k=fn(j/rows,cos(a),sin(a));
      if(j) {
        const b=i===n-1?k-i:k+1;
        faces.push(k-n,k,b,k-n,b,b-n);
      }
    }
  }
  function oval(x,y,z,rx,ry,rz,color,roll=0,n=8,lean=0) {
    const c=cos(roll),s=sin(roll);
    surface(Math.ceil(n*.55),n,(u,ca,sa)=>{
      const w=sin(u*PI),a=rx*w*ca,b=-ry*cos(u*PI);
      return point([x+a*c-b*s,y+b*c+a*s,z+rz*w*sa+lean*a],color,.64+.39*u);
    });
  }
  function neck(keys,color,n=10) {
    const curve=new T.CatmullRomCurve3(keys.map(([x,y,r])=>new T.Vector3(x,y,r)));
    surface(keys.length*3,n,(u,c,s)=>{
      const p=curve.getPoint(u),v=curve.getTangent(u);
      return point([p.x+p.z*c*v.y,p.y-p.z*c*v.x,p.z*s],color,.81+.19*u);
    });
  }
  function finish(mat,name) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setIndex(faces);
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,mat);mesh.name=name;
    return mesh;
  }
  return {oval,neck,finish};
}

export function bird(T,mat,kind){
  if(kind==='goose')return canadaGoose(T,mat);
  const swan=kind==='swan',young=kind==='duckling',drake=kind==='drake';
  const pearl=0xfff3d8, white=0xfffef3, dark=0x251a1f;
  const feather=swan?pearl:young?0xffd069:drake?0xb2a998:0xaf7441;
  const crown=swan?white:young?0xffd365:drake?0x0a604c:0xae7144;
  const body=sculpt(T), face=sculpt(T);
  const n=swan?12:young?7:10;
  body.oval(-.025,.072,0,.559,.269,.282,feather,0,n);
  body.oval(.295,.106,0,.257,.239,.234,swan?pearl:young?0xffda78:drake?0x7e3b29:0xad6836,.34,n);
  body.oval(-.49,.204,0,.237,.097,.126,swan?white:young?0xc3793e:0x513629,-.36,n);
  for(const side of [-1,1]) {
    const wingColor=swan?0xe5dfd4:young?0xb37536:drake?0x827569:0x754327;
    body.oval(-.092,.173,.185*side,.418,.189,.127,wingColor,-.22,n);
    if(!young) {
      // Primaries taper backward into the tail and overlap the flank.
      for(let i=0;i<7;i++) {
        const tone=swan?(i%2?white:pearl):i<2?0xf3d29c:i===2?0x1e4469:drake?0xb6a99d:0x9a6137;
        body.oval(-.047-i*.044,.128+.038*i,(.292-i*.008)*side,
          .257,.052,.041,tone,-.17-i*.032,6,.094*side);
      }
      for(let i=0;i<5;i++)body.oval(.146-i*.047,.221+i*.019,.261*side,.143,.05,.039,
        swan?0xfff9e9:drake?0x9b8c7d:0xd29a53,-.42,6,.094*side);
    }
  }
  if(swan) {
    body.neck([[.26,.087,.19],[.403,.268,.129],[.402,.442,.081],[.327,.647,.069],
      [.302,.831,.063],[.365,.964,.068],[.465,.977,.067]],white);
  } else {
    body.neck([[.245,.14,.18],[.349,.286,.166],[.356,.418,.141],[.384,.49,.132]],crown,8);
    if(drake)body.oval(.354,.349,0,.166,.043,.164,white,-.04);
  }
  const r=swan?.096:young?.214:.181;
  face.oval(0,0,0,1.25*r,r,r,crown,0,n);
  face.oval(.65*r,-.165*r,0,.69*r,.67*r,.823*r,crown,0,n);
  if(!swan&&!drake)face.oval(-.111*r,.62*r,0,1.02*r,.46*r,.738*r,young?0xcb8b45:0x774224,-.05);
  const bill=swan?0xf78035:drake?0xfcc647:young?0xf49444:0xdf9249;
  face.oval(1.64*r,-.41*r,0,.878*r,.292*r,.517*r,bill,-.24,8);
  face.oval(1.63*r,-.577*r,0,.893*r,.161*r,.455*r,swan?dark:0x86431e,-.244,6);
  if(swan)face.oval(1.184*r,.016*r,0,.32*r,.414*r,.527*r,dark,-.28,8);
  for(const s of [-1,1]){
    if(swan)face.oval(.822*r,.087*r,.677*r*s,.561*r,.245*r,.156*r,dark,-.24,8,-.426*s);
    if(!swan&&!drake)face.oval(-.116*r,.109*r,.92*r*s,.851*r,.118*r,.113*r,0x633521,-.012,8);
    face.oval(.41*r,.196*r,.937*r*s,.15*r,.151*r,.128*r,dark,0,6);
    face.oval(.454*r,.244*r,1.043*r*s,.051*r,.055*r,.038*r,white,0,5);
    if(!young)face.oval(1.71*r,-.262*r,.412*r*s,.117*r,.052*r,.031*r,dark,-.22,5);
  }
  const hull=body.finish(mat,kind),head=face.finish(mat,kind+' head');
  head.position.set(swan?.464:.393,swan?.976:.493,0);
  hull.add(head);
  return {hull,head};
}

function canadaGoose(T,mat){
  const body=sculpt(T),face=sculpt(T);
  const ink=0x15191d,snow=0xfffaeb;
  body.oval(-.011,.064,0,.603,.275,.284,0xc9b593,0,12);
  body.oval(.316,.15,0,.264,.219,.237,0xbca27c,.35,12);
  body.oval(-.5,.124,0,.199,.125,.17,snow,-.27,10);
  body.oval(-.599,.205,0,.219,.071,.125,ink,-.25,10);
  for(const s of [-1,1]){
    body.oval(-.131,.193,.174*s,.466,.158,.134,0x66503d,-.151,12);
    for(let i=0;i<6;i++) {
      const x=.103-i*.093,y=.151+i*.025,z=s*(.3-i*.011);
      body.oval(x,y,z,.18,.063,.033,0xd1b688,-.39,8,.09*s);
      body.oval(x+.013,y+.021,z+s*.005,.167,.057,.034,0x73583f,-.39,8,.09*s);
    }
  }
  body.neck([[.275,.147,.171],[.397,.316,.125],[.411,.519,.081],
    [.396,.73,.077],[.429,.854,.093],[.497,.882,.09]],ink,12);
  face.oval(0,0,0,.158,.131,.119,ink,0,12);
  face.oval(.108,-.024,0,.104,.076,.086,ink,-.14,10);
  face.oval(.222,-.048,0,.12,.04,.069,0x252729,-.16,10);
  face.oval(.225,-.071,0,.112,.018,.067,ink,-.11,8);
  // The white cheek patches join underneath the chin.
  face.oval(.021,-.089,0,.087,.038,.096,snow,-.28,10);
  for(const s of [-1,1]){
    face.oval(-.006,-.048,.1*s,.108,.047,.024,snow,-.4,10);
    face.oval(.046,.023,.11*s,.018,.018,.012,0xa07b49,0,8);
    face.oval(.048,.024,.117*s,.014,.013,.01,0x080606,0,8);
    face.oval(.052,.029,.126*s,.005,.005,.004,snow,0,6);
  }
  const hull=body.finish(mat,'goose'),head=face.finish(mat,'goose head');
  head.position.set(.492,.873,0);
  hull.add(head);
  return {hull,head};
}

// Contact shadow and two spreading wave fronts. Use the same long swell
// as the river to avoid detaching the wake when a wave passes under it.
function makeWakes(T,scene,count){
  const patch=new T.PlaneGeometry(3.45,2.74,7,5);
  patch.rotateX(-PI/2);patch.translate(-.97,0,0);
  const material=new T.ShaderMaterial({
    depthWrite:false, transparent:true, uniforms:{clock:{value:0}},
    vertexShader:`uniform float clock; varying vec2 xy;
      void main(){
        xy=position.xz;
        vec3 world=(instanceMatrix*vec4(position,1.)).xyz;
        world.y+=.017*sin(2.4*world.z-.6*world.x-2.8*clock)+.014*cos(.72*world.z+1.9*world.x-.9*clock);
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`uniform float clock; varying vec2 xy;
      void main(){
        float aft=.5-xy.x;
        float fade=smoothstep(.0,.49,aft)*(1.-smoothstep(1.1,3.1,aft));
        float wake=.342*aft+.167+.038*sin(6.*aft-clock*5.);
        float stripe=abs(abs(xy.y)-wake);
        float trace=1.-smoothstep(.0,.063,stripe);
        trace+=.56*(1.-smoothstep(.0,.041,abs(stripe-.131)));
        float dist=length(xy*vec2(1.51,2.88));
        float shaded=1.-smoothstep(.25,1.21,dist);
        float bow=1.-smoothstep(.0,.132,abs(dist-.91));
        float foam=fade*trace*(.53+.29*sin(aft*8.-clock*5.))+.32*bow*smoothstep(-.35,.37,xy.x);
        gl_FragColor=vec4(mix(vec3(.002,.031,.036),vec3(.88,.98,1.),foam),max(shaded*.73,foam*.77));
        #include <colorspace_fragment>
      }`
  });
  const wakes=new T.InstancedMesh(patch,material,count);
  wakes.renderOrder=7; // Draw the foam just above the river surface.
  wakes.name='Waterfowl wakes';wakes.frustumCulled=false;scene.add(wakes);
  return wakes;
}

// One animated mesh for the flock. In a bank the outside wing rises;
// the shorter upstroke folds the tips in and a glide holds both extended.
export function swallows(T,scene,isolated=false){
  const geometry=new T.BufferGeometry(),shape=[],rgb=[];
  const midnight=0x152539, slate=0x304663, russet=0x9c5738,cream=0xded3b3;
  function tri(a,b,c,tone) {
    const color=new T.Color(tone);
    shape.push(a,b,c);
    for(let i=0;i<3;i++)rgb.push(color.r,color.g,color.b);
  }
  const throat=[.16,0,0], beak=[.264,-.007,0],back=[.035,.047,0];
  const breast=[.048,-.052,0],rump=[-.171,0,0];
  for(const s of [-1,1]) {
    const shoulder=[.092,.006,.042*s], hip=[-.08,0,.041*s];
    tri(beak,shoulder,back,midnight);tri(beak,shoulder,throat,russet);
    tri(shoulder,throat,breast,cream);tri(shoulder,hip,breast,cream);
    tri(back,shoulder,hip,midnight);tri(back,hip,rump,midnight);
    tri(breast,hip,rump,slate);tri(rump,hip,[-.362,.006,.126*s],midnight);
    const wrist=[.118,.031,.238*s],elbow=[-.067,.031,.226*s],tip=[-.172,-.018,.564*s];
    tri(shoulder,hip,elbow,slate);tri(shoulder,elbow,wrist,midnight);
    tri(elbow,wrist,tip,midnight);
    tri(elbow,[-.102,.017,.321*s],[-.158,-.004,.492*s],slate);
  }
  const offsets=isolated?[0]:[0,.14,-.23,.32,-.39,.49,-.54,.65,-.72];
  const coord=new T.BufferAttribute(new Float32Array(shape.length*3*offsets.length),3);
  coord.setUsage(T.DynamicDrawUsage);geometry.setAttribute('position',coord);
  geometry.setAttribute('color',new T.Float32BufferAttribute(offsets.flatMap(()=>rgb),3));
  const birds=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  birds.name='Valley swallows';birds.frustumCulled=false;scene.add(birds);
  return t=>{
    let j=0;
    for(let i=0;i<offsets.length;i++){
      const a=.352*t+offsets[i]+.96;
      const cx=isolated?0:-5+(13+i*.48)*cos(a);
      const cz=isolated?0:-32+(9+.45*i)*sin(a);
      const cy=isolated?0:22+2.75*sin(2*a)+2.16*sin(.57*t+i*1.17);
      const angle=isolated?0:atan2((9+.45*i)*cos(a),-(13+i*.48)*sin(a));
      const ca=cos(angle),sa=sin(angle);
      const flap=Math.min(1,Math.max(0,.65+sin(t*1.85+1.9*i)));
      const beat=sin(t*(19+i*.38)+i*3.65);
      const roll=-.34+.19*cos(2*a)+.12*cos(.85*t+i);
      const cr=cos(roll),sr=sin(roll);
      for(const [x,y,z] of shape){
        const wing=abs(z)>.16;
        const lift=wing?abs(z)*(.1+.62*flap*beat):0;
        const span=wing?z*(1.-.27*flap*Math.max(0,beat)):z;
        const lateral=span*cr-(y+lift)*sr;
        coord.setXYZ(j++,cx+1.22*(x*ca-lateral*sa),cy+1.22*(span*sr+(y+lift)*cr),cz+1.22*(x*sa+lateral*ca));
      }
    }
    coord.needsUpdate=true;
  };
}

const notes={
  swan:['Mute swan','Look for the black knob above the orange bill. The long neck lets a swan graze on plants well below the surface while its body floats.'],
  hen:['Female mallard','The speckled brown feathers help a nesting mallard blend in with dry grasses. Watch her ducklings copy each turn.'],
  drake:['Male mallard','Look for the white collar below the green head. Tiny structures in the feathers reflect light, so the green changes with the angle.'],
  duckling:['Mallard duckling','Ducklings can swim soon after hatching. Following close behind an adult lets them use its waves to paddle with less effort.'],
  goose:['Canada goose','Look for the white chinstrap joining the cheeks below a black head. A pair often stays together for years and raises its goslings together.']
};

export function wildlife({THREE:T,scene,tick,state,discover}) {
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  // Separate lanes stay between the floral bridges clear of hulls and moorings.
  // Parameters: species, size, ellipse centre, radii, angular speed, phase.
  const lanes=[
    ['swan',1.18,-2.5,25.2,2.46,2.05,-.163,4.27],
    ['swan',1.08,-2.3,25.1,3.5,3.13,-.163,4.16],
    ['hen',.60,.74,35.8,3.48,3.1,.189,.05],
    ['drake',.65,.74,35.8,4.34,4.05,.189,-.74],
    ...[.25,.48,.72,.93].map((lag,i)=>[
      'duckling',.318-i*.013,.74,35.8,3.48+.136*cos(3*i),3.1+.161*sin(2*i),.189,.05-lag
    ]),
    ['goose',.94,.25,49.7,4.12,2.96,.144,2.46],
    ['goose',.87,.25,49.7,3.46,2.09,.144,2.83]
  ];
  const family=lanes.map(([kind,scale])=>{
    const {hull,head}=bird(T,mat,kind);
    hull.scale.setScalar(scale);scene.add(hull);
    const [name,detail]=notes[kind];
    const tall=kind==='swan'||kind==='goose';
    const sight={x:0,y:0,z:0,w:1.69*scale,d:1.69*scale,h:(tall?1.23:.91)*scale,
      name,kind:'River birds',action:'Observe bird',detail,aquatic:true};
    discover?.(sight);
    return {hull,head,sight};
  });
  const wakes=makeWakes(T,scene,lanes.length),frame=new T.Object3D();
  const soar=swallows(T,scene),swim=koi(T,scene);
  let last=-1;
  tick(clock=>{
    if(last===clock||state.reduced&&last>=0)return;
    const t=last=clock;
    for(let i=0;i<family.length;i++) {
      const {hull,head,sight}=family[i];
      const [,scale,x,z,rx,rz,speed,phase]=lanes[i];
      const a=t*speed+phase;
      const px=x+rx*cos(a),pz=z+rz*sin(a);
      const y=-1.55+.017*sin(2.4*pz-.6*px-2.8*t)+.014*cos(.72*pz+1.9*px-.9*t);
      const heading=atan2(-rz*cos(a)*speed,-rx*sin(a)*speed);
      hull.position.set(px,y+.008*sin(t*3+i),pz);
      sight.x=px;sight.y=hull.position.y+.39*sight.h;sight.z=pz;
      hull.rotation.set(.042*sin(4.2*t+i),heading,.034*cos(t*2.1+i),'YXZ');
      const glance=sin(.54*t+i*2);
      head.rotation.y=.49*glance+.114*cos(2.7*t+i);
      head.rotation.z=-.13+.071*cos(t*1.87+i)-.19*glance**6;
      frame.position.set(px,-1.527,pz);
      frame.rotation.y=heading;frame.scale.setScalar(scale);frame.updateMatrix();
      wakes.setMatrixAt(i,frame.matrix);
    }
    wakes.instanceMatrix.needsUpdate=true;
    wakes.material.uniforms.clock.value=t;
    soar(t); swim(t);
  });
}

// Lantern-coloured koi. Project the submerged geometry onto the opaque
// pond surface along the view ray. This keeps the fish below the lily pads.
export function koi(T,scene,isolated=false) {
  const count=isolated?1:4;
  const v=[],colors=[],indices=[],fish=new T.BufferGeometry();
  const salt=0xfff3d5, coal=0x242e35, pumpkin=0xff7d27, amber=0xffc53d;
  function point(x,y,z,c) {
    const color=new T.Color(c);
    colors.push(color.r,color.g,color.b);
    return v.push(x,y,z)/3-1;
  }
  const rings=[[.36,.014],[.315,.071],[.211,.091],[.104,.102],[-.018,.093],[-.107,.069],[-.207,.04],[-.29,.021]];
  for(let i=0;i<count;i++) {
    const base=[salt,pumpkin,amber,salt][i];
    for(let j=0;j<rings.length;j++) {
      const [x,width]=rings[j];
      for(let q=0;q<8;q++){
        const angle=q*turn/8;
        const marked=cos(q*1.68-j*2+i)>.44;
        const color=marked?[pumpkin,salt,amber,coal][i]:base;
        const a=point(x,width*sin(angle),width*cos(angle),color);
        if(j){
          const b=q===7?a-7:a+1;
          indices.push(a-8,b-8,b,a-8,b,a);
        }
      }
    }
    const root=point(-.245,0,0,base);
    for(const side of [-1,1]) {
      const a=point(-.45,.035*side,.106*side,salt);
      const b=point(-.40,.001,0,base), c=point(-.358,.014*side,.097*side,base);
      const d=point(.2,.013,.07*side,base);
      const e=point(.046,-.016,.178*side,salt),f=point(.031,.018,.05*side,base);
      indices.push(root,a,b,root,a,c,d,e,f);
    }
  }
  const position=new T.Float32BufferAttribute(v,3);
  position.setUsage(T.DynamicDrawUsage);
  fish.setAttribute('position',position);
  fish.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  fish.setIndex(indices);
  const material=isolated?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,
    vertexShader:`varying vec3 tone;
      void main(){
        float level=.131;
        vec3 projected=mix(position,cameraPosition,(level-position.y)/max(.001,cameraPosition.y-position.y));
        tone=mix(color,vec3(.014,.167,.185),clamp((level-position.y)*2.4,.19,.84));
        gl_Position=cameraPosition.y<.19 ? vec4(2.,2.,2.,1.) : projectionMatrix*viewMatrix*vec4(projected,1.);
      }`,
    fragmentShader:`varying vec3 tone;
      void main(){
        gl_FragColor=vec4(tone,1.);
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(fish,material);
  mesh.frustumCulled=false;mesh.name='Lily pond koi';scene.add(mesh);
  const stride=position.count/count;
  return t=>{
    for(let i=0;i<count;i++){
      const side=i%2?1:-1;
      const a=.255*t+i*1.41,x=isolated?0:40.49+1.74*cos(a),z=isolated?0:side*5.87+2.98*sin(a);
      const angle=isolated?0:atan2(2.98*cos(a),-1.74*sin(a));
      for(let j=i*stride;j<(i+1)*stride;j++){
        const px=v[3*j],py=v[3*j+1],pz=v[3*j+2]+.19*(.34-px)**2*sin(4.7*t+5*px+i);
        position.setXYZ(j,x+px*cos(angle)-pz*sin(angle),-.056+py+.032*sin(t+i),z+px*sin(angle)+pz*cos(angle));
      }
    }
    position.needsUpdate=true;
  };
}
