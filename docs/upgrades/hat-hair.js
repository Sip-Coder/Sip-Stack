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
    case 'toque': return [3.7,8.8,10.1,10,17];
    case 'straw': return [2.3,7.35,9.55,10.8,13.1];
    case 'village': return [0,8.1,9.8,2,7.4];
    case 'equip': return [0,7.9,9.6,3,10];
    default: return [2.25,7.9,9.95,5.6,12.95];
  }
}

function tuck(pos,hair,center,unit,kind,tier) {
  const {cx,cy,cz}=centreOf(center);
  const [hem,width,depth,shoulder,top]=section(kind);
  const inset=tier==='low'?.12:.16;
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
export function applyHatHair(actor,{hat,hair,tier='high',skull,host}={}) {
  if(actor.name==='hummin')return {applied:false,reason:'hummin'};
  if(!hat||!hair)return {applied:false,reason:'no hat'};
  const attr=actor.geometry?.attributes.position;
  const kind=actor.spec?.hat||(attr?'equip':'village');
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
  const hair={from:start*3,to:end*3},hat={from:end*3};
  const {min,max}=sampleBounds(p.array,hair.from,hair.to);
  const center=[(min[0]+max[0])/2,Math.min(.156,p.getY(end)),(min[2]+max[2])/2];
  applyHatHair(root,{hair,hat,tier,skull:{center,unit:.01}});
}
