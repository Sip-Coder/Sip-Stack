// Fit both the live and archived campus meshes in their own bind space (cm).
// They share the same indexed palm, five digit tubes and folded leaflet.
import {Vector3, Matrix4, MathUtils, Color, CanvasTexture, SRGBColorSpace, BufferGeometry,
  BufferAttribute, DynamicDrawUsage, Mesh, MeshStandardMaterial} from 'three';
const vec=(...v)=>new Vector3(...v);
const {sin,cos,PI}=Math;
const {smoothstep}=MathUtils;

export function fitPage(mesh,actor,id) {
  const {V,N,groups,indices}=mesh;
  const group=name=>groups.find(g=>g.name===name);
  const hand=group('Hand L'), fore=group('Forearm L'), page=group('Folded guide');
  const point=i=>vec().fromArray(V,i*3);
  const size=mesh.man?1.1:1;
  const centre=i=>{
    const v=vec();
    for(let n=0;n<10;n++) v.add(point(i+n));
    return v.divideScalar(10);
  };
  // The bare forearm starts 81% of the way from elbow to wrist and
  // ends at 105%, tucked under the first three palm rings.
  const wrist=centre(fore.vert).lerp(centre(fore.to/3-10),.19/.24);
  const along=wrist.clone().sub(centre(fore.vert)).normalize();

  // Keep both printed faces rigid. Angle the top away from the reader,
  // then fit the heel of the palm to the end of the forearm.
  const frame=(pitch,x,y,z)=>{
    const across=vec(1,-.039,.123).normalize();
    const normal=across.clone().cross(vec(.061,1,pitch)).normalize();
    const up=normal.clone().cross(across);
    const axes=new Matrix4().makeBasis(across,up,normal);
    const origin=vec(x,y,z).multiplyScalar(size).applyMatrix4(axes);
    return axes.setPosition(wrist.clone().sub(origin));
  };
  const basis=frame(1.02,4.5,-4.68,-4.15);
  const original=frame(-.204,0,0,0);
  const corner=point(page.vert+2).addScaledVector(vec().setFromMatrixColumn(original,1),5.7);
  const move=basis.clone().multiply(original.setPosition(corner).invert());
  for(let k=page.from;k<page.to;k+=3) {
    vec().fromArray(V,k).applyMatrix4(move).toArray(V,k);
    vec().fromArray(N,k).transformDirection(move).toArray(N,k);
  }
  printedGuide(actor,page,id);
  const radial=vec().setFromMatrixColumn(basis,1).cross(along).normalize();
  const wide=along.clone().cross(radial);
  const palmRows=18, width=20;
  for(let j=0;j<palmRows;j++) {
    const v=j/(palmRows-1), r=size*(2.21+.3*smoothstep(v,0,.38));
    for(let i=0;i<width;i++) {
      const k=hand.vert+width*j+i, a=i*2*PI/width;
      const heel=wrist.clone().addScaledVector(along,13.4*size*(v-.125))
        .addScaledVector(radial,r*cos(a)).addScaledVector(wide,r*sin(a));
      heel.lerp(point(k).applyMatrix4(move),smoothstep(v,.115,.49)).toArray(V,k*3);
    }
  }
  // Refit the existing tubes around the leaflet, keeping its edge between
  // four curled pads and the opposing thumb. Their section frames follow
  // the tangent so dorsal nails turn with the distal phalanges.
  const {color}=actor.body.geometry.attributes;
  const skin=new Color().fromBufferAttribute(color,fore.vert+34);
  const nail=skin.clone().lerp(new Color(0xffccb8),.37);
  let start=hand.vert+width*palmRows;
  function digit(path,dorsal,columns,rows) {
    const curve=t=>{
      const q=MathUtils.clamp(t,0,1)*path.length;
      const i=Math.min(path.length-1,Math.floor(q)), u=q-i;
      const a=path[Math.max(i-1,0)],b=path[i],c=path[Math.min(i+1,path.length-1)];
      return b.map((x,k)=>x+.5*((1-u)**2*(a[k]-x)+u*u*(c[k]-x)));
    };
    for(let y=0;y<rows;y++) {
      const v=y/(rows-1);
      const [x0,y0,z0,r]=curve(v);
      const direction=vec(...curve(v+.018)).sub(vec(...curve(v-.018))).normalize();
      const side=direction.clone().cross(vec(0,0,dorsal)).normalize();
      const top=side.clone().cross(direction);
      const crease=.12*Math.exp(-(((v-.37)/.035)**2))+.10*Math.exp(-(((v-.63)/.034)**2));
      const base=skin.clone().multiplyScalar(1-crease);
      for(let x=0;x<columns;x++) {
        const theta=x*2*PI/columns, upper=cos(theta);
        const tip=smoothstep(v,.59,.74);
        const p=vec(x0,y0,z0).addScaledVector(side,r*sin(theta))
          .addScaledVector(top,r*upper*(1-.14*tip*Math.max(0,upper))).multiplyScalar(size);
        // A soft finger pad flattens against the paper, without cutting
        // through either face or losing the knuckle above it.
        if(p.x<.12) {
          const limit=dorsal>0?.006:.246;
          const h=p.z*dorsal-limit;
          if(h<.12) p.z=dorsal*(limit+.03*Math.max(0,1+h/.12)**2);
        }
        const k=start+y*columns+x;
        p.applyMatrix4(basis).toArray(V,3*k);
        const polish=smoothstep(upper-.53*((v-.82)/.123)**2,.22,.7);
        const paint=base.clone().lerp(nail,polish);
        color.setXYZ(k,paint.r,paint.g,paint.b);
      }
    }
    start+=columns*rows;
  }
  for(let i=0;i<4;i++) {
    const y=2.93-1.86*i, x=1.21+.38*i;
    const r=[.871,.902,.822,.716][i], L=[5.32,5.78,4.96,3.38][i]+.13*cos(id*.57+i);
    const tip=y+[.89,.68,.43,.37][i]+(.14-.068*i)*sin(id*.8);
    const arc=y+(tip-y)*.33;
    digit([
      [x+1.32,y-.42,.09,r*.47],[x+.47,y-.26,1.08,r*1.14],[.29,y+.05,1.4,r*1.04],
      [-.29*L,arc,1.29,r*.97],[-.34*L,arc+.08,1.34,r],[-.52*L,tip-.28,1.21,r*.914],
      [-.64*L,tip-.14,1.03,r*.90],[-.72*L,tip-.07,.929,r*.96],[-.88*L,tip-.03,r*.788,r*.846],
      [-L,tip,r*.74,r*.795],[-L-.43*r,tip+.04,r*.74,r*.564],[-L-.664*r,tip+.058,r*.77,.018]
    ],1,10,20);
  }
  digit([
    [3.87,-2.2,-2.68,.63],[3.32,-.45,-2.28,1.52],[2.55,1.14,-2.03,1.42],
    [1.36,2.32,-1.86,1.14],[.61,2.92,-1.83,1.11],[-.66,3.51,-1.61,1.01],
    [-1.67,3.92,-1.37,.939],[-2.07,4.08,-1.28,.995],[-3.13,4.41,-1.01,.914],
    [-3.71,4.62,-.975,.81],[-4.08,4.73,-.995,.56],[-4.31,4.79,-1.025,.016]
  ],-1,11,19);
  if(start!==hand.to/3) throw Error('Unexpected reader hand topology');
  color.needsUpdate=true;
  // Recompute area-weighted surface normals only on the reshaped hand.
  N.fill(0,hand.from,hand.to);
  for(let k=hand.start;k<hand.end;k+=3) {
    const a=point(indices[k]);
    const n=point(indices[k+1]).sub(a).cross(point(indices[k+2]).sub(a));
    for(let i=k;i<k+3;i++) {
      const v=indices[i]*3;
      N[v]+=n.x; N[v+1]+=n.y; N[v+2]+=n.z;
    }
  }
  for(let k=hand.from;k<hand.to;k+=3) vec().fromArray(N,k).normalize().toArray(N,k);

  // As the reader looks up, the thumb slides slightly along the paper
  // and the index opens. Rotate about the page normal at each knuckle
  // so the pads can shift without lifting off either printed surface.
  const axis=vec().setFromMatrixColumn(basis,2);
  const delta=vec(), rotation=new Matrix4();
  const digits=[-.047,-.014,.006,.031,.041].map((angle,j)=>{
    const first=3*(hand.vert+width*palmRows+200*j);
    const ring=j===4 ? 33 : 30;
    const last=first+(j===4 ? 19 : 20)*ring;
    const base=V.slice(first,last), normal=N.slice(first,last);
    const knuckle=vec();
    for(let i=2*ring;i<3*ring;i+=3) knuckle.add(delta.fromArray(base,i));
    knuckle.multiplyScalar(3/ring);
    const lead=.016*[1,2,3,4,0][j];
    let previous=0;
    return u=>{
      const slide=smoothstep(u,.28+lead,.42+lead)-smoothstep(u,.578+lead,.715+lead);
      if (slide===previous) return;
      previous=slide;
      for(let k=ring;k<base.length;k+=ring) {
        if(k<=3*ring) rotation.makeRotationAxis(axis,angle*slide*k/(3*ring));
        for(let i=k;i<k+ring;i+=3) {
          delta.fromArray(base,i).sub(knuckle).applyMatrix4(rotation).add(knuckle).toArray(V,first+i);
          delta.fromArray(normal,i).applyMatrix4(rotation).toArray(N,first+i);
        }
      }
    };
  });
  return progress=>{for(const shift of digits) shift(progress)};
}

// The reader follows two passages on the reverse, horizontally from
// u=.48 to .162 as seen from the front. Keep that column clear of the
// thumb. The row spacing is shared with the saccades in campus-attention.
const guides={
  4:['Field notes','#1d5249','Pick a single leaf|and trace its stem.|Follow each vein|to the outer edge.|Sketch its shape.|Turn the leaf over|and compare the|two surfaces.'],
  7:['Breathing','#514769','Find a quiet spot.|Relax your hands.|Let the shoulders|drop as you rest.|Breathe normally.|Watch the gentle|rise and fall of|your rib cage.'],
  9:['Wayfinding','#1e5363','Find the compass|on the map first.|Face the landmark|nearest to you.|Turn the diagram|to match the path.|Trace your route|before you start.'],
  10:['Riverside','#215364','Stand by the river.|Watch how water|moves along the|curve of the bank.|Follow one leaf|past a bend and|notice where its|speed changes.'],
  16:['Tree walk','#2f533e','Look up into the|canopy of a tree.|Track the branches|back to the trunk.|Look down again.|Where do the roots|meet the edge of|the footpath?'],
  18:['Pond life','#36486a','Pause by the pond.|Watch the ripples|travel across the|reflected sky.|Follow one ring|as it widens and|meets the reeds|along the shore.'],
  22:['Orchard','#794231','Follow a row of|fruit trees until|you find a fork|in the branches.|Look for new buds|along one twig.|Sketch where they|meet the stem.']
};
function printedGuide(actor,page,id) {
  const [title,ink,copy]=guides[id];
  const paper=document.createElement('canvas');
  paper.width=768; paper.height=560;
  const g=paper.getContext('2d');
  const box=(x,y,w,h,color)=>{g.fillStyle=color; g.fillRect(x,y,w,h)};
  const disk=(x,y,r,color)=>{
    g.beginPath(); g.arc(x,y,r,0,PI*2); g.fillStyle=color; g.fill();
  };
  const text=(x,y,line,font,color,width=324)=>{
    g.font=font; g.fillStyle=color; g.fillText(line,x,y,width);
  };
  const cream='#f3e6c5', clay='#b35f3e', sun='#e7a44d';
  box(0,0,768,560,cream);
  box(19,18,346,376,ink);
  text(42,62,'S I P    /    F I E L D    G U I D E','bold 14px sans-serif',cream);
  box(43,81,298,2,sun);
  disk(94,142,34,sun);
  // Three arches recall the campus portico on the original card.
  for(let j=0;j<3;j++) {
    const x=94+99*j, y=245+15*cos(j+id);
    disk(x,y,44,cream); box(x-44,y,88,360-y,cream);
    disk(x,y+14,34,clay); box(x-34,y+14,68,346-y,clay);
    for(let k=0;k<6;k++)box(x-33,322+k*6,66,2,ink);
  }
  text(25,461,title,'bold 45px serif',ink,193);
  box(25,482,330,2,clay);
  text(25,519,'C A M P U S    N O T E S','bold 14px sans-serif',ink);
  g.translate(384,0);
  text(32,56,title,'bold 26px serif',ink);
  box(32,68,316,2,clay);
  g.font='20px serif';
  g.fillStyle=ink;
  copy.split('|').forEach((line,j)=>{
    // Fit eight baselines between the thumb and the outside margin.
    const spacing=MathUtils.clamp((160-g.measureText(line).width)/line.length,0,2);
    g.letterSpacing=spacing+'px';
    g.fillText(line,177,560*(.162+.044*j)+6,164);
    g.letterSpacing='0px';
  });
  box(31,306,321,2,ink);
  // Fold-out sketch with a route and three stops.
  g.lineWidth=4; g.strokeStyle=ink;
  g.beginPath(); g.moveTo(32,484); g.bezierCurveTo(94,358,296,487,350,338); g.stroke();
  for(let i=1;i<=3;i++) {
    const t=.25*i,r=1-t;
    const x=32*r**3+282*r*r*t+888*r*t*t+350*t**3;
    const y=484*r**3+1074*r*r*t+1461*r*t*t+338*t**3;
    disk(x,y,12,cream); disk(x,y,9,clay); disk(x,y,4,cream);
  }
  box(32,506,318,2,clay);
  text(32,536,'S I P    /    F I E L D    G U I D E','bold 12px sans-serif',ink);
  const map=new CanvasTexture(paper);
  map.colorSpace=SRGBColorSpace;
  map.anisotropy=4;

  // The last draw in both rigs contains the leaflet and raised simulated
  // lettering. Render the same two 3x3 faces and four edge strips with one
  // paper material instead. Share the animated vertices, including normals.
  const source=actor.body.geometry;
  if(page.end!==source.index.count)throw Error('Unexpected campus leaflet topology');
  source.setDrawRange(0,page.start);
  const geo=new BufferGeometry(), vertices=5*9+4*7;
  const index=source.index.array.slice(page.start,page.start+5*24+3*6*6);
  geo.setIndex(new BufferAttribute(index.map(i=>i-page.vert),1));
  for(const key of ['position','normal']) {
    const values=source.attributes[key].array.subarray(page.from,page.from+3*vertices);
    geo.setAttribute(key,new BufferAttribute(values,3).setUsage(DynamicDrawUsage));
  }
  const uv=new BufferAttribute(new Float32Array(vertices*2),2);
  for(let i=0;i<18;i++) {
    const u=(2+190*(i%3))/768;
    uv.setXY(i,i<9?u:1-u,Math.floor(i%9/3)/2);
  }
  geo.setAttribute('uv',uv);
  const print=new Mesh(geo,new MeshStandardMaterial({map,roughness:.92}));
  print.name='Campus field guide';
  print.frustumCulled=false;
  actor.body.add(print);
  actor.printPage=()=>{
    geo.attributes.position.needsUpdate=true;
    geo.attributes.normal.needsUpdate=true;
  };
}
