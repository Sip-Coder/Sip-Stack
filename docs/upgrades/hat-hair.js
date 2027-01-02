import {roots,backLocks,workerLocks} from './hair-roots.js';
// Adapted from #204. Ranges are scalar offsets, all fits run once in bind space.
function readPoint(buf, i, out) {
  out[0] = buf[i];
  out[1] = buf[i + 1];
  out[2] = buf[i + 2];
  return out;
}

function writePoint(buf, i, p) {
  buf[i] = p[0];
  buf[i + 1] = p[1];
  buf[i + 2] = p[2];
}
function sampleBounds(pos, from, to) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  const p = [0, 0, 0];
  for (let i = from; i < to; i += 3) {
    readPoint(pos, i, p);
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], p[k]);
      max[k] = Math.max(max[k], p[k]);
    }
  }
  return {min, max};
}

function centreOf(center) {
  if (!center) return null;
  if (Array.isArray(center) && center.length >= 3) return {cx: center[0], cy: center[1], cz: center[2]};
  if (Number.isFinite(center.x) && Number.isFinite(center.y) && Number.isFinite(center.z)) {
    return {cx: center.x, cy: center.y, cz: center.z};
  }
  return null;
}

// Inscribed sections of the binding, not the projecting peak. Radii
// taper to the crown above the shoulder. The first section starts just
// below the lowest brim ripple so triangles crossing the hem tuck in too.
function section(kind) {
  switch(kind) {
    case 'toque': return [1.65,5.95,6.9,10,17];
    case 'straw': return [1.65,6.65,9.35,10.8,13.1];
    case 'village': return [0,8.1,9.8,2,7.4];
    case 'binding': return [-1.4,5.7,6.6,3,10];
    case 'equip': return [0,7.9,9.6,3,10];
    default: return [2.25,7.2,8.9,5.6,12.95];
  }
}

function tuck(pos,hair,center,unit,kind,tier) {
  const {cx,cy,cz}=centreOf(center);
  const [hem,width,depth,shoulder,top]=section(kind);
  const inset=tier==='low'?(kind==='straw'?.48:.12):.16;
  const p=[];
  let compressed=0,covered=0;
  for(let i=hair.from;i<hair.to;i+=3) {
    readPoint(pos,i,p);
    const h=(p[1]-cy)/unit;
    if(h<hem-.65)continue;
    const blend=Math.min(1,(h-hem+.65)/.65);
    const u=Math.max(0,(h-shoulder)/(top-shoulder));
    const limit=Math.sqrt(Math.max(.002,1-u*u));
    const r=Math.hypot((p[0]-cx)/(unit*(width-inset)),(p[2]-cz)/(unit*(depth-inset)));
    if(h>=hem)covered++;
    if(r<=limit && h<top-.1)continue;
    const scale=1-blend*(1-Math.min(1,limit/Math.max(r,1e-6)));
    p[0]=cx+(p[0]-cx)*scale;
    p[1]=Math.min(p[1],cy+(top-.1)*unit);
    p[2]=cz+(p[2]-cz)*scale;
    writePoint(pos,i,p);
    compressed++;
  }
  return {covered,compressed};
}

// applyHatHair(actor, { hat, hair, tier, skull })
export function applyHatHair(actor,{hat,hair,tier='high',skull,host,locks}={}) {
  if(actor.name==='hummin')return {applied:false,reason:'hummin'};
  if(!hat||!hair)return {applied:false,reason:'no hat'};
  const attr=actor.geometry?.attributes.position;
  const kind=actor.spec?.hat||(attr?(hat.binding?'binding':'equip'):'village');
  const center=skull?.center||[0,actor.head,-1.9],unit=skull?.unit||1;
  let covered=0,compressed=0;
  function fit(pos,range) {
    const result=tuck(pos,range,center,unit,kind,tier);
    covered+=result.covered;
    compressed+=result.compressed;
  }
  if(actor.V||attr) {
    fit(actor.V||attr.array,hair);
    if(attr)attr.needsUpdate=true;
  } else {
    hair.parent.traverse(mesh=>{
      if(!mesh.isMesh||!['Swept hair','Hair wisps'].includes(mesh.name))return;
      const p=mesh.geometry.attributes.position;
      fit(p.array,{from:0,to:p.array.length});
      p.needsUpdate=true;
      mesh.geometry.computeVertexNormals();
    });
  }
  // Seat the rear roots at the binding's 156 mm folded edge. The
  // forehead inset would otherwise start the turn too far down the nape.
  if(locks)locks(kind==='binding'
    ? (pos,range)=>tuck(pos,range,[0,.169,-.006],unit,'binding',tier)
    : fit);
  const result={applied:true,kind,tier,covered,compressed};
  (host?.body||actor).userData.hatHair=result;
  return result;
}

export function fitEquipHair(root,tier) {
  const {position:p,skinIndex,finishMask}=root.geometry.attributes;
  const head=root.userData.equipPanels?.y;
  if(head==null)return;
  let first=0;
  while(first<p.count&&skinIndex.getX(first)!==head)first++;
  // The short cut has 82 vertices. Loose cuts continue into the next
  // section instead of switching material to the hat.
  const start=first+771,end=start+82;
  if(end>=p.count||skinIndex.getX(end)!==head||finishMask.getY(end)>.9)return;
  for(let i=start;i<end;i++)if(finishMask.getY(i)<.9||skinIndex.getX(i)!==head)return;
  const hair={from:start*3,to:end*3},hat={from:end*3,binding:!!root.getObjectByName('Cap binding')};
  const {min,max}=sampleBounds(p.array,hair.from,hair.to);
  const center=[(min[0]+max[0])/2,Math.min(.156,p.getY(end)),(min[2]+max[2])/2];
  const face=root.getObjectByName("Facial contours").geometry.attributes;
  roots(face.color,root.geometry.attributes.color,start,82,i=>[face.position.getX(i),face.position.getY(i),face.position.getZ(i)],0,face.position.count,.084);
  const parent=root.skeleton.bones[head],ink=root.geometry.attributes.color;
  const locks=hat.binding ? workerLocks(parent,ink,start,true) : null;
  if(!locks)backLocks(parent,ink,start,.089,.111,-.004,()=>.155,.054);
  openEquipCrown(root,end);
  applyHatHair(root,{hair,hat,tier,locks,skull:{center,unit:.01}});
  // Small temple panels can follow the clothing blocks in this export.
  // They share the head joint and comb mask but not the crown range.
  if(hat.binding)for(let i=end;i<p.count;i++){
    if(skinIndex.getX(i)!==head||finishMask.getY(i)<.9)continue;
    tuck(p.array,{from:i*3,to:i*3+3},center,.01,'binding',tier);
  }
}

// Equip exports closed solids, including fans across the head opening of
// the cap, the trim and the straw brim. Open the mouth of the hat without
// disturbing vertex IDs (the finish mask uses the original order).
function openEquipCrown(root,start) {
  const g=root.geometry,p=g.attributes.position;
  const cap=root.getObjectByName('Cap binding');
  const straw=p.getY(start)===Math.fround(.159);
  if(!straw&&!cap)return;
  const count=straw?24:20,band=start+count*(straw?7:5);
  if(band+40>p.count)return;
  // The first strip interleaves its two rings. The first four vertices
  // have a different ordering from the rest of the strip.
  const station=k=>k<4?[0,2,1,3][k]:k;
  const ring=(base,n,offset)=>new Set(Array.from({length:n},(_,k)=>base+station(2*k+offset)));
  const openings=[ring(start,count,0),ring(band,20,0),ring(band,20,1)];
  const index=g.index.array,faces=[],offsets=new Map();
  for(let i=0;i<index.length;i+=3){
    offsets.set(i,faces.length);
    const a=index[i],b=index[i+1],c=index[i+2];
    if(openings.some(r=>r.has(a)&&r.has(b)&&r.has(c)))continue;
    faces.push(a,b,c);
  }
  offsets.set(index.length,faces.length);
  for(const group of g.groups){
    const end=offsets.get(group.start+group.count);
    group.start=offsets.get(group.start);
    group.count=end-group.start;
  }
  if(straw){
    // Preserve the straw underside as an annulus up to the crown foot.
    const begin=faces.length;
    for(let k=0;k<count;k++){
      const l=(k+1)%count,a=start+station(2*k),b=start+station(2*l);
      const c=start+2*count+k,d=start+2*count+l;
      faces.push(a,c,b,b,c,d);
    }
    if(g.groups.length)g.addGroup(begin,faces.length-begin,0);
  }
  g.setIndex(faces);
}
