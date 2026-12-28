import {TourPeople} from './people.js?v=carry1';
import {identity} from './identity.js';
import {portrait} from './portrait.js';
import {clothMaterial,tailor} from './textiles.js';
import {court,crossings,spokes} from './world.js';
import {wardrobe,accessories} from './wardrobe.js';

const {sin,cos,PI,hypot,min,max} = Math;
const cotton=0xffebcc, ochre=0xc77c32, navy=0x293f58, teal=0x1a6666, claret=0x8b3644;
const wool=0x4d433a, amber=0x995a35, clay=0x824328, ivy=0x406548;

// TourPeople meshes are in metres, facing +Z. Students use field clothes,
// satchels and aprons; their hands and props share the same pose targets.
export function students(k) {
  // Match the 15 limestone treads in compassCourt. The torso follows the
  // smooth ramp while each sole settles on the highest tread under it.
  const start=court.island-.21, count=15, depth=(court.basin-court.island+.57)/count;
  const stairs=spokes.map(s=>({...s,heights:Array.from({length:count},(_,i)=>{
    const r=start+depth*(i+.5);
    return k.ground(r*s.x,court.z+r*s.z)+.046;
  })}));
  function ground(x,z,sole=false) {
    const v=z-court.z,r2=x*x+v*v;
    if(r2<(court.basin+1)**2) {
      if(r2>=start*start)for(const s of stairs) {
        const r=x*s.x+v*s.z;
        if(r<start||r>=start+depth*count||Math.abs(x*s.z-v*s.x)>2.14)continue;
        if(sole)return s.heights[Math.floor((r-start)/depth)];
        return k.ground(r*s.x,court.z+r*s.z)+.046;
      }
      if(r2<court.island**2)return court.deck+.006;
    }
    const h=k.height(x,z);
    if(Math.abs(x)<11 && crossings.some(c=>Math.abs(z-c)<2.4)) return h+.009;
    if(Math.hypot(x-34,z)<1.8) return h+.02;
    return h;
  }
  people(k,ground,campusCast);
}

function campusCast(k,cast){
  const T=k.THREE;
  const crew=(role,man,shirt,pants,skin,hair,apron,other={})=>
    ({role,man,shirt,pants,hair,skin,apron,leather:0x824323,style:2,...other});
  const student=(id,man,shirt,pants,skin,hair,extra={})=>
    ({museum:true,id,man,shirt,pants,skin,hair,longHair:!man,reader:true,style:2,
      scarf:teal,role:'visitor',leather:clay,shoe:0x472b24,...extra});

  const chef=cast('Stall chef',-16.15,29,PI/2,
    crew('path',true,0xfff6e6,navy,0xcf895f,0x49342a,0x1d584e,{stall:true,hat:'toque',grips:['crate']}));
  cast('Water student',1,14.53,-.24,
    crew('garden',false,cotton,navy,0xac6c4d,0x3c2520,teal,{hat:'straw',grips:['paddle','paddle']}));
  cast('Terrace server',29.7,32,-2.6,crew('stir',false,0xfff9e9,wool,0x87482f,0x301e19,claret,
    {job:'stir',grips:['paddle','paddle'],bowlBase:.99}));
  cast('Dinner guest',26,32,2.1,student(17,true,0xc98e49,navy,0xdf9b6c,0x784122,{reader:false,style:3}));

  cast('Field notes',26,-33,-2.14,student(0,false,teal,0xa1683b,0xa25b41,0x382b21),.98);
  cast('Brewing student',-38.3,4,2.32,crew('hall',true,cotton,navy,0x8a5135,0x2e211a,0x964b2a),1.04);
  cast('Orchard student',-31,-45.1,-2.74,crew('garden',false,cotton,wool,0xe1a774,0x774021,ivy,{hat:'straw'}));
  cast('Health student',57.9,1.1,-2.46,student(21,true,0xede5ce,navy,0x864d36,0x271813,{glasses:true}));
  cast('On break',20,18.6,1.42,crew('pour',false,0xf3d398,navy,0x96573a,0x2e2017,0x945733));
  cast('Reading a map',21.3,18.9,-1.71,student(4,false,claret,wool,0xdba171,0x713723),.97);
  cast('Riverside walk',-12,10,0,student(0,false,0xdfbd77,navy,0xbf8359,0x4e281a),1.02,[-12,24]);
  cast('Bridge walk',-9,16.7,0,crew('hall',true,cotton,navy,0xc38952,0x3c261f,amber),.99,[9,16.7]);

  cast('Coffee break',12.84,26.4,PI/2,crew('stir',false,teal,navy,0xbd7456,0x452421,null,{seated:true}));
  cast('Tea break',14.66,26.4,-PI/2,crew('garden',false,claret,wool,0xe1a36a,0x864725,null,{seated:true}));
  cast('Cask walk',-26,5.8,0,crew('pour',false,cotton,navy,0x754330,0x221916,claret),1,[-47,5.8]);
  cast('Orchard walk',-19,-44,0,crew('garden',true,cotton,wool,0xd18f66,0x5a3721,ivy,{hat:'straw'}),1.03,[-47,-44]);
  cast('Campus walk',27.5,-34.1,0,student(19,true,0xc78f5a,navy,0xa16841,0x412321,{style:1,pack:true}),1.02,[36.5,-34.1]);
  cast('Palm walk',34.5,-11,0,crew('carrier',false,cotton,wool,0xe09e68,0x64311f,ivy),1,[34.5,11]);
  cast('Pond walk',24,.44,0,student(0,false,0xf5dbb1,0x2a443a,0x754733,0x261d1e),1,[46,.44]);
  cast('Lab walk',52,5.25,0,crew('hall',true,0xe2cf9d,navy,0x774434,0x272121,teal),.98,[73,5.25]);
  cast('Café walk',24.6,27,0,crew('garden',true,cotton,navy,0x9b6541,0x351e1c,amber,{hat:'straw'}),1,[41.5,27]);
  cast('Market walk',22.7,18.45,0,student(20,false,ochre,wool,0xd59a6a,0x774b2e,{reader:false,pack:true}),.99,[36.2,18.45]);
  cast('Orchard crossing',-9,-29,0,student(8,true,claret,wool,0x9b6742,0x251d1b,{pack:true}),1.01,[9,-29]);
  cast('Dining crossing',10,43,0,crew('stir',false,cotton,navy,0xb7794a,0x68301b,teal),.97,[-10,43]);
  // Two open lanes beside the stall frame the walk towards the first clue.
  cast('Harvest class',-13.65,32,0,crew('carrier',false,cotton,wool,0xab6341,0x3c2219,0x82452d,
    {hat:'straw'}),1.02,[-13.65,22.8]).phase=2.5;
  cast('Quay walk',-10.38,19.8,0,crew('hall',true,cotton,wool,0x79412f,0x2a1a15,teal),1,[-10.38,25.1]).phase=1.2;

  // Compass Court. Stay on the centreline of each ramp. Both turns in a
  // bridge-to-bridge walk are on the flat island, inside the balustrade.
  function radial(degrees,r) {
    const {x,z}=spokes.find(s=>s.deg===degrees);
    return new T.Vector3(x*r,0,court.z+z*r);
  }
  function throughCourt(side) {
    const a=38*side,b=111*side;
    const approach=angle=>[court.basin+1.3,14,11.5,10.1].map(r=>radial(angle,r));
    const bends=[.13,.32,.5,.68,.87].map(f=>{
      const angle=(a+(b-a)*f)*PI/180;
      return new T.Vector3(sin(angle)*9.35,0,court.z-cos(angle)*9.35);
    });
    return new T.CatmullRomCurve3([...approach(a),...bends,...approach(b).reverse()]);
  }
  function stroll(name,curve,spec,scale,phase,speed) {
    const {x,z}=curve.getPoint(0);
    const actor=cast(name,x,z,0,spec,scale,curve);
    actor.phase=phase;
    actor.route.speed=speed;
  }
  stroll('Library walk',throughCourt(1),
    crew('garden',false,ochre,wool,0x90543b,0x321914,0x374634,{hat:'straw'}),.96,6.8,.94);
  stroll('North quay',throughCourt(-1),
    crew('path',true,0x8ca8b2,navy,0xb37252,0x572d20,null),1,18.2,1.07);
  const south=angle=>new T.LineCurve3(radial(angle,9.4),radial(angle,court.basin+1.3));
  stroll('Southwest crossing',south(-144),
    student(6,true,teal,wool,0x8b513a,0x291a15,{pack:true,reader:false}),1.01,13.8,1.02);
  stroll('Southeast crossing',south(144),
    crew('carrier',false,cotton,navy,0xc08761,0x462620,claret),.98,1.4,.91);
  const ring=Array.from({length:24},(_,i)=>{
    const a=i*PI/12;
    return new T.Vector3(7.6*sin(a),0,court.z-7.6*cos(a));
  });
  stroll('Compass walk',new T.CatmullRomCurve3(ring,true),
    student(18,false,claret,navy,0xb87953,0x352415,{reader:false,pack:true}),1,32,.88);

  // Workshop builders supply positions at floor level. Work targets and
  // handheld tools stay in the same local frame, with +Z facing the bench.
  const gripsByJob={
    stir:['paddle','paddle'],pour:['bottle'],carrier:['crate','crate'],
    sample:['stem','stem'],book:['crate','crate']
  };
  let staffCount=0;
  function addWorker(w) {
    const i=staffCount++,job=w.role||'hall';
    const spec=crew(job,w.man??(i%2===1),w.shirt??[cotton,0xfff7de,0xe7c59a,0xd3e5d0][i%4],
      i%3?navy:wool,w.skin??[0x9d5e3f,0xe0a571,0xc88862,0x734631,0xd89d78][i%5],
      w.hair??[0x2c1f17,0x794329,0x48302b,0x351f1b][i%4],
      w.apron===undefined?[ivy,teal,claret,amber,navy][i%5]:w.apron,
      {job,hat:w.hat,reach:w.reach,grips:w.grips??gripsByJob[job]});
    const a=cast(w.name||'Workshop '+job,w.x,w.z,w.yaw??0,spec);
    if(job==='welcome')a.phase=i*3.1+1.3;
    return a;
  }
  addWorker({name:'Welcome guide',x:-13.6,z:50,yaw:.38,role:'welcome',hat:'straw',shirt:cotton,apron:teal});
  addWorker({name:'Riverside guide',x:-13.6,z:21,yaw:.45,role:'welcome',shirt:cotton,apron:teal});
  addWorker({name:'Compass guide',x:-2.6,z:-3.5,yaw:-.48,role:'book',shirt:cotton,apron:teal});
  k.addWorker=addWorker;
  for(const w of k.workers??[])addWorker(w);

  return chef;
}

// Each scene owns its actors, pose cache and contact shadows. The store
// supplies a flat floor and registers its staff without the outdoor routes.
export function people(k,ground,assemble,studio){
  const {THREE:T, camera, scene, state}=k;
  const actors=[];
  function cast(name,x,z,yaw,spec,scale=1,end=null) {
    spec=spec.identity?spec:{...wardrobe(name,spec),identity:identity(name)};
    const obj=new T.Group();
    obj.name=name;
    obj.scale.setScalar(scale);
    obj.rotation.y=yaw;
    obj.position.set(x,spec.stall?.23:ground(x,z),z);
    scene.add(obj);
    const actor={obj,spec,scale,phase:actors.length*4.33,walk:0,cycle:0,last:-Infinity};
    actor.dress=accessories(actor,T,tailor);
    if(end) {
      const curve=Array.isArray(end)
        ?new T.LineCurve3(new T.Vector3(x,0,z),new T.Vector3(end[0],0,end[1])):end;
      actor.route={curve,length:curve.getLength(),speed:.96*scale};
    } else if(!spec.seated && !spec.stall && !spec.mobile) {
      k.block(x,z,.44,.44);
    }
    actors.push(actor);
    return actor;
  }
  const first=assemble(k,cast);
  const fabric=clothMaterial(T);
  const uniform=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const linear=new Float32Array(256);
  for(let i=0;i<256;i++) linear[i]=new T.Color(i*0x010101).r;
  // Rounded silhouettes of small props. Each ring controls both radius
  // and colour so bottle, seal, stopper and contents take a single draw.
  function accessory(rows,folds=false) {
    const g=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),folds?84:16);
    const p=g.attributes.position, colors=new Float32Array(p.count*3), c=new T.Color();
    for(let i=0;i<p.count;i++) {
      const [r,y,color]=rows[i%rows.length];
      c.setHex(color);
      if(folds) {
        const angle=Math.atan2(p.getX(i),p.getZ(i));
        const f=y>.072?1+.032*cos(21*angle):1;
        p.setXYZ(i,r*sin(angle)*f,y,r*cos(angle)*f*1.16);
        c.multiplyScalar(.82+(f-1)*3);
      }
      c.toArray(colors,i*3);
    }
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    if(folds) g.computeVertexNormals();
    return new T.Mesh(g,uniform);
  }

  // Three vertices on the scalp track its rigid frame, including sideways
  // glances and nods. The toque remains clear of the brows through each pose.
  function hatAnchor(hat,rig,man) {
    const p=rig.positions, hair=rig.groups.find(g=>g.name==='Hair');
    let top=hair.from, left=top, right=top;
    for(let i=top;i<hair.to;i+=3){
      if(p[i+1]>p[top+1])top=i;
      if(p[i]<p[left])left=i;
      if(p[i]>p[right])right=i;
    }
    const point=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3();
    const pose=new T.Matrix4();
    function basis(){
      point.fromArray(p,left);
      x.fromArray(p,right).sub(point).normalize();
      y.fromArray(p,top).sub(point);
      z.crossVectors(x,y).normalize();
      y.crossVectors(z,x);
      return pose.makeBasis(x,y,z).setPosition(point);
    }
    hat.position.set(0,man?1.693:1.623,-.018);
    hat.rotation.z=-.046;
    hat.updateMatrix();
    const bind=basis().clone().invert().multiply(hat.matrix);
    hat.matrixAutoUpdate=false;
    return ()=>{hat.matrix.multiplyMatrices(basis(),bind);hat.matrixWorldNeedsUpdate=true};
  }

  // A near portrait uses ISG's full face, hair and hand meshes. Keep a
  // buffer around the viewing distance so a step back won't rebuild a rig.
  function detail(a) {
    if(!a.action&&!a.spec.job&&a.spec.grips)return 2;
    if(state.quality!=='light'&&a.distance<(a.level===2?5.85:4.25))return 2;
    return a.distance<(a.level>0?12:9)?1:0;
  }
  function figure(spec,level) {
    const uniformSpec={...spec,distant:level===0};
    const rig=studio?.rig??(spec.museum?TourPeople.createVisitor(uniformSpec,level<2):TourPeople.createCrew(uniformSpec,level<2));
    const geo=new T.BufferGeometry();
    geo.setIndex(new T.BufferAttribute(rig.indices,1));
    const dynamic=buffer=>new T.BufferAttribute(buffer,3).setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position',dynamic(rig.positions));
    geo.setAttribute('normal',dynamic(rig.normals));
    const color=Float32Array.from(rig.colors,v=>linear[v]);
    // Ambient occlusion underneath the jawline and inner collar.
    const neck=rig.groups.find(g=>g.name==='Neck');
    for(let i=neck.from;i<neck.to;i+=3) {
      const y=rig.positions[i+1]-(spec.man?1.43:1.36);
      const w=.93-.16*Math.min(1,y/.12);
      color[i]*=w;color[i+1]*=w;color[i+2]*=w;
    }
    const {cloth,dye}=tailor(T,geo,rig,spec);
    portrait(rig,spec,color,level,cloth,dye);
    geo.setAttribute('color',new T.BufferAttribute(color,3));
    geo.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.16);
    const soles=rig.groups.filter(g=>g.shoe).map(g=>[g,rig.groups.find(t=>t.trouser&&t.side===g.side)]);
    return {geo,rig,level,soles,support:neckSupport(rig,spec,neck)};
  }
  // Keep only the most recently exchanged figures. Nearby students often
  // cross the same distance boundary again on the return leg of a walk.
  const resting=new Map();
  function outfit(a,level) {
    const {spec,obj}=a,key=obj.id*3+level;
    const next=resting.get(key)??figure(spec,level);
    resting.delete(key);
    if(a.body) {
      resting.set(obj.id*3+a.level,a.figure);
      while(resting.size>(state.quality==='light'?4:10)) {
        const oldest=resting.keys().next().value;
        resting.get(oldest).geo.dispose();
        resting.delete(oldest);
      }
    }
    a.figure=next;
    Object.assign(a,next);
    a.last=-Infinity;
    if(a.body) {
      a.body.geometry=next.geo;
      if(a.hat)a.followHead=hatAnchor(a.hat,next.rig,spec.man);
      return;
    }
    a.body=new T.Mesh(next.geo,fabric);
    a.body.receiveShadow=true;
    obj.add(a.body);
    if(spec.hat==='toque') {
      const white=0xfff8e6;
      a.hat=accessory([[.074,0,white],[.094,.003,white],[.095,.053,white],[.094,.061,0xdbc7ab],
        [.099,.067,white],[.114,.092,white],[.123,.135,white],[.12,.155,white],
        [.107,.178,white],[.069,.189,white],[0,.191,white]],true);
      a.followHead=hatAnchor(a.hat,next.rig,spec.man);
      obj.add(a.hat);
    }
    if(a.action)return;
    if(spec.job)tools(a);
    else if(spec.stall) {
      a.spoon=accessory([[0,-.102,clay],[.015,-.10,clay],[.015,.09,0xcc9059],
        [.031,.126,0xd89e65],[.034,.16,0xcb8752],[.026,.181,ochre],[0,.193,ochre]]);
      const bowl=a.spoon.geometry.attributes.position;
      for(let i=0;i<bowl.count;i++)if(bowl.getY(i)>.1) {
        bowl.setZ(i,bowl.getZ(i)*.39-.008);
      }
      a.spoon.geometry.computeVertexNormals();
      obj.add(a.spoon);
    } else if(spec.grips) {
      const seal=0x35362e, label=0xfff1cf, rim=0xd4e7dc;
      a.samples=[0x70beda,0xcf7921].map(liquid=>accessory([[0,-.08,rim],[.018,-.077,rim],
        [.018,-.069,liquid],[.018,.05,liquid],[.018,.054,label],[.018,.065,label],
        [.018,.069,liquid],[.018,.083,liquid],[.018,.088,rim],[.013,.098,rim],
        [.014,.1,seal],[.015,.116,seal],[0,.116,seal]]));
      obj.add(...a.samples);
    }
  }

  // The shared rig rotates the head about its centre. Redirect a nod around
  // the upper neck, below the ears, as in Astra. The mouth, eyes, hair,
  // glasses and headwear travel as one. Blend the upper neck into this
  // displacement while the bottom of the neck stays seated in the collar.
  function neckSupport(rig,spec,neck) {
    const p=rig.positions,portrait=rig.groups.find(g=>g.name==='Portrait');
    // The two opposite vertices at the equator of the face grid follow
    // the skull even while the lids blink. Get the ring stride from its
    // first indexed triangle rather than the wardrobe or detail setting.
    const stride=rig.indices[portrait.start+2]-rig.indices[portrait.start];
    const start=portrait.from+3*stride*Math.round(stride*.42);
    const front=start+3*stride/2;
    const forward=new T.Vector3(),up=new T.Vector3(),lateral=new T.Vector3();
    const head=spec.man?1.65:1.58;
    const hat=rig.groups.find(g=>/^(Work cap|Sun hat|Newsboy cap)$/.test(g.name));
    const weight=new Float32Array((neck.to-neck.from)/3);
    for(let i=neck.from;i<neck.to;i+=3) {
      const h=min(1,max(0,(p[i+1]-head+.169)/.13));
      weight[(i-neck.from)/3]=h*h*(3-2*h);
    }
    return ()=>{
      forward.fromArray(p,front).sub(up.fromArray(p,start)).normalize();
      lateral.fromArray(p,start+3*stride*.75).sub(up.fromArray(p,start+3*stride*.25)).normalize();
      up.crossVectors(forward,lateral).normalize();
      const nod=max(-.16,min(.58,-forward.y));
      const reach=.018+.076*nod;
      const dx=forward.x*reach,dy=.004*nod,dz=forward.z*reach;
      for(let i=portrait.from;i<neck.from;i+=3) {
        p[i]+=dx;p[i+1]+=dy;p[i+2]+=dz;
      }
      for(let i=neck.from;i<neck.to;i+=3) {
        const f=weight[(i-neck.from)/3]*.51;
        p[i]+=dx*f;p[i+1]+=dy*f;p[i+2]+=dz*f;
      }
      // Lift only the brim side so that a downward glance leaves the eyes
      // visible. The lower rear edge still rests against the hair.
      if(hat)for(let i=hat.from;i<hat.to;i+=3) {
        const d=(p[i]-p[start])*forward.x+(p[i+1]-p[start+1])*forward.y+(p[i+2]-p[start+2])*forward.z;
        const rise=max(0,(d-.074)*.068);
        p[i]+=rise*up.x;p[i+1]+=rise*up.y;p[i+2]+=rise*up.z;
      }
    };
  }

  const upright=new T.Vector3(0,1,0),shaft=new T.Vector3();
  const crateGrip=.314; // Half the distance between the two upright handles, in metres.
  const handAxes=axis=>({right:{axis},left:{axis}});
  function tools(a) {
    const {obj,spec}=a;
    switch(spec.job) {
      case 'stir': {
        const length=spec.reach===.76?.832:.736;
        a.tool=accessory([[0,0,clay],[.064,0,clay],[.078,.025,amber],[.078,.158,0xcd8951],
          [.019,.226,amber],[.018,length-.034,0xdca066],[.024,length-.027,clay],[.022,length,amber],[0,length,amber]]);
        const p=a.tool.geometry.attributes.position;
        for(let i=0;i<p.count;i++)if(p.getY(i)<.18)p.setZ(i,p.getZ(i)*.24);
        a.tool.geometry.computeVertexNormals();
        obj.add(a.tool);
        break;
      }
      case 'pour': {
        const glass=0x233e2d,paper=0xffe5ae;
        a.tool=accessory([[0,-.316,glass],[.04,-.316,glass],[.043,-.305,glass],[.043,-.237,glass],
          [.043,-.233,paper],[.043,-.128,paper],[.043,-.124,glass],[.043,-.113,glass],
          [.018,-.084,glass],[.015,-.074,claret],[.015,-.012,claret],[.019,-.011,amber],
          [.019,0,amber],[.011,0,glass],[0,-.01,glass]]);
        a.stream=accessory([[.003,-.215,claret],[.005,0,0xc26343]]);
        obj.add(a.tool,a.stream);
        break;
      }
      case 'sample':
        a.glasses=[claret,0xecab39].map(wine=>accessory([[0,-.055,0xcdc3a4],[.036,-.055,0xfff0cd],
          [.036,-.051,0xfff0cd],[.003,-.046,0xeedebb],[.003,.038,0xfff4d8],[.031,.049,wine],
          [.038,.072,wine],[.036,.089,wine],[0,.089,wine]]));
        obj.add(...a.glasses);
        break;
      case 'carrier': case 'book':
        a.tool=handheld(spec.job);
        obj.add(a.tool);
        break;
    }
  }
  function work(a,time,look) {
    const {man,job,reach}=a.spec,axis=[0,1,0];
    const wave=sin(time*1.14),sway=.014*sin(time*1.2);
    switch(job) {
      case 'welcome': {
        // A short open-palm greeting, with a pause between waves. The elbow
        // leads the hand up and the fingers relax on the way back down.
        const t=(time+1.42)%6.8;
        const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
        const lift=ease(t/1.04)*ease((3.82-t)/1.18);
        const bend=ease((t-.09)/1.13)*ease((3.68-t)/1.12);
        const open=ease((t-.19)/.93)*ease((3.49-t)/1.02);
        const beat=ease((t-.94)/.37)*ease((2.78-t)/.46);
        const swing=beat*sin(7.4*(t-1.14));
        const right={free:true,lift:-.09+lift*1.01,spread:.22+.35*lift,
          bend:.34+1.51*bend,drift:.04+.10*lift+.094*swing,
          roll:-.09-1.38*open,wave:.147*beat*sin(7.4*(t-1.21)),open};
        const left={free:true,lift:-.106+.034*wave,spread:.231+.021*lift,
          bend:.36+.07*lift,drift:.025,roll:.17,wave:-.016,open:.045};
        return {look,left,right,sway:sway*.6+.012*lift,bend:.018*lift};
      }
      case 'stir': {
        // The cap uses the same clock and blade position as the punch-down.
        const phase=1.58*(time-a.phase),wide=reach===.76;
        const tip=[(wide?.155:.103)*cos(phase),(a.spec.bowlBase??.87)+(wide?.105:.035)*sin(2*phase),(reach??.58)+.10*sin(phase)];
        const upper=[-.207+.036*cos(phase),1.425+.034*sin(phase),wide?.351:.305];
        shaft.set(upper[0]-tip[0],upper[1]-tip[1],upper[2]-tip[2]).normalize();
        a.tool.position.fromArray(tip);
        a.tool.quaternion.setFromUnitVectors(upright,shaft);
        // Fixed grip spacing on a rigid shaft. Bias the end of the handle
        // to the worker's right, clear of the cheek at the top of the lift.
        const axis=shaft.toArray(),grasp=d=>tip.map((v,i)=>v+d*axis[i]);
        return {look:tip,bend:.17+.055*sin(phase),sway:.036*cos(phase),
          right:grasp(wide?.758:.661),left:grasp(wide?.505:.403),grip:handAxes(axis)};
      }
      case 'sort':
        return {look:[sway,.91,.43],bend:.24+.027*wave,sway,
          left:[.154+.05*wave,1.018+.038*cos(time*2.28),.41+.075*sin(time*1.48)],
          right:[-.148+.058*cos(time*1.3),1.026-.047*cos(time*2.28),.416+.06*wave]};
      case 'cellar':
        return {look:[.139,1.1,.46],bend:.125,sway,
          left:[.126+.044*wave,1.11+.05*cos(time*1.14),.441],right:[-.139,1.035+.028*wave,.381]};
      case 'book': case 'carrier': {
        // Keep the load close to the apron at elbow height, thumbs up.
        const book=job==='book',width=book?.125:crateGrip;
        const y=book?1.156+.009*wave:(man?1.095:1.057)+.006*wave,z=book?.301:.325;
        a.tool.position.set(sway,y,z);
        return {look,sway,left:[width+sway,y,z],right:[-width+sway,y,z],grip:handAxes(axis)};
      }
      case 'sample': {
        const right=[-.146,1.164+.076*wave,.35],left=[.145,1.15-.067*wave,.351];
        a.glasses[0].position.fromArray(right);
        a.glasses[1].position.fromArray(left);
        return {look:[-.14*wave,1.306,.32],right,left,sway,grip:handAxes(axis)};
      }
      case 'pour': {
        const fraction=min(1,max(0,.55+.61*wave));
        const s=fraction*fraction*(3-2*fraction),tilt=.28+s*1.64;
        const axis=[sin(tilt),cos(tilt),0],mouth=[-.13*(1-s),1.426-.242*s,.36+.06*s];
        const right=mouth.map((v,i)=>v-.193*axis[i]);
        a.tool.position.fromArray(mouth);a.tool.rotation.z=-tilt;
        a.stream.position.copy(a.tool.position);
        a.stream.visible=s>.97;
        return {look:[0,1.05,.42],left:[.173,1.022,.359],right,grip:{right:{axis}}};
      }
      default: return {look,sway};
    }
  }

  const props=new Map();
  function handheld(kind){
    if(props.has(kind))return new T.Mesh(props.get(kind),uniform);
    const vertices=[],normals=[],colors=[],indices=[],color=new T.Color();
    function add(g,x,y,z,c) {
      const i=vertices.length/3;
      g.translate(x,y,z);color.setHex(c);
      vertices.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
      for(let n=0;n<g.attributes.position.count;n++)colors.push(color.r,color.g,color.b);
      for(const j of g.index.array)indices.push(i+j);
    }
    const box=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d),x,y,z,c);
    const gold=0xd9a34b;
    if(kind==='book') {
      box(0,0,0,.245,.193,.032,0xffdfae);
      for(const s of [-1,1]){
        box(0,0,s*.018,.251,.201,.006,teal);
        box(s*.103,0,.022,.003,.16,.002,gold);
        box(0,s*.078,.022,.209,.003,.002,gold);
        box(s*.125,0,0,.014,.201,.046,clay);
      }
      add(new T.BoxGeometry(.05,.05,.004).rotateZ(PI/4),0,.01,.023,gold);
      box(0,-.046,.023,.077,.005,.002,gold);
    } else {
      box(0,-.098,0,.488,.02,.276,clay);
      for(const s of [-1,1]){
        for(const t of [-1,1])box(s*.218,-.011,t*.114,.03,.18,.03,clay);
        for(let i=0;i<3;i++){
          const y=-.067+i*.056;
          box(0,y,s*.138,.51,.048,.018,i%2?amber:0xc08748);
          box(.244*s,y,0,.022,.048,.258,amber);
        }
        // Round 30 mm grip matches the curled fingers. Leave room for
        // fingers between the dowel and the slats, clear of both lugs.
        add(new T.CylinderGeometry(.015,.015,.136,12),s*crateGrip,0,0,clay);
        for(const t of [-1,1]){
          box(s*.291,t*.068,0,.076,.018,.042,clay);
          add(new T.CylinderGeometry(.016,.016,.014,12),s*crateGrip,t*.052,0,gold);
        }
      }
      for(let i=0;i<24;i++){
        const x=(i%6-2.5)*.068,z=(Math.floor(i/6)-1.5)*.063;
        add(new T.SphereGeometry(.043,6,4),x,.042+.014*sin(i*1.63),z,[0x853958,0x502442,0x672952][i%3]);
      }
    }
    const g=new T.BufferGeometry();
    for(const [id,data] of [['position',vertices],['normal',normals],['color',colors]])
      g.setAttribute(id,new T.Float32BufferAttribute(data,3));
    g.setIndex(indices);props.set(kind,g);
    return new T.Mesh(g,uniform);
  }

  function activity(a,time,eye) {
    if(a.action)return a.action(time);
    if(a.spec.museum) return {studyArt:a.spec.reader?.31+.26*sin(.76*time):.14};
    const look=[0,1.6,2];
    if(a.distance<5&&!a.route){
      const {x,z}=a.obj.position,dx=eye.x-x,dz=eye.z-z,yaw=a.obj.rotation.y;
      const forward=sin(yaw)*dx+cos(yaw)*dz;
      if(forward>.1) {
        look[0]=(cos(yaw)*dx-sin(yaw)*dz)*.8;
        look[1]=eye.y-a.obj.position.y;
        look[2]=max(forward,1.1);
      }
    }
    if(a.spec.seated) {
      // Keep the heel of one hand near the saucer while the other gestures.
      const beat=.5+.5*sin(time*1.41),lift=beat*beat*(.5+.5*sin(.83*time));
      return {look,left:[.158,1.132,.352],right:[-.163+.04*lift,1.13+.081*lift,.334-.02*lift]};
    }
    if(a.spec.job)return work(a,time,look);
    const axis=[0,1,0];
    if(a.samples) {
      const lift=sin(time*1.18)*.035;
      const right=[-.15,1.192+lift,.35],left=[.159,1.192-lift,.35];
      a.samples[0].position.fromArray(right);
      a.samples[1].position.fromArray(left);
      return {look,left,right,grip:{left:{axis},right:{axis}}};
    }
    if(a.spoon) {
      const right=[-.156+.033*sin(time),1.143+.017*cos(time),.327+.029*cos(time)];
      a.spoon.position.fromArray(right);
      return {look,right,grip:{right:{axis}}};
    }
    return a.route?null:{look};
  }

  // Match each planted sole to its local bridge or hillside height.
  // Keep the same swing clearance as on a level path.
  function stepOnSlope(a) {
    const {obj,rig,scale}=a, {x,y,z}=obj.position;
    const C=cos(obj.rotation.y)*scale,S=sin(obj.rotation.y)*scale,p=rig.positions;
    for(const [shoe,leg] of a.soles) {
      let low=Infinity,adjustment=-Infinity, X=0,Z=0,total=0;
      for(let i=shoe.from;i<shoe.to;i+=3) {
        const h=p[i+1];
        if(h>.075) continue;
        const local=ground(x+C*p[i]+S*p[i+2],z+C*p[i+2]-S*p[i],true);
        low=min(low,h);
        adjustment=max(adjustment,(local-y)/scale-h);
        const weight=.075-h;
        X+=weight*p[i];Z+=weight*p[i+2];total+=weight;
      }
      shoe.contact=null;
      if(!total) continue;
      if(low<.058) shoe.contact=[(C*X+S*Z)/total,(C*Z-S*X)/total,1-low/.058];
      const dy=adjustment+low;
      if(!(Math.abs(dy)>.0001)) continue;
      for(let i=shoe.from+1;i<shoe.to;i+=3)p[i]+=dy;
      for(let i=leg.from+1;i<leg.to;i+=3)p[i]+=dy*min(1,max(0,(.48-p[i])/.32));
    }
  }
  // Rest the hip on a 516 mm seat. Roll the fabric around the two bends
  // while leaving the shoe and torso frames intact.
  function seat({positions:p,normals:n,groups}) {
    for(const g of groups) for(let i=g.from;i<g.to;i+=3) {
      const y=p[i+1], z=p[i+2];
      if(g.shoe){p[i+2]+=.36;continue}
      if(!g.trouser){p[i+1]-=.27;continue}
      const weight=max(0,min(1,(y-.382)/.12,(.936-y)/.14));
      const angle=weight*1.37, C=cos(angle), S=sin(angle);
      const height=y<.48?y*1.03:y<.84?.494+(y-.48)*.213:y-.27;
      p[i+1]=height+S*z;
      p[i+2]=max(0,min(.36,.84-y))+C*z;
      const v=n[i+1],w=n[i+2];
      n[i+1]=C*v+S*w;
      n[i+2]=C*w-S*v;
    }
  }
  function animate(a,t) {
    const {rig,body}=a, time=t+a.phase;
    const pose=activity(a,time,camera.position);
    studio?.adjust?.(a,time,pose);
    if(pose?.look) {
      // Aim past the near counter. Looking straight at a hand a few
      // centimetres below the chin can fold the face through the collar.
      const [x,y,z]=pose.look, bend=pose.bend||0;
      const h=(a.spec.man?1.65:1.58)-.097*bend;
      const yawLimit=.75*max(.1,z);
      const depth=max(.12,z-.55*bend);
      const gaze=(bend>.1?.44:a.spec.job==='sample'?.25:.302)+.026*sin(.92*time);
      pose.look=[max(-yawLimit,min(yawLimit,x)),max(h-gaze*hypot(x,depth),min(h+.18*depth,y)),z];
    }
    rig.pose(time,a.walk,a.cycle,pose);
    a.support();
    if(a.hat)a.followHead();
    if(a.spec.seated)seat(rig);
    else if(!a.spec.stall)stepOnSlope(a);
    body.geometry.attributes.position.needsUpdate=true;
    body.geometry.attributes.normal.needsUpdate=true;
    a.dress?.();
    a.last=t;
  }

  const position=new T.Vector3(),tangent=new T.Vector3();
  function walk(a,t,dt) {
    const {curve,length,speed}=a.route;
    const elapsed=t+a.phase;
    let travelled=speed*elapsed, f=(travelled%length)/length, turn=0, stride=1;
    // A closed circuit keeps a continuous pace and gait through the seam.
    // On open paths pause to turn before accelerating along the return leg.
    if(!curve.closed) {
      const ramp=.42, duration=length/speed+ramp, half=duration+2.8;
      const timer=elapsed%(2*half), returning=timer>=half;
      const time=timer%half, rest=max(0,duration-time);
      travelled=speed*(time<ramp?time**2/(2*ramp):rest<ramp?length/speed-rest**2/(2*ramp):time-ramp*.5);
      f=min(1,travelled/length);
      if(returning)f=1-f;
      const u=min(1,max(0,(time-duration-.72)/1.35));
      turn=PI*((returning?1:0)+u*u*(3-2*u));
      stride=min(1,time/ramp,rest/ramp);
    }
    let {x,z}=curve.getPointAt(f,position);
    curve.getTangentAt(f,tangent);
    const yaw=Math.atan2(tangent.x,tangent.z);
    // Pick a passing side once, then steer back into the lane. Stay on
    // navigable surfaces and leave a clear lane on the narrow bridges.
    const eye=camera.position, u=tangent.z, v=-tangent.x;
    const distance=hypot(x-eye.x,z-eye.z);
    if(distance<3 && !state.reduced && Math.abs(ground(x,z)+1.6-eye.y)<1.3) {
      const side=(x-eye.x)*u+(z-eye.z)*v;
      if(!a.passing)a.passing=side<0?-1:1;
      const width=max(0,min(.86,.82-side*a.passing));
      const goal=a.passing*min(1,(3-distance)/1.82)*width;
      a.offset=(a.offset||0)+(goal-(a.offset||0))*min(1,dt*12);
    } else {
      a.passing=0;
      a.offset=(a.offset||0)*max(0,1-dt*4);
    }
    const offset=a.offset;
    if(Math.abs(offset)>.001 && k.valid(x+u*offset,z+v*offset,ground(x,z))){
      x+=u*offset;z+=v*offset;
    }
    a.obj.position.set(x,ground(x,z),z);
    a.obj.rotation.y=yaw+turn;
    a.walk=state.reduced?0:stride;
    a.cycle=travelled/(.952*a.scale);
  }

  // A single studio actor uses the same tools, skinning and gaze as the world.
  // Leave scene traversal, LOD scheduling and contact shadows to the campus.
  if(studio) {
    first.distance=3;
    outfit(first,2);
    return time=>animate(first,time);
  }

  // The sun shadows use a static cache. One dynamic instanced pass
  // gives every person a small soft contact patch on the walking surface.
  const shadeMap=document.createElement('canvas');
  shadeMap.width=shadeMap.height=64;
  const ctx=shadeMap.getContext('2d');
  const gradient=ctx.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0,'#231515ac');
  gradient.addColorStop(1,'#160e0300');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  const shade=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-PI/2),
    new T.MeshBasicMaterial({map:new T.CanvasTexture(shadeMap),transparent:true,depthWrite:false}),(actors.length+24)*3);
  shade.frustumCulled=false;
  scene.add(shade);
  const patch=new T.Matrix4();
  function contact(a) {
    const {x,y,z}=a.obj.position;
    const dx=(ground(x+.1,z)-ground(x-.1,z))*5;
    const dz=(ground(x,z+.1)-ground(x,z-.1))*5;
    patch.set(1.32,0,0,x+.15, dx*1.32,1,dz*.82,y+.012+dx*.15-dz*.08, 0,0,.82,z-.08, 0,0,0,1);
    shade.setMatrixAt(shade.count++,patch);
    if(a.distance<19)for(const [shoe] of a.soles)if(shoe.contact) {
      const [u,v,r]=shoe.contact;
      const h=ground(x+u,z+v,true);
      patch.set(.34*r,0,0,x+u,dx*.34*r,1,dz*.44*r,h+.01,0,0,.44*r,z+v,0,0,0,1);
      shade.setMatrixAt(shade.count++,patch);
    }
  }

  // Admit the nearest outfits first and stagger weight updates. Off-screen
  // walkers follow their routes without calculating a new skin every frame.
  // Prepare the chef so lamplight registers the shared fabric material.
  if(first)outfit(first,2);
  const projection=new T.Matrix4(), frustum=new T.Frustum(), sphere=new T.Sphere(new T.Vector3(),1.18);
  k.tick((time,dt=0)=>{
    const t=state.reduced?0:time;
    camera.updateMatrixWorld();
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(projection);
    for(const a of actors) {
      if(a.route) walk(a,t,dt);
      a.distance=a.obj.position.distanceTo(camera.position);
      sphere.center.copy(a.obj.position);
      sphere.center.y+=.9;
      const near=(a.route||a.spec.mobile)&&hypot(a.obj.position.x-camera.position.x,a.obj.position.z-camera.position.z)<.38;
      a.obj.visible=!near&&a.distance<(state.quality==='light'?23:48)&&frustum.intersectsSphere(sphere);
    }
    actors.sort((a,b)=>a.distance-b.distance);
    let built=0;
    shade.count=0;
    shade.material.opacity=k.twilight?.7:1;
    for(const a of actors) {
      if(!a.obj.visible)continue;
      const level=detail(a);
      if(a.level!==level&&built<(dt===0?6:1)) {
        outfit(a,level);
        built++;
      }
      // Keep the handheld props hidden until their owner has a mesh.
      if(!a.rig){a.obj.visible=false;continue}
      if(a.stream&&a.obj.name==='Beverage steward') {
        const serving=k.serving??claret;
        if(a.serving!==serving) {
          a.serving=serving;
          const color=a.stream.geometry.attributes.color,liquid=new T.Color(serving);
          for(let i=0;i<color.count;i++)color.setXYZ(i,liquid.r,liquid.g,liquid.b);
          color.needsUpdate=true;
        }
      }
      const rate=a.distance<7?24:a.distance<16?14:a.route?7:3;
      if(t<a.last||t-a.last>=1/rate)animate(a,t);
      if(a.distance<32)contact(a);
    }
    shade.instanceMatrix.needsUpdate=true;
  });
  // Detached outfits are outside the scene traversed at room teardown.
  return ()=>{
    for(const {geo} of resting.values())geo.dispose();
    resting.clear();
  };
}
