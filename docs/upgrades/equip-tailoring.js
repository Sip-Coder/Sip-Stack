import {foldedSleeves} from './equip-fold.js';
import {fitWrap} from './equip-wrap.js';
import * as T from 'three';
import {fitBraces,pinCard} from './equip-webbing.js';
import {fitApron} from './equip-apron.js';

const {sin,cos,PI} = Math;
const tau = PI * 2;
const brass = 0xe9b767, silk = 0xffedbb;

// Project the embroidery onto the triangles of the actual shirt, apron or
// sleeve. Work once in bind space and take the panel's skin weights with
// the thread so a bent arm or turning shoulder doesn't leave a flat decal.
function panel(root, joint, sleeve, addPoint) {
  const {position,skinIndex,skinWeight} = root.geometry.attributes;
  const index = root.geometry.index.array;
  const triangles = [];
  const point = i => new T.Vector3().fromBufferAttribute(position,i);
  for (let i=0;i<index.length;i+=3) {
    const a=index[i], b=index[i+1], c=index[i+2];
    if (skinIndex.getX(a)!==joint || skinIndex.getX(b)!==joint || skinIndex.getX(c)!==joint) continue;
    const tri = new T.Triangle(point(a),point(b),point(c));
    const lo = Math.min(tri.a.y,tri.b.y,tri.c.y), hi = Math.max(tri.a.y,tri.b.y,tri.c.y);
    if (sleeve ? hi<-.22 || lo>-.04 : hi<.24 || lo>.37) continue;
    triangles.push({tri,lo,hi,a,b,c});
  }
  const ray=new T.Ray(), p=new T.Vector3(), hit=new T.Vector3(), weights=new T.Vector3();
  const normal=new T.Vector3(), origin=new T.Vector3();
  return (x,y,offset,thread) => {
    if (sleeve) normal.set(sin(x),0,cos(x));
    else normal.set(0,0,1);
    origin.set(sleeve ? 0 : x,y,0);
    ray.origin.copy(origin).addScaledVector(normal,.24);
    ray.direction.copy(normal).negate();
    let closest=null, depth=0;
    for (const face of triangles) {
      if (y<face.lo || y>face.hi) continue;
      const {a,b,c}=face.tri;
      if (ray.intersectTriangle(a,b,c,false,p) && p.dot(normal)>depth) {
        depth=p.dot(normal);
        hit.copy(p);
        closest=face;
      }
    }
    if (!closest) throw new Error('Missing garment panel');
    const {a,b,c,tri}=closest;
    tri.getBarycoord(hit,weights);
    const blend=weights.x*skinWeight.getX(a)+weights.y*skinWeight.getX(b)+weights.z*skinWeight.getX(c);
    const stitch=addPoint(hit.addScaledVector(normal,offset),thread,joint,blend);
    if(sleeve && y<-.103)addPoint.anchors.push({stitch,a,b,c,x:weights.x,y:weights.y,z:weights.z});
    return stitch;
  };
}

// Continuous satin piping with a rounded crest and a fine shadow at the welt.
function ribbon(at,points,width,color,height) {
  const edge = color.clone().multiplyScalar(.43);
  let last;
  for (let i=0;i<points.length;i++) {
    const [u,v]=points[i], a=points[Math.max(0,i-1)], b=points[Math.min(points.length-1,i+1)];
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const x=width*sin(angle), y=-width*cos(angle);
    const row = [at(u-x,v-y,height,edge),at(u,v,height+.0011,color),at(u+x,v+y,height,edge)];
    if (last) for (let j=0;j<2;j++) at.quad(last[j],last[j+1],row[j+1],row[j]);
    last=row;
  }
}

function crest(at,theme,cloth) {
  const gold=new T.Color(brass), ivory=new T.Color(silk);
  const curve=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const loop=(x,y,r,n=12)=>curve(n,u=>[x+r*cos(u*tau),y+r*sin(u*tau)]);
  const line=(points,width=.057,color=ivory)=>ribbon(at,points,width,color,.0037);
  const center=at(0,0,.0016,cloth);
  let last;
  for (const [x,y] of loop(0,0,.95,32)) {
    const mid=at(.54*x,.54*y,.0016,cloth);
    const rim=at(x,y,.0016,cloth);
    if (last) {
      at.face(center,last.mid,mid);
      at.quad(last.mid,last.rim,rim,mid);
    }
    last={mid,rim};
  }
  line(loop(0,0,.94,32),.064,gold);
  line(loop(0,0,.77,32),.026,gold);
  if (theme==='Winery') {
    for (let row=0;row<3;row++) for (let i=0;i<3-row;i++) {
      line(loop((i-1+row/2)*.317,.135-row*.287,.119,9),.05);
    }
    line([[0,.27],[.074,.45],[.26,.55]],.048,gold);
    line([[-.035,.36],[-.23,.39],[-.32,.52],[-.16,.5],[-.035,.36]],.048,gold);
  } else if (theme==='Energy') {
    line([[.13,.58],[-.35,-.04],[.015,-.04],[-.12,-.56],[.39,.13],[.045,.13],[.13,.58]],.066);
  } else if (theme==='Juice') {
    line(loop(0,0,.51,24));
    for (let i=0;i<6;i++) line([[0,0],[.48*cos(i*tau/6),.48*sin(i*tau/6)]],.035,gold);
  } else if (theme==='Carbonated') {
    for (const ring of [[-.17,.27,.18],[.23,.005,.22],[-.16,-.28,.15]]) line(loop(...ring));
  } else if (theme==='Kombucha') {
    line([[-.32,.33],[-.32,-.35],[-.23,-.44],[.23,-.44],[.32,-.35],[.32,.33],[-.32,.33]]);
    line([[-.35,.46],[.35,.46]],.049,gold);
    line([[-.29,-.04],[.29,-.04]],.044,gold);
    line(loop(.04,.15,.08),.041);
  } else if (theme==='Distillery') {
    line([[-.14,.47],[-.14,.11],[-.42,-.33],[-.36,-.44],[.36,-.44],[.42,-.33],[.14,.11],[.14,.47]]);
    line([[-.23,.5],[.23,.5]],.06,gold);
    line([[-.29,-.17],[.29,-.17]],.046,gold);
  } else if (theme==='Brewery') {
    line([[0,-.56],[0,.46]]);
    for (const y of [-.25,.02,.29]) {
      for (const s of [-1,1]) line([[0,y],[.26*s,y+.19]],.077,gold);
    }
  } else if (theme==='Health') {
    line([[0,-.53],[-.5,.06],[-.41,.39],[-.17,.45],[0,.3],[.17,.45],[.41,.39],[.5,.06],[0,-.53]]);
    line([[-.17,.04],[.17,.04]],.056,gold);
    line([[0,-.14],[0,.22]],.056,gold);
  } else if (theme==='Protein') {
    for (const x of [-1,1]) {
      line([[x*.33,-.32],[x*.33,.32]],.088);
      line([[x*.51,-.19],[x*.51,.19]],.047,gold);
    }
    line([[-.42,0],[.42,0]]);
  } else if (theme==='Milk') {
    line([[-.13,.48],[-.13,.18],[-.28,-.04],[-.28,-.44],[.28,-.44],[.28,-.04],[.13,.18],[.13,.48],[-.13,.48]]);
    line([[-.28,-.15],[.28,-.15]],.041,gold);
  } else if (theme==='Fermented dairy') {
    line([[-.42,.19],[-.27,-.4],[.27,-.4],[.42,.19],[-.42,.19]]);
    line([[-.24,.18],[-.14,.41],[.06,.54],[.15,.37],[.27,.17]],.051,gold);
  } else if (theme==='Regional drinks') {
    line([[-.24,.43],[-.13,.13],[-.36,-.1],[-.34,-.32],[-.21,-.45],[.21,-.45],[.34,-.32],[.36,-.1],[.13,.13],[.24,.43],[-.24,.43]]);
    line([[.21,.34],[.46,.26],[.46,.04],[.32,-.03]],.047,gold);
  } else if (theme==='Tea') {
    line([[0,-.54],[0,.24]]);
    for (const s of [-1,1]) {
      const y=s===1 ? .036 : -.24;
      line([[0,y],[s*.08,y+.245],[s*.393,y+.39],[s*.31,y+.11],[0,y]]);
    }
    line([[0,.22],[0,.54]],.072,gold);
  } else if (theme==='Water') {
    line(curve(26,u=>[.44*sin(u*tau)*(.86-.42*cos(u*tau)),.536*cos(u*tau)]));
    line([[-.22,-.12],[-.18,-.235],[-.078,-.32]],.046,gold);
  } else {
    line([[-.43,.07],[-.36,-.25],[-.19,-.37],[.13,-.37],[.29,-.24],[.34,.07],[-.43,.07]]);
    line([[.34,.056],[.49,.05],[.54,-.047],[.48,-.16],[.29,-.185]]);
    line([[-.46,-.506],[.41,-.506]],.045,gold);
    for (const x of [-.15,.055]) line(curve(9,u=>[x+.052*sin(u*6),.215+u*.36]),.041);
  }
}

export function tailorStaff(root,row) {
  const [waist,,left,right] = root.userData.equipPanels.toArray();
  const positions=[], colors=[], indices=[], joints=[], weights=[];
  function addPoint(p,color,bone,blend) {
    positions.push(p.x,p.y,p.z);
    colors.push(color.r,color.g,color.b);
    joints.push(bone,waist,0,0);
    weights.push(blend,1-blend,0,0);
    return positions.length/3-1;
  }
  addPoint.anchors=[];
  function patch(project) {
    project.face = (a,b,c)=>indices.push(a,b,c);
    project.quad = (a,b,c,d)=>indices.push(a,b,c,a,c,d);
    return project;
  }
  const apron = /apron/.test(row.look), coat = /coat/.test(row.look), tea = /wrap/.test(row.look);
  if (apron) fitApron(root,addPoint,(a,b,c,d)=>indices.push(a,b,c,a,c,d),row.role==='Tasting host');
  if (tea) fitWrap(root,addPoint,(a,b,c,d)=>indices.push(a,b,c,a,c,d));
  const theme=row.location.split(' · ')[0];
  const dark = new T.Color(tea ? 0x392f52 : theme==='Winery' ? 0x4d1f39 : 0x103d3e);
  const gold = new T.Color(brass);
  if (apron || coat || tea) {
    const cloth=panel(root,waist+1,false,addPoint);
    // Clear the pen pocket, coat lapel and the wrap's diagonal edging.
    const r=apron ? .045 : .036, x=apron ? .052 : -.069, y=coat ? .285 : .31;
    crest(patch((u,v,h,c)=>cloth(x+u*r,y+v*r,h,c)),theme,dark);
  }
  for (const joint of [left,right]) {
    const cloth=panel(root,joint,true,addPoint);
    const trim=patch((x,y,h,c)=>cloth(x/.054,y,h,c));
    const band=y=>Array.from({length:41},(_,i)=>[.054*tau*i/40,y]);
    ribbon(trim,band(-.185),.007,dark,.0012);
    ribbon(trim,band(-.18),.0017,gold,.0027);
    ribbon(trim,band(-.19),.0017,gold,.0027);
    // Keep identification cards, braces and visitor bags unobstructed.
    if (joint===right && !apron && !coat && !tea) {
      crest(patch((u,v,h,c)=>cloth(.8+u*.57,-.106+v*.033,h,c)),theme,dark);
    }
  }
  if (root.userData.action==='Carry a crate' && row.location.endsWith(' · Packing')) {
    fitBraces(root,addPoint,(a,b,c,d)=>indices.push(a,b,c,a,c,d));
    pinCard(root,true);
  } else if(root.userData.action==='Carry a tray') pinCard(root,false);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('skinIndex',new T.Uint8BufferAttribute(joints,4));
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const thread=new T.SkinnedMesh(geo,new T.MeshStandardMaterial({
    vertexColors:true, side:T.DoubleSide, roughness:.57, metalness:.175
  }));
  thread.name='Service embroidery';
  thread.frustumCulled=false;
  thread.bind(root.skeleton, root.bindMatrix);
  root.add(thread);
  foldedSleeves(root,thread,addPoint.anchors);
  return root;
}
