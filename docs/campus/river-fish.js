// Local +X points towards the nose. The tail, paired fins and dorsal
// ridge share the same deforming surface, including in the swimmer's view.
const {sin,cos,abs,PI,atan2}=Math, tau=2*PI;

export function fishShape(T,koi){
  const xyz=[],rgb=[],faces=[],flutter=[],spots=[];
  const color=new T.Color();
  const pearl=0xfff9e2,ink=0x1d2831;
  const silver=0xd1edf1, slate=0x467688, fin=koi?0xffbd6e:0x73a4aa;
  function point(x,y,z,tone,beat=0,orange=-2,black=-2){
    color.setHex(tone);
    rgb.push(color.r,color.g,color.b);
    flutter.push(beat);
    spots.push(orange,black);
    return xyz.push(x,y,z)/3-1;
  }
  function join(a,n,i){
    const b=i===n-1?a-n+1:a+1;
    faces.push(a-n,a,b,a-n,b,b-n);
  }
  function oval(x,y,z,w,h,d,tone,n=6){
    for(let j=0;j<=4;j++)for(let i=0;i<n;i++){
      const u=j*PI/4,a=tau*i/n;
      const p=point(x+w*cos(u),y+h*sin(u)*cos(a),z+d*sin(u)*sin(a),tone);
      if(j)join(p,n,i);
    }
  }
  // Cross sections from jaw to caudal peduncle. Salmon have a longer,
  // narrow silhouette and a silver lateral band below a blue-green back.
  const rings=[
    [.51,-.021,.012,.019],[.47,-.013,.045,.041],[.41,.001,.071,.065],
    [.34,.004,.099,.083],[.26,.008,.12,.105],[.16,.009,.128,.114],
    [.04,.009,.125,.109],[-.08,.01,.115,.096],[-.19,.011,.092,.073],
    [-.29,.009,.063,.044],[-.37,.006,.037,.022],[-.428,.006,.035,.017]
  ];
  const n=20,slim=koi?1:.78;
  for(let j=0;j<rings.length;j++){
    const [x,y,h,w]=rings[j],steps=j?3:1;
    const [X,Y,H,W]=rings[j?j-1:0];
    for(let l=1;l<=steps;l++)for(let i=0;i<n;i++){
      const a=i*tau/n,b=cos(a),f=l/steps,u=X+(x-X)*f;
      // Irregular islands of pigment wrap over the back onto both flanks.
      const mark=sin(19*u+.83*sin(2*a)+.33*cos(a+28*u))+.37*cos(3*a-5*u);
      const dark=cos(31*u+1.4*sin(3*a))+.62*sin(5*a-4*u);
      const tone=koi?pearl:
        b>.77?0x315e71:b>.48?slate:b>.17?0x97c9d3:b>-.1?0xf6fdfd:b>-.66?silver:0xe8e8ca;
      const paint=koi&&b>-.68&&u<.462;
      const p=point(u,Y+(y-Y)*f+slim*(H+(h-H)*f)*b,slim*(W+(w-W)*f)*sin(a),tone,
        0,paint?mark+.31:-2,paint&&u<.24?dark-.91:-2);
      if(j)join(p,n,i);
    }
  }
  // Lay gill edges and speckles on the same tapered body sections.
  function surface(x,a,s){
    const j=rings.findIndex(row=>row[0]<x);
    const [u,v,h,w]=rings[j-1],[U,V,H,W]=rings[j],f=(x-u)/(U-u);
    return [x,v+(V-v)*f+slim*(h+(H-h)*f)*cos(a),s*slim*(w+(W-w)*f)*sin(a)];
  }
  // A fin is a fan of rays with a scalloped edge. The pectoral tips
  // flex independently of the travelling wave that drives the tail.
  function fan(root,edge,s=0){
    const center=point(...root,koi?0xff9438:slate);
    let last;
    for(const [x,y,z,tone] of edge){
      const p=point(x,y,z,tone||fin,s);
      if(last!=null)faces.push(center,last,p);
      last=p;
    }
  }
  const edge=koi?pearl:0xb4dadd;
  for(const s of [-1,1]){
    const t=s*(koi?1:.84);
    fan([-.381,.006,0],[[-.41,.034*t,0],[-.544,.136*t,0],[-.629,.157*t,0,edge],
      [-.611,.122*t,0],[-.603,.097*t,0,edge],[-.59,.066*t,0],[-.585,.036*t,0,edge],[koi?-.546:-.58,0,0]]);
    fan([.259,-.033,.074*slim*s],[[.21,-.025,.131*s],[.128,-.036,.198*s,edge],
      [.095,-.044,.216*s],[.065,-.051,.201*s,edge],[.057,-.054,.165*s],[.104,-.058,.073*s]],1);
    fan([-.062,-.066,.043*s],[[-.125,-.088,.11*s],[-.19,-.104,.129*s,edge],[-.162,-.086,.043*s]],.5);
    const eye=.068*slim*s;
    oval(.391,.022,eye,.028,.026,.015,0xf2b54c,8);
    oval(.394,.022,eye+.01*s,.019,.02,.011,ink,8);
    oval(.401,.03,eye+.019*s,.006,.006,.004,pearl);
    // Gill cover and the paired corner barbels of a carp.
    for(let j=0;j<10;j++){
      const a=.94+.145*j;
      for(const side of [-1,1]){
        const [x,y,z]=surface(.32-.031*sin(j*PI/9)+side*.005,a,s);
        const p=point(x,y,z*1.035,koi?0xb86735:slate);
        if(j&&side===1)faces.push(p-3,p-2,p-1,p-1,p-2,p);
      }
    }
    if(koi)fan([.488,-.023,.026*s],[[.47,-.022,.043*s],[.439,-.067,.079*s,edge],[.476,-.041,.044*s]]);
    else for(let i=0;i<12;i++){
      const u=.23-i*.04,a=.53+.41*sin(i*4.1);
      oval(...surface(u,a,s),.009,.005,.007,ink,5);
    }
  }
  oval(.49,-.025,0,.024,.006,.034,0x633d31);
  fan([.027,.082,0],[[.16,.105*slim,0],[.027,.194*slim,0,edge],[-.038,.18*slim,0],
    [-.081,.167*slim,0,edge],[-.131,.145*slim,0],[koi?-.253:-.155,.072,0]]);
  if(!koi)fan([-.29,.029,0],[[-.26,.045,0],[-.322,.083,0,edge],[-.325,.035,0]]);
  fan([-.196,-.041,0],[[-.14,-.049,0],[-.272,-.116,0,edge],[-.286,-.025,0]]);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setAttribute('flutter',new T.Float32BufferAttribute(flutter,1));
  g.setAttribute('spots',new T.Float32BufferAttribute(spots,2));
  g.setIndex(faces);g.computeVertexNormals();
  return g;
}

const notes={
  koi:[
    'Look for the short whiskers at the corners of the mouth. These barbels help koi, domesticated ornamental carp, feel for food on the bottom.',
    'White, orange and black markings vary between individual koi. Keep ornamental fish in managed ponds and never release them into wild waterways.'
  ],
  salmon:[
    'Notice the small fleshy fin between the dorsal fin and the tail. Many Atlantic salmon spend their early years in fresh water, feed at sea and return to rivers to spawn.',
    'The silver sides reflect light while the darker back blends into the riverbed from above. Cold, oxygen-rich streams give young salmon a place to grow.'
  ]
};

export function riverFish(k){
  const {THREE:T,scene,state}=k;
  const clock={value:0},frame=new T.Object3D(),schools=[];
  const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x779999,shininess:31});
  material.onBeforeCompile=shader=>{
    shader.uniforms.riverTime=clock;
    shader.vertexShader='uniform float riverTime; attribute float flutter; attribute vec2 stroke,spots; varying vec3 pigment;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        float phase=riverTime*stroke.x+stroke.y;
        float tail=max(.0,.39-position.x);
        transformed.z+=.154*tail*tail*sin(phase+4.7*position.x);
        transformed.y+=.036*flutter*sin(phase*.57+position.x);
        pigment=vec3(spots+.22*sin(stroke.y),abs(sin(stroke.y)));`);
    shader.fragmentShader='varying vec3 pigment;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 orange=vec3(1.,.087+.27*pigment.z,.009);
        diffuseColor.rgb=mix(diffuseColor.rgb,orange,smoothstep(-.16,.16,pigment.x));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.013,.021,.03),smoothstep(-.14,.14,pigment.y));`);
  };
  function school(species,x,z,rx,rz,speed,phase){
    const koi=species==='koi',name=koi?'Koi':'Atlantic salmon';
    const body=fishShape(T,koi);
    const strokes=[],members=[];
    // Two staggered pairs follow concentric lanes. The second pair trails
    // by a body length, with a smaller fish swimming on the inside.
    for(let i=0;i<4;i++){
      const gap=i%2?.32:-.32;
      const scale=[.97,.84,.78,.94][i]*(koi?.96:1.07);
      const p={x,y:-1.9,z,scale,rx:rx+gap,rz:rz+gap,
        phase:phase-Math.sign(speed)*[0,.23,.92,1.19][i]};
      members.push(p);
      strokes.push((koi?4.7:6.3)+i*.23,i*2.29+phase);
      k.discover({get x(){return p.x},get y(){return p.y},get z(){return p.z},
        get w(){return p.w},get d(){return p.d},h:.43*scale,
        name,kind:'River wildlife',aquatic:true,action:koi?'Study koi':'Study salmon',
        detail:notes[species][i%2]});
    }
    body.setAttribute('stroke',new T.InstancedBufferAttribute(new Float32Array(strokes),2));
    const mesh=new T.InstancedMesh(body,material,members.length);
    mesh.name=name+' shoal';
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.boundingSphere=new T.Sphere(new T.Vector3(x,-1.9,z),Math.max(rx,rz)+1.2);
    scene.add(mesh);
    schools.push({members,mesh,speed,underSwans:z<30&&koi});
  }
  // Clear of the five swimming stairs, the two moored boats and the
  // channel used by the larger animals. The west shoals flank the stall.
  school('koi',-5,23.34,1.28,2.77,-.243,.68);
  school('salmon',-5,35.67,1.28,2.77,.337,1.31);
  school('salmon',-1.61,-45.5,2.08,6.19,-.205,2.46);
  school('koi',3.25,51.3,1.88,2.98,.245,1.78);

  function update(t){
    clock.value=t;
    for(const {members,mesh,speed,underSwans} of schools){
      const center=mesh.boundingSphere.center;
      for(let i=0;i<members.length;i++){
        const p=members[i],a=p.phase+t*speed,c=cos(a),s=sin(a);
        p.x=center.x+p.rx*c;p.z=center.z+p.rz*s;
        p.y=-1.885+.032*sin(a*2+i)-i*.024;
        if(underSwans)p.y-=.15*T.MathUtils.smoothstep(p.z,21,24);
        const yaw=atan2(-p.rz*c*speed,-p.rx*s*speed);
        frame.position.set(p.x,p.y,p.z);
        frame.rotation.set(.08*sin(3*a+i),yaw,.031*sin(2*a),'YXZ');
        frame.scale.setScalar(p.scale);frame.updateMatrix();
        mesh.setMatrixAt(i,frame.matrix);
        p.w=(1.24*abs(cos(yaw))+.49*abs(sin(yaw)))*p.scale;
        p.d=(1.24*abs(sin(yaw))+.49*abs(cos(yaw)))*p.scale;
      }
      mesh.instanceMatrix.needsUpdate=true;
    }
  }
  update(0);
  k.tick(t=>{if(!state.reduced&&t!==clock.value)update(t)});
}
