import * as T from 'three';

const {smoothstep,clamp}=T.MathUtils;
const amber=0xb95312;
const cupRadius=.0315,depth=.0163;
const jugRadius=.034, floor=.009, neck=.084;
const fillDepth=3*depth*(cupRadius/jugRadius)**2;

// The winery mesh already has a capped, four-ring fill. Its baked scale
// shrinks around the *foot* of the stem, pulling wine through the bowl.
// Move the rings in the glass frame instead, including the lower flare.
function wineLevel(actor) {
  const [,,glass,wine,jet,splash]=actor.skeleton.bones;
  const {position,skinIndex}=actor.geometry.attributes;
  const start=skinIndex.array.findIndex((bone,i)=>i%4===0 && bone===3)/4;
  const base=.096, full=.142;
  const rings=[base,.107,.126,full];
  const radii=[.0117,.0297,.0397,.0391];
  const columns=Array.from({length:16},(_,j)=>{
    // The bottom two rows are interleaved in the export.
    const low=j<2?j:2*j;
    const angle=Math.atan2(position.getX(start+low),position.getZ(start+low));
    return {x:Math.sin(angle),z:Math.cos(angle),ids:[low,j<2?j+2:low+1,32+j,48+j]};
  });
  return t=>{
    // The leading edge is in flight until it reaches the bowl. Keep the
    // source's taper at cutoff, but don't retract the stream up the neck.
    const landed=t>=.90;
    const flow=jet.scale.x>.001;
    const reset=clamp(splash.position.y-glass.position.y-.0005,base,full);
    const height=t<3.1 ? base+(full-base)*smoothstep(t,.90,3.08) : reset;
    const wet=height>base+.000002;
    wine.scale.copy(glass.scale);
    wine.position.copy(glass.position);
    for(let row=0;row<4;row++) {
      const y=Math.min(height,rings[row]);
      let segment=1;
      while(segment<3 && y>rings[segment])segment++;
      const lo=segment-1;
      const r=wet ? T.MathUtils.lerp(radii[lo],radii[segment],(y-rings[lo])/(rings[segment]-rings[lo])) : 0;
      for(const {x,z,ids} of columns)position.setXYZ(start+ids[row],r*x,y,r*z);
    }
    position.needsUpdate=true;
    if(landed && flow)jet.scale.y=jet.position.y-glass.position.y-height;
    if(!landed || !flow)splash.scale.setScalar(.00001);
    splash.position.y=glass.position.y+height;
  };
}

export function tastingLevel(actor) {
  if(actor.userData.action==='Pour wine by the stem')return wineLevel(actor);
  return flightLevel(actor);
}

// The actual bottle, splash, stream and glass are all animated. The
// export only retains a coloured disk in the foot of the glass. Rebuild
// the column up to the moving splash, following the inside of the bowl.
function flightLevel(actor) {
  const [,,glass,colour,stream,splash]=actor.skeleton.bones;
  const profile=[[.024,.0158],[.033,.0258],[.047,.0306],[.069,.0296]];
  const geo=new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),32);
  const mat=new T.MeshStandardMaterial({color:0x964315,roughness:.28,side:T.DoubleSide});
  const body=new T.Mesh(geo,mat);
  body.name='Flight measure';
  glass.add(body);
  const cap=new T.Mesh(new T.CylinderGeometry(1,1,.0007,32),mat);
  cap.name='Flight meniscus';
  glass.add(cap);
  const p=geo.attributes.position;
  return ()=>{
    const level=splash.position.y-glass.position.y;
    const height=.024+Math.max(stream.scale.x>.001 ? .0003 : 0,(level-.024)*colour.scale.y);
    body.visible=cap.visible=height>.0241;
    if(!body.visible)return;
    for(let j=1;j<profile.length;j++) {
      const [y,r]=profile[j], [lo,rad]=profile[j-1];
      const h=Math.min(y,height);
      if(height<=lo)continue;
      const width=rad+(r-rad)*(h-lo)/(y-lo);
      for(let i=0;i<=32;i++) {
        const k=i*profile.length+j, a=i*Math.PI/16;
        p.setXYZ(k,width*Math.sin(a),h,width*Math.cos(a));
        if(h>=height)for(let n=j+1;n<profile.length;n++)p.copyAt(k+n-j,p,k);
      }
      cap.position.y=h;
      cap.scale.set(width,1,width);
    }
    p.needsUpdate=true;
    if(stream.scale.x>.001)stream.scale.y=stream.position.y-glass.position.y-height;
  };
}

// Integrate slices across the cylindrical interior. The surface is
// horizontal in the room even as the server rolls the glass jug.
const slices=48;
const thickness=Array.from({length:slices},(_,j)=>{
  const u=(j+.5)/slices*2-1;
  return Math.sqrt(1-u*u);
});
const sum=thickness.reduce((a,b)=>a+b);
function volumeHeight(intercept,slope) {
  let amount=0;
  for(let i=0;i<slices;i++) {
    const x=((i+.5)/slices*2-1)*jugRadius;
    amount+=thickness[i]*clamp(intercept-x*slope,0,neck-floor);
  }
  return amount/sum;
}

export function decanter(actor,sides,levels) {
  const bones=actor.skeleton.bones;
  const jug=bones[5],stream=bones[10], pot=bones[0];
  const group=[...bones.slice(5,9),...sides[1].grip];
  const local=new T.Vector3(),lip=local.clone(),q=new T.Quaternion();
  // The baked jug level consists of 2160 coincident points, so the
  // pouring vessel looked empty even while all three cups filled.
  const geo=new T.BufferGeometry(),faces=[];
  const vertices=new T.BufferAttribute(new Float32Array((slices+1)*12),3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',vertices);
  for(let i=1;i<=slices;i++)for(let j=0;j<4;j++) {
    const a=i*4+j,b=i*4+(j+1)%4;
    faces.push(a-4,b-4,b,b,a,a-4);
  }
  geo.setIndex(faces);
  const liquid=new T.Mesh(geo,new T.MeshStandardMaterial({color:amber,roughness:.21,side:T.DoubleSide}));
  liquid.name='Tea in pitcher';
  liquid.frustumCulled=false;
  jug.add(liquid);
  const coat=wetLip(jug,amber);
  const entry=new T.Vector3(-.032,.079,0),outlet=new T.Vector3(-.054,.091,0);
  const start=[4.32,5.92,7.52];
  const z=new T.Vector3(0,0,1);
  return t=>{
    const received=smoothstep(t,.445,1.8);
    let amount=received,weight=0;
    const reset=1-smoothstep(t,10,11.8);
    for(let i=0;i<3;i++) {
      const portion=smoothstep(t,start[i]+.02,start[i]+.975);
      amount-=portion/3;
      const level=levels[i];
      level.visible=portion*reset>.001;
      level.scale.y=portion*reset;
      level.position.y=1.060+depth*level.scale.y*.5;
      weight+=smoothstep(t,start[i]-.295,start[i])*(1-smoothstep(t,start[i]+1.02,start[i]+1.33));
    }
    const target=Math.max(0,amount)*fillDepth;
    // Determine the tilt at which the remaining volume touches the lip.
    // Preserve the outlet, handle and curled fingers in the jug frame.
    const pitch=()=>Math.atan2(local.x,local.y);
    local.set(0,1,0).applyQuaternion(q.copy(jug.quaternion).invert());
    let angle=pitch();
    if(weight) {
      let low=0,high=1.475;
      for(let step=0;step<14;step++) {
        const mid=(low+high)/2,gradient=Math.tan(mid);
        if(volumeHeight(.080-floor-jugRadius*gradient,gradient)>target)low=mid;
        else high=mid;
      }
      const turn=(low-angle)*weight;
      angle+=turn;
      lip.set(-.054,.091,0).applyQuaternion(jug.quaternion).add(jug.position);
      q.setFromAxisAngle(local.copy(z).applyQuaternion(jug.quaternion),turn);
      for(const joint of group) {
        joint.position.sub(lip).applyQuaternion(q).add(lip);
        joint.quaternion.premultiply(q);
      }
    }
    liquid.visible=target>.00002;
    let bottom=0;
    if(liquid.visible || t<2) {
      const gradient=Math.tan(angle);
      let low=-Math.abs(gradient)*jugRadius,high=neck-floor-low;
      for(let k=0;k<16;k++){
        const mid=(low+high)/2;
        if(volumeHeight(mid,gradient)<target)low=mid;
        else high=mid;
      }
      bottom=(low+high)/2;
      for(let i=0;i<=slices;i++) {
        const x=(i/slices*2-1)*jugRadius;
        const width=Math.sqrt(Math.max(0,jugRadius*jugRadius-x*x));
        const y=floor+clamp(bottom-gradient*x,0,neck-floor);
        vertices.setXYZ(4*i,x,floor,-width);
        vertices.setXYZ(4*i+1,x,y,-width);
        vertices.setXYZ(4*i+2,x,y,width);
        vertices.setXYZ(4*i+3,x,floor,width);
      }
      vertices.needsUpdate=true;
      geo.computeVertexNormals();
    }
    coat(entry,outlet,t>3 ? stream.scale.x : 0);
    if(stream.scale.y<.0001)return;
    // Never start a stream midway between two spouts while interpolating
    // through a hidden source key. Land on the live surface, below the rim.
    if(t<3) {
      stream.position.set(.098,.07,0).applyQuaternion(pot.quaternion).add(pot.position);
      stream.scale.y=stream.position.y-jug.position.y-floor-bottom;
    } else {
      const slot=levels[t<5.6?0:t<7.2?1:2];
      stream.position.set(-.054,.091,0).applyQuaternion(jug.quaternion).add(jug.position);
      stream.scale.y=stream.position.y-slot.position.y-depth*slot.scale.y*.5;
    }
  };
}

// Shallow sheet wetting the pouring lip. The upper end broadens into
// the level inside the vessel, the outlet follows the actual stream.
export function wetLip(parent,colour) {
  const g=new T.CylinderGeometry(1,1,1,12,1,true);
  const p=g.attributes.position;
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:colour,side:T.DoubleSide,roughness:.24}));
  m.name='Wetted lip';
  m.frustumCulled=false;
  parent.add(m);
  return (from,to,r)=>{
    m.visible=r>.00004;
    if(!m.visible)return;
    for(let i=0;i<=12;i++) {
      const a=i*Math.PI/6,u=Math.sin(a),v=Math.cos(a);
      p.setXYZ(i,from.x,from.y+.62*r*u,from.z+3.15*r*v);
      p.setXYZ(13+i,to.x,to.y+r*u,to.z+r*v);
    }
    p.needsUpdate=true;
    g.computeVertexNormals();
  };
}

export function latteFlow(actor) {
  const [,,milk,,coffee,,stream]=actor.skeleton.bones;
  const coat=wetLip(actor,0xfff4dd);
  const from=new T.Vector3();
  return ()=>{
    from.copy(milk.position);
    from.x+=.91*milk.scale.x;
    coat(from,stream.position,.002*stream.scale.x);
    if(stream.scale.y>.0001)stream.scale.y=stream.position.y-coffee.position.y;
  };
}
