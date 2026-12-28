// Local +X is the direction of travel, +Z the right flipper. Merge the
// markings, eyes and fins into the animal instead of separate draw calls.
const {PI,sin,cos,abs,atan2}=Math, sides=[-1,1];
const ink=0x08182a,ivory=0xfff7da;

function sculpt(T,material){
  const pos=[],rgb=[],faces=[],tones=new Map();
  function point(x,y,z,tone){
    if(!tones.has(tone))tones.set(tone,new T.Color(tone));
    const {r,g,b}=tones.get(tone);
    rgb.push(r,g,b);
    return pos.push(x,y,z)/3-1;
  }
  function oval(x,y,z,rx,ry,rz,color,n=10,tilt=0,sweep=0){
    for(let i=0;i<=n/2;i++){
      const a=2*i*PI/n,w=sin(a),u=-rx*cos(a);
      for(let j=0;j<n;j++){
        const p=2*PI*j/n,v=w*ry*cos(p),q=w*rz*sin(p);
        const k=point(x+u*cos(tilt)-v*sin(tilt),y+u*sin(tilt)+v*cos(tilt),z+q+u*sweep,color);
        if(!i)continue;
        const next=j===n-1?k-j:k+1;
        faces.push(k-n,next-n,k,k,next-n,next);
      }
    }
  }
  function cord(points,radius,color,n){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const tube=new T.TubeGeometry(curve,n,radius,4),p=tube.attributes.position,k=pos.length/3;
    for(let i=0;i<p.count;i++)point(p.getX(i),p.getY(i),p.getZ(i),color);
    for(const i of tube.index.array)faces.push(k+i);
    tube.dispose();
  }
  function finish(name){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere();
    g.boundingSphere.radius+=.46;
    const mesh=new T.Mesh(g,material);mesh.name=name;
    return mesh;
  }
  return {point,oval,cord,faces,finish};
}

export function manta(T,material){
  const {oval,cord,finish,point,faces}=sculpt(T,material);
  const back=0x163554,shoulder=0xe0f2ee,slate=0x265677;
  const glints=Array.from({length:13},(_,i)=>new T.Color(back).lerp(new T.Color(shoulder),i/12).getHex());
  // Two curved skins share a swept outline. The broad white shoulder
  // flashes and dark centre stripe stay attached as the fins undulate.
  for(const face of sides){
    for(let i=-16;i<=16;i++){
      const z=i*.105,u=abs(i)/16;
      const fore=.86-.31*u-.83*u*u,aft=-.96+.94*Math.sqrt(u)-.26*u*u;
      for(let j=0;j<=12;j++){
        const t=j/12,x=aft+t*(fore-aft);
        const h=(.044+.17*(1-u)**2)*sin(t*PI)**.67*(1-u*u);
        const patch=Math.min(1.55*(u-.106),.56-u,t-.59+.46*u,.89-.42*u-t);
        const tone=glints[Math.max(0,Math.min(12,Math.round(5+patch*81)))];
        const color=face<0?shoulder:u>.86||t<.19?slate:tone;
        const k=point(x,face*h+.055*u*u,z,color);
        if(i===-16||!j)continue;
        if(face>0)faces.push(k-14,k-1,k,k-14,k,k-13);
        else faces.push(k-14,k,k-1,k-14,k-13,k);
      }
    }
  }
  oval(.61,.012,0,.28,.139,.328,back,12);
  oval(.847,-.015,0,.053,.046,.241,ink);
  oval(.844,-.067,0,.053,.014,.216,ivory);
  oval(-.66,.128,0,.213,.086,.026,back,8,-.72);
  for(const s of sides){
    oval(.856,.01,s*.276,.293,.067,.075,slate,10,.12,.17*s);
    oval(.93,.034,s*.242,.193,.021,.035,ivory,8,.13,.17*s);
    oval(.65,.062,s*.299,.068,.061,.061,ink,8);
    oval(.675,.097,s*.338,.018,.016,.015,ivory,6);
  }
  cord([[-.74,0,0],[-1.22,-.06,0],[-1.83,-.082,0],[-2.26,-.17,0]],.018,ink,13);
  const mesh=finish('Manta ray'),g=mesh.geometry,p=g.attributes.position,base=p.array.slice();
  p.setUsage(T.DynamicDrawUsage);
  return {mesh,swim(t){
    for(let i=0;i<p.count;i++){
      const x=base[i*3],y=base[i*3+1],z=base[i*3+2];
      const u=abs(z)/1.68,beat=sin(2.17*t+1.16*x-1.33*u);
      p.setY(i,y+.57*beat*u**1.74);
      p.setZ(i,z*(1-.104*u*beat*beat)+.16*Math.max(0,-x-.84)*sin(2.38*t+2*x));
    }
    p.needsUpdate=true;g.computeVertexNormals();
  }};
}

export function seal(T,material){
  const body=sculpt(T,material),head=sculpt(T,material);
  const fur=0x9d948c,shadow=0x565662,pale=0xe5d4b7;
  body.oval(0,0,0,.76,.289,.301,fur,16,.11);
  body.oval(.489,.164,0,.414,.252,.255,fur,12,.65);
  body.oval(.55,.117,0,.341,.214,.241,pale,12,.72);
  for(const s of sides){
    body.oval(.19,-.124,.324*s,.263,.065,.118,shadow,10,.37,-.46*s);
    body.oval(-.767,-.108,s*.095,.27,.059,.088,shadow,10,.01,-.38*s);
    // Dark dapples follow the curve of the back.
    for(let j=0;j<12;j++){
      const u=(j%6-2.8)*.238,r=Math.sqrt(1-u*u),a=.23+(j%3)*.19+(j>5?.59:0);
      const v=.284*r*cos(a),size=.026+.013*(1+sin(j*7));
      body.oval(.76*u-.11*v,v+.083*u,s*.297*r*sin(a),size,.009,.022,shadow,6);
    }
  }
  head.oval(0,0,0,.275,.254,.269,fur,16);
  head.oval(.088,-.075,0,.225,.174,.236,pale,12);
  for(const s of sides){
    head.oval(.187,.052,.168*s,.071,.08,.07,shadow);
    head.oval(.21,.057,.173*s,.059,.066,.058,ink);
    head.oval(.252,.086,.196*s,.017,.017,.017,0xffffff,6);
    head.oval(.265,-.044,s*.077,.089,.078,.094,ivory);
    head.oval(.34,.017,s*.027,.03,.026,.034,ink,8,.26);
    for(let i=0;i<5;i++){
      const y=-.032-.011*i;
      head.cord([[.324,y,s*.103],[.36,y+.018,s*.206],[.30-.021*i,y+.063-.028*i,s*(.36-.014*i)]],.004,ivory,4);
    }
    head.cord([[.345,-.079,0],[.325,-.106,s*.071],[.302,-.083,s*.121]],.006,ink,4);
  }
  const mesh=body.finish('Harbor seal'),face=head.finish('Whiskers');
  face.position.set(.648,.366,0);mesh.add(face);
  const p=mesh.geometry.attributes.position,base=p.array.slice();
  p.setUsage(T.DynamicDrawUsage);
  return {mesh,swim(t){
    face.rotation.set(.09*cos(1.5*t),.51*sin(.94*t),.034+.156*cos(1.24*t),'YXZ');
    const stroke=sin(3.45*t);
    for(let i=0;i<p.count;i++){
      const x=base[3*i],u=Math.max(0,.02-x);
      p.setZ(i,base[3*i+2]+u*u*.238*stroke);
    }
    p.needsUpdate=true;
  }};
}

export function riverVisitors(k){
  const T=k.THREE,material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  // Keep clear of the boats on the east bank and the five swimming steps.
  // Centre X/Z, radii, angular speed, starting phase, scale.
  const lanes=[
    [manta,-.53,29.3,1.23,4.52,.265,2.38,1],
    [manta,4,-44.1,1.43,5.04,-.236,.41,.91],
    [seal,3.8,25.5,1.15,3.66,.29,2.19,1],
    [seal,3.8,25.5,1.15,3.66,.29,5.33,.84],
    [seal,-5.95,50.03,.87,2.18,-.33,1.88,.96]
  ];
  for(const [build,x,z,rx,rz,speed,phase,scale] of lanes){
    const ray=build===manta,{mesh,swim}=build(T,material),p=mesh.position;
    mesh.scale.setScalar(scale);k.scene.add(mesh);
    const depth=(ray?3.42:1.1)*scale,length=(ray?2.35:2.15)*scale;
    let c=1,s=0,last=-1;
    function move(clock){
      if(clock===last||k.state.reduced&&last>=0)return;
      last=clock;
      const a=speed*clock+phase,t=clock+phase;
      const yaw=atan2(-rz*speed*cos(a),-rx*speed*sin(a));
      c=abs(cos(yaw));s=abs(sin(yaw));
      p.x=x+rx*cos(a);p.z=z+rz*sin(a);
      const surface=-1.55+.017*sin(2.4*p.z-.6*p.x-2.8*clock)+.014*cos(.72*p.z+1.9*p.x-.9*clock);
      // At the ends of the central loop the ray dips beneath the birds.
      const dive=ray&&z>0?.38*sin(a)**2:0;
      p.y=surface+(ray?-.54-dive+.095*sin(t*1.22):-.113+.091*sin(t*1.85));
      mesh.rotation.set(.089*cos(t*1.32),yaw,ray?.064*cos(1.22*t):.09*sin(t*1.85),'YXZ');
      if(!clock||k.camera.position.distanceToSquared(p)<44**2)swim(t);
    }
    move(0);k.tick(move);
    k.discover({
      get x(){return p.x},get y(){return p.y+(ray?0:.17)},get z(){return p.z},
      get w(){return c*length+s*depth},get d(){return s*length+c*depth},h:ray?1.02:1.06,
      name:mesh.name,kind:'River wildlife',aquatic:true,action:ray?'Watch manta':'Watch seal',
      detail:ray?'The broad wings are pectoral fins. Two smaller fins beside the mouth guide plankton into it. Mantas live in the ocean and visit this river only in the fictional world of Sip Academy.':
        'A harbor seal can follow the faint trail of moving water left by a fish. Its sensitive whiskers detect those tiny currents, even when the water is cloudy.'
    });
  }
}
