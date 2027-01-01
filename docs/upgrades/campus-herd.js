import * as T from 'three';

const {sin, cos, PI, hypot, acos, atan2} = Math;
const sides = [-1,1];
const smooth = T.MathUtils.smoothstep;
const pulse = angle => Math.max(0,cos(angle));

// The pasture stores points in joint-local metres, with identity inverse binds.
// Keep the spot map and colours, building the extra joints into the same draw.
function edit(animal,id) {
  const geo=animal.geometry, b=animal.skeleton.bones.slice();
  const {position:p,normal:n,color:c,skinIndex:index,uv}=geo.attributes;
  const xyz=[],normals=[],ink=[],tex=[],bones=[],weights=[],type=[],faces=[];
  const map=new Int32Array(p.count).fill(-1);
  const col=new T.Color();
  function joint(parent,name,x,y,z) {
    const bone=new T.Bone();
    bone.idIndex=b.length;
    b.push(bone); bone.name=name; bone.position.set(x,y,z); parent.add(bone);
    return bone;
  }
  function add(j,x,y,z,nx,ny,nz,f,u=.987,v=.987) {
    xyz.push(x,y,z); normals.push(nx,ny,nz); tex.push(u,v);
    ink.push(col.r,col.g,col.b);
    bones.push(j,0,0,0); weights.push(1,0,0,0); type.push(f);
  }
  function copy(i,j,f) {
    map[i]=type.length;
    col.fromBufferAttribute(c,i);
    add(j,p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),f,uv.getX(i),uv.getY(i));
  }
  function shape(bone,g,color,f=0) {
    const base=type.length;
    const {position:p,normal:n}=g.attributes;
    col.setHex(color);
    for(let i=0;i<p.count;i++) add(bone.idIndex,p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),f);
    for(const ix of g.index.array) faces.push(base+ix);
    g.dispose();
  }
  function oval(bone,x,y,z,w,h,d,color,f=0,yaw=0) {
    const g=new T.SphereGeometry(1,16,10);
    shape(bone,g.scale(w,h,d).rotateY(yaw).translate(x,y,z),color,f);
  }
  // Anchor the guard hairs to actual fleece triangles. The undercoat is
  // visible between strands. Skip horns, eyes and throat hardware.
  function guardHairs() {
    if(id>=2 && id<6)return;
    let seed=2017+id;
    const random=()=> (seed=seed*16807%2147483647)/2147483647;
    const pos=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),normal=new T.Vector3();
    const axis=new T.Vector3(),loc=new T.Vector3(),guide=new T.Vector3();
    const count=faces.length;
    for(let i=0;i<count;i+=3){
      const a=faces[i],d=faces[i+1],e=faces[i+2],j=bones[4*a];
      const wool=type[a]===2;
      if(!type[a] || j>3 || (!wool && (id<6||j===2)))continue;
      pos.fromArray(xyz,3*a);
      if(!wool&&j===0 && Math.abs(pos.x)<.23 && pos.y<1.4)continue;
      u.fromArray(xyz,3*d).sub(pos);v.fromArray(xyz,3*e).sub(pos);
      normal.crossVectors(u,v);
      const area=normal.length()*.5;
      if(area<1e-7)continue;
      normal.normalize();
      guide.fromArray(normals,3*a);
      if(normal.dot(guide)<0)normal.negate();
      axis.copy(wool?u:v).normalize();
      const density=wool?965:j===3?1050:207;
      const n=Math.floor(random()+area*density);
      for(let k=0;k<n;k++){
        const r=Math.sqrt(random()),l=r*random();
        loc.copy(pos).addScaledVector(u,r-l).addScaledVector(v,l);
        const w=wool?.0045:.004;
        const out=(wool?.011:.017)*(.5+random()),drop=(wool?.009:j===3?.042:.097)*(.4+random());
        const start=type.length;
        col.fromArray(ink,3*a).multiplyScalar(.59+.32*random());
        const {x,y,z}=loc;
        for(const sign of sides) add(j,x+w*sign*axis.x,y+w*sign*axis.y,z+w*sign*axis.z,
          normal.x,normal.y,normal.z,type[a]);
        col.multiplyScalar(1.51);
        loc.addScaledVector(normal,out);
        add(j,loc.x+(random()-.5)*drop*.4,loc.y-drop,loc.z-.1*drop,normal.x,normal.y,normal.z,type[a]);
        faces.push(start,start+1,start+2);
      }
    }
  }
  function finish() {
    const ix=geo.index.array;
    for(let i=0;i<ix.length;i+=3) {
      const a=map[ix[i]],d=map[ix[i+1]],e=map[ix[i+2]];
      if(a>=0&&d>=0&&e>=0)faces.push(a,d,e);
    }
    guardHairs();
    geo.dispose();
    for(const [name,v,num] of [['position',xyz,3],['normal',normals,3],['color',ink,3],['uv',tex,2],
      ['skinWeight',weights,4],['coat',type,1]])geo.setAttribute(name,new T.Float32BufferAttribute(v,num));
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4)); geo.setIndex(faces);
    animal.skeleton.dispose();
    animal.bind(new T.Skeleton(b,b.map(()=>new T.Matrix4())),new T.Matrix4());
    // Coordinate the stroke direction with each coat, reserving smooth
    // finishes for wet eyes, nose leather, split hooves and bell.
    const source=animal.material;
    source.onBeforeCompile=s=>{
      if(animal.material===source)return; // Raw material has no studio controls.
      s.vertexShader='attribute float coat; varying float fibreType; varying vec3 growing;\n'+s.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\nfibreType=coat; growing=position;');
      s.fragmentShader='varying float fibreType; varying vec3 growing;\n'+s.fragmentShader
        .replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
      vec3 loc=growing*vec3(1.,1.,.85);
      float flow=loc.z+.37*loc.x;
      float curl=sin(36.*flow+32.*loc.y)+sin(51.*loc.x-40.*loc.y);
      float sweep=flow+loc.y*.175+.002*curl;
      float tuft=labSpeck(vec2(sweep,loc.y*.23)*328.);
      float nap=.048*labLine(1480.*sweep+tuft*4.)+.26*tuft+.094*labSpeck(vec2(sweep,loc.y*.24)*135.);
      if(fibreType>2.5) {
        nap=.085*labSpeck(labUV*702.);
        labSatin=.22;
      } else if (fibreType>1.5) {
        nap=.045*labLine(curl*5.)+.092*labLine(curl*2.4+flow*113.)+.28*labSpeck(labUV*346.)+.14*labSpeck(labUV*184.);
      } else if (fibreType<.5) {
        nap=0.;
      }
      diffuseColor.rgb=labInk*(1.+labDetail*nap);`);
    };
  }
  return {joint,shape,oval,copy,finish,p,index,c,b};
}

function anatomy(animal,id) {
  const cow=id>=4, goat=id===2||id===3, high=id>=6;
  const {joint,shape,oval,copy,finish,p,index,c,b}=edit(animal,id);
  const [trunk,neck,head]=b;
  const jaw=cow?b[3+Number(high)]:joint(head,'Jaw',0,-.09,.193);
  jaw.name='Jaw';
  const feet=[],eyes=[],tint=new T.Color();
  const face=cow?high?id===6?0xaf4819:0xe78a42:0x262526:goat?0x754226:id?0x62483b:0x3c3436;
  const iris=cow?0x814625:goat?0xcb8f3e:0x925731;
  const hide=cow?0xdb876e:goat?0xe0a173:0x655456;
  let replacingJaw=false;
  const oldEyes=cow?[0x794c35,0x1e1515,0xfff7e2]:[0xe4ae4b,0x915535,0x241915,0xfff7e2];
  for(let i=0;i<p.count;i++) {
    const j=index.getX(i),x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const color=tint.fromBufferAttribute(c,i).getHex();
    if(j===2) {
      // On the smaller rigs the mouth was originally fixed to the skull.
      if(!cow && color===0x262526) replacingJaw=true;
      if(replacingJaw && color===face)continue;
      if(replacingJaw && color!==0x262526)replacingJaw=false;
      if(goat && [0xceb48a,0xebd29e].includes(color)) continue;
      if(oldEyes.includes(color) && (color!==0xfff7e2 || (Math.abs(x)>(cow?.185:.142) && y<.093)))continue;
      if(!cow && [0x262526,hide].includes(color)) continue;
      if(cow && [0xf7b696,0x3b2524].includes(color))continue;
    }
    if(cow) {
      if([4+Number(high),6+Number(high)].includes(j))continue;
      if(color===0x3c312a) continue;
      if(j===jaw.idIndex)continue;
    }else if(!j && [face,0xf4d7a8,0x362926].includes(color) && y<.57)continue;
    const wool=!cow&&!goat&&(!j||j===2||j===3)&&[0xfff6de,0xfff7e2,0xf1dfbb,0xd3bc94].includes(color);
    const hard=[0xe09b36,0x94422d,0x964239,0x316659,0xffe3ae,0xceb48a,0xebd29e,0xdb876e].includes(color);
    copy(i,j,hard?0:wool?2:1);
  }
  if(cow) {
    oval(jaw,0,-.022,.103,.142,.071,.186,hide);
    oval(head,0,-.067,.431,.165,.11,.11,0xe7a388,3);
    oval(jaw,0,-.024,.216,.128,.012,.069,0x774439);
  } else {
    oval(head,0,-.072,.306,.091,.064,.067,hide,3);
    oval(head,0,-.095,.333,.004,.027,.036,0x412522);
    oval(jaw,0,-.034,.077,.074,.037,.078,face,1);
    oval(jaw,0,-.02,.111,.063,.015,.047,0x291a19);
  }
  for(const s of sides) {
    if(goat) {
      const top=id===2?.358:.197;
      const horn=new T.CylinderGeometry(id===2?.003:.017,.046,top,16,14);
      const pos=horn.attributes.position;
      for(let i=0;i<pos.count;i++){
        const u=pos.getY(i)/top+.5;
        const trail=u*u*(id===2?.149:.043);
        pos.setXYZ(i,s*(.073+.031*u)+pos.getX(i),.119+top*u-.38*trail,pos.getZ(i)-.011-trail);
      }
      horn.computeVertexNormals();
      shape(head,horn,0xdac196);
    }
    if(cow)oval(head,s*.077,-.035,.522,.04,.021,.014,0x3b2524,0,s*.35);
    else oval(head,s*.041,-.064,.364,.017,.008,.006,0x302220,0,s*.36);
    const r=cow?.040:.028;
    const socket=joint(head,'Socket',s*(cow?.19:.125),cow?.051:.04,cow?.146:.163);
    socket.rotation.y=s*.98;
    oval(socket,0,0,-.004,r*1.32,r*.99,r*.54,face,1);
    const lids=joint(socket,'Lids',0,0,0);
    oval(lids,0,0,0,r*1.13,r*.79,r*.76,0x281d18);
    const irisBone=joint(lids,'Eye',0,0,0);
    oval(irisBone,0,0,r*.38,r*.955,r*.70,r*.475,iris);
    oval(irisBone,0,0,r*.656,r*.72,r*(goat?.22:.36),r*.262,0x180f0d);
    oval(irisBone,-s*r*.35,.32*r,r*.82,r*.117,r*.122,r*.079,0xf9f2da);
    eyes.push({socket,lids,irisBone,s});
    for(const d of sides) {
      const len=cow?.49:.258, x=s*(cow?.219:.14),z=cow?(d>0?.476:-.621):d*.312;
      const k=11+Number(high)+feet.length*3;
      const thigh=cow?b[k]:joint(trunk,'',x,.575,z);
      const shin=cow?b[k+1]:joint(thigh,'',0,-len,0);
      const hoof=cow?b[k+2]:joint(shin,'',0,-len,0);
      if(!cow){
        shape(thigh,new T.CylinderGeometry(.075,.042,.27,12).translate(0,-.127,0),face,1);
        oval(shin,0,0,0,.05,.059,.054,face,1);
        shape(shin,new T.CylinderGeometry(.046,.031,.24,12).translate(0,-.12,0),goat?0xf4d7a8:face,1);
        oval(hoof,0,.009,0,.036,.048,.041,goat?0xf4d7a8:face,1);
      }
      hoof.name='Hoof';
      const height=cow?.092:.069;
      const w=cow?.034:.022;
      oval(hoof,0,-.027,.004,w*1.62,height*.412,w*1.46,0x47372c);
      for(const half of sides) {
        const toe=new T.CylinderGeometry(.79,1,height,20,4);
        const v=toe.attributes.position;
        for(let i=0;i<v.count;i++) {
          const t=.5-v.getY(i)/height;
          const tip=Math.max(0,v.getZ(i));
          const round=Math.max(-.832,half*v.getX(i));
          const heel=.85+.15*smooth(t,0,.50);
          const rise=.21*tip+.06;
          v.setXYZ(i,w*half*(.89+round+.18*tip-.026*t)*heel,-height*(t+(1-t)*rise),
            w*(1.62*v.getZ(i)*heel+.68*t+.13*tip));
        }
        toe.computeVertexNormals();
        // Split toe walls diverge towards the tip, with a level sole.
        shape(hoof,toe,0x40312a);
        oval(hoof,half*w,height*.21,-1.31*w,.56*w,.72*w,.47*w,0x594237);
      }
      feet.push({thigh,shin,hoof,s,d,len,height,restZ:thigh.position.z});
    }
  }
  finish();
  return {feet,eyes,jaw,neck,head,trunk,b};
}

// The supported surface in the studio is flat. Use the same two-segment
// lengths for every pose, placing the level split toes before solving the
// fore-knee and rear hock in opposite directions. One foot may unload at a time.
function stance(trunk,feet,cow,goat) {
  trunk.rotation.set(0,0,0);
  const stagger=cow?.045:.025;
  const [rear,front]=feet.map(f=>f.thigh.position);
  const slope=2*Math.abs(rear.x)/(front.z-rear.z);
  // Blend between supports only while all four soles are down. Use
  // the same threshold as the lift curve, including the wrap at 1.
  const threshold=.003,unload=acos(threshold**(1/28))/(2*PI);
  return (t,down,shift)=>{
    trunk.position.y=(cow?.005:.0027)*sin((cow?1.49:goat?2.04:1.83)*t+.14*sin(.53*t))-(cow?.013:.007)*down;
    trunk.position.z=(cow?.029:.016)*down+(cow?.008:.004)*sin(1.45*t);
    // Move the chest towards the supporting diagonal before the opposite
    // foot lifts. Sweep the leg plane about the hip, then uncant the sole.
    trunk.position.x=0;
    for(const [k,{s,d}] of feet.entries()) {
      const phase=shift-k*.25;
      const load=1-smooth(Math.abs(phase-Math.round(phase)),unload,.25-unload);
      // At the torso midpoint the diagonal joining the two adjacent
      // planted hooves moves with the forward reach and staggered stance.
      const edge=slope*(d*trunk.position.z+s*stagger);
      const support=Math.max(cow?.014:.009,edge+(cow?.007:.005));
      const sway=(cow?.012:.007)*pulse(2*PI*(phase+.013))**15;
      trunk.position.x-=s*load*(support+sway);
    }
    for(const [k,{thigh,shin,hoof,s,d,len,height,restZ}] of feet.entries()) {
      const step=smooth(pulse(PI*2*(shift-k*.25))**28,threshold,1);
      const lift=(cow?.050:.033)*step;
      // The scapula glides over the ribs during reach. Keep the pelvic
      // attachment fixed and solve back to the same world-space sole.
      const glide=d>0 ? (cow?.012:.006)*(step-.45*down) : 0;
      thigh.position.z=restZ+glide;
      const z=stagger*s*d+(cow?.017:.011)*step-trunk.position.z-glide;
      const drop=thigh.position.y+trunk.position.y-height-lift;
      const roll=atan2(-trunk.position.x,drop);
      const y=hypot(drop,trunk.position.x);
      const bend=d*acos(Math.min(1,hypot(y,z)/(2*len)));
      const pitch=-atan2(z,y);
      thigh.rotation.set(pitch-bend,0,roll,'ZXY');
      shin.rotation.x=2*bend;
      hoof.rotation.set(-pitch-bend,0,-roll,'XYZ');
    }
  };
}

// Transform actual muzzle and moving jaw samples in the neck frame. When
// biting, solve the neck pitch against the floor rather than bobbing through
// it. A highland calf's head is larger relative to its neck than an adult's.
function biteAngle(animal,head,jaw,neck,trunk) {
  const {skinIndex,position}=animal.geometry.attributes;
  const points=[];
  for(let i=0;i<position.count;i++){
    const j=skinIndex.getX(i);
    if(j===jaw.idIndex || j===2 && position.getZ(i)>head.position.z*.58){
      points.push({v:new T.Vector3().fromBufferAttribute(position,i),chin:j===jaw.idIndex});
    }
  }
  const pt=new T.Vector3(),chinPose=new T.Matrix4();
  return (base,floor)=>{
    jaw.updateMatrix();head.updateMatrix();chinPose.multiplyMatrices(head.matrix,jaw.matrix);
    let target=base;
    const below=trunk.position.y+neck.position.y-floor;
    for(const {v,chin} of points) {
      pt.copy(v).applyMatrix4(chin?chinPose:head.matrix);
      const r=hypot(pt.y,pt.z);
      if(r<below)continue;
      target=Math.min(target,atan2(pt.y,pt.z)+Math.asin(below/r));
    }
    return target;
  };
}

export function herd(root,animal,id) {
  const cow=id>=4, young=id%2, fringe=id>=6, goat=id===2||id===3;
  const {feet,eyes,jaw,neck,head,trunk,b}=anatomy(animal,id);
  const ears=cow?[b[5+Number(fringe)],b[7+Number(fringe)]]:[b[5],b[6]];
  const bell=b[cow?8+Number(fringe):4],tail=b[cow?9+Number(fringe):3];
  const step=stance(trunk,feet,cow,goat);
  const graze=biteAngle(animal,head,jaw,neck,trunk);
  const duration=[12.4,10.6,13.4,10.8,15.7,13.1,18.1,12.2][id];
  root.userData.upgradeAction=['Crop grass and chew','Nibble and prick ears','Browse and watch','Nibble and turn',
    'Graze and ruminate','Graze and look up','Graze and flick tail','Forage and listen'][id];
  return time=>{
    const t=time*(young?1.12:1)+id;
    const cycle=(time/duration+[.17,.61,.32,.75,.09,.46,.59,.25][id])%1;
    const feed=smooth(cycle,.04,.23)*(1-smooth(cycle,.43,.63));
    const listen=pulse(2*PI*(cycle-.76))**5;
    const earLead=pulse(2*PI*(cycle-.70))**9;
    const eyeLead=pulse(2*PI*(cycle-.735))**6;
    const lift=1-feed;
    const chew=(cow?5.21:6.08)*t+.37*sin(t*1.36);
    const bite=sin(chew);
    const grind=(.44+.56*feed)*(1-listen);
    const level=goat?-.54:cow?-.13:-.24;
    const lead=sin(.86*t)*.127+listen*.256;
    step(t,feed,time/(duration*1.49)+id*.147+.13);
    neck.rotation.order='YXZ';
    neck.rotation.y=lead*.70+.047*sin(.53*t);
    head.rotation.set((cow?.604:goat?.77:.57)-feed*(cow?.073:goat?.34:.145)-.128*listen+.024*sin(2.1*t),
      .95*lead+.056*sin(.87*t+.4),.041*sin(1.26*t)+.056*listen);
    jaw.rotation.set(.018+(.051+.048*bite)*grind,.066*grind*cos(chew),0);
    const contact=feed>0?graze(1.32,.004+.004*(1-bite)):0;
    neck.rotation.x=lift*(level+.035*sin(1.57*t)-.054*listen)+feed*contact;
    bell.rotation.set(-neck.rotation.x+.064*sin(t*2.1),-.14*sin(.83*t-.39),.072*sin(1.2*t));
    const blink=1-.985*pulse((young?1.82:1.51)*t+.105*sin(t*.54)+.89)**133;
    for(const [k,{lids,irisBone,s}] of eyes.entries()) {
      // The head pitches down but a grazing animal keeps its horizontal
      // pupils closer to the horizon, counter-rolling within the sockets.
      lids.scale.y=blink;
      irisBone.rotation.set(-.03+.057*sin(t*1.92),
        .155*sin(.86*t+.53)+.094*eyeLead,-s*(goat?.78:cow?.27:.63)*feed);
      const flick=pulse(1.79*t-.68*k)**23;
      ears[k].rotation.set(-.34*flick-.08*listen,.15*s*sin(t*.93+.23*k),
        s*((goat?.22:cow?.03:-.18)+.095*sin(t*2.45+k)+.23*earLead+.31*flick));
    }
    if(cow) {
      tail.rotation.z=.138*sin(1.22*t)+.34*sin(4.48*t)*pulse(t*.89)**6;
      const brush=b[10+Number(fringe)];
      brush.rotation.set(.063*sin(t*1.67),0,.318*sin(1.22*t-.72));
      if(fringe){
        // Let the dossan continue down under gravity. Its short pause
        // relative to the neck is evaluated analytically for scrubbing.
        const buffered=(cycle+1-.17/duration)%1;
        const drop=smooth(buffered,.04,.23)*(1-smooth(buffered,.43,.63));
        b[3].rotation.set(.026*bite-.57*drop,.022*sin(t),.053*sin(2*t));
      }
    } else tail.rotation.set(.14*cos(4*t),(.12+listen*.37)*sin(t*7),0);
  };
}
